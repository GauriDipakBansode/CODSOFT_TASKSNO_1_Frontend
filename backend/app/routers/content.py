import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Education, Experience, Portfolio, Project, Skill, SocialLink, User
from app.schemas.content import (
    EducationCreate, EducationResponse, EducationUpdate,
    ExperienceCreate, ExperienceResponse, ExperienceUpdate,
    ProjectCreate, ProjectResponse, ProjectUpdate,
    SkillCreate, SkillResponse, SkillUpdate,
    SocialLinkCreate, SocialLinkResponse, SocialLinkUpdate,
)

router = APIRouter(prefix="/portfolios/{portfolio_id}", tags=["Portfolio content"])


def owned_portfolio(portfolio_id: int, user: User, db: Session) -> Portfolio:
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == user.id,
        Portfolio.deleted_at.is_(None),
    ).first()
    if portfolio is None:
        raise HTTPException(status_code=404, detail="Portfolio not found.")
    return portfolio


def owned_item(model, portfolio_id: int, item_id: int, user: User, db: Session):
    owned_portfolio(portfolio_id, user, db)
    item = db.query(model).filter(
        model.id == item_id,
        model.portfolio_id == portfolio_id,
    ).first()
    if item is None:
        raise HTTPException(status_code=404, detail="Portfolio item not found.")
    return item


def to_storage(data: dict) -> dict:
    return {
        key: str(value) if value is not None and (key == "url" or key.endswith("_url")) else value
        for key, value in data.items()
    }


def slugify(value: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", value.lower())).strip("-") or "project"


@router.get("/projects", response_model=list[ProjectResponse])
def list_projects(portfolio_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_portfolio(portfolio_id, user, db)
    return db.query(Project).filter(Project.portfolio_id == portfolio_id).order_by(Project.sort_order, Project.id).all()


@router.post("/projects", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(portfolio_id: int, data: ProjectCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_portfolio(portfolio_id, user, db)
    slug = slugify(data.title)
    base, suffix = slug, 2
    while db.query(Project).filter(Project.portfolio_id == portfolio_id, Project.slug == slug).first():
        slug = f"{base}-{suffix}"
        suffix += 1
    item = Project(portfolio_id=portfolio_id, slug=slug, **to_storage(data.model_dump()))
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/projects/{item_id}", response_model=ProjectResponse)
def update_project(portfolio_id: int, item_id: int, data: ProjectUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = owned_item(Project, portfolio_id, item_id, user, db)
    values = to_storage(data.model_dump(exclude_unset=True))
    if "title" in values and values["title"] is not None:
        base = slugify(values["title"])
        candidate, suffix = base, 2
        while db.query(Project).filter(
            Project.portfolio_id == portfolio_id,
            Project.id != item_id,
            Project.slug == candidate,
        ).first():
            candidate = f"{base}-{suffix}"
            suffix += 1
        values["slug"] = candidate
    for key, value in values.items():
        setattr(item, key, value)
    try:
        db.commit()
        db.refresh(item)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A project with this title already exists in this portfolio.")
    return item


@router.delete("/projects/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(portfolio_id: int, item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = owned_item(Project, portfolio_id, item_id, user, db)
    db.delete(item)
    db.commit()


@router.get("/skills", response_model=list[SkillResponse])
def list_skills(portfolio_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_portfolio(portfolio_id, user, db)
    return db.query(Skill).filter(Skill.portfolio_id == portfolio_id).order_by(Skill.sort_order, Skill.id).all()


@router.post("/skills", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
def create_skill(portfolio_id: int, data: SkillCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    owned_portfolio(portfolio_id, user, db)
    item = Skill(portfolio_id=portfolio_id, **data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/skills/{item_id}", response_model=SkillResponse)
def update_skill(portfolio_id: int, item_id: int, data: SkillUpdate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = owned_item(Skill, portfolio_id, item_id, user, db)
    for key, value in data.model_dump(exclude_unset=True).items():
        if key == "name" and value is not None:
            value = value.strip()
            if not value:
                raise HTTPException(status_code=422, detail="Skill name cannot be empty.")
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/skills/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(portfolio_id: int, item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    item = owned_item(Skill, portfolio_id, item_id, user, db)
    db.delete(item)
    db.commit()


def register_resource_routes(resource_name, model, create_schema, update_schema, response_schema):
    collection_path = f"/{resource_name}"
    item_path = f"/{resource_name}/{{item_id}}"

    def list_items(portfolio_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
        owned_portfolio(portfolio_id, user, db)
        return db.query(model).filter(model.portfolio_id == portfolio_id).order_by(model.sort_order, model.id).all()

    def create_item(portfolio_id: int, data: create_schema, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
        owned_portfolio(portfolio_id, user, db)
        item = model(portfolio_id=portfolio_id, **to_storage(data.model_dump()))
        db.add(item)
        try:
            db.commit()
            db.refresh(item)
        except IntegrityError:
            db.rollback()
            raise HTTPException(status_code=409, detail=f"This {resource_name.rstrip('s')} already exists.")
        return item

    def update_item(portfolio_id: int, item_id: int, data: update_schema, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
        item = owned_item(model, portfolio_id, item_id, user, db)
        values = to_storage(data.model_dump(exclude_unset=True))
        if not values:
            raise HTTPException(status_code=422, detail="Provide at least one field to update.")
        for key, value in values.items():
            setattr(item, key, value)
        if isinstance(item, Experience) and item.is_current and item.end_date is not None:
            raise HTTPException(status_code=422, detail="Current experience cannot have an end date.")
        try:
            db.commit()
            db.refresh(item)
        except IntegrityError:
            db.rollback()
            raise HTTPException(status_code=409, detail=f"This {resource_name.rstrip('s')} already exists.")
        return item

    def delete_item(portfolio_id: int, item_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
        item = owned_item(model, portfolio_id, item_id, user, db)
        db.delete(item)
        db.commit()

    router.add_api_route(collection_path, list_items, methods=["GET"], response_model=list[response_schema], name=f"list_{resource_name}")
    router.add_api_route(collection_path, create_item, methods=["POST"], response_model=response_schema, status_code=status.HTTP_201_CREATED, name=f"create_{resource_name}")
    router.add_api_route(item_path, update_item, methods=["PUT"], response_model=response_schema, name=f"update_{resource_name}")
    router.add_api_route(item_path, delete_item, methods=["DELETE"], status_code=status.HTTP_204_NO_CONTENT, name=f"delete_{resource_name}")


register_resource_routes("experiences", Experience, ExperienceCreate, ExperienceUpdate, ExperienceResponse)
register_resource_routes("education", Education, EducationCreate, EducationUpdate, EducationResponse)
register_resource_routes("social-links", SocialLink, SocialLinkCreate, SocialLinkUpdate, SocialLinkResponse)
