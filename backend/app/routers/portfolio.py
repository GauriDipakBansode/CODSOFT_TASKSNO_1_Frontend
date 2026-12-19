
import re
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database import get_db
from app.dependencies import get_current_user
from app.models import User, Portfolio

from app.schemas.portfolio import (
    PortfolioCreate,
    PortfolioUpdate,
    PortfolioPublish,
    PortfolioResponse,
    SlugCheck,
)


router = APIRouter(
    prefix="/portfolios",
    tags=["Portfolios"]
)


# Generate a URL-friendly portfolio slug
def generate_slug(title: str) -> str:
    slug = title.strip().lower()
    slug = re.sub(r"[^a-z0-9]+", "-", slug)
    slug = slug.strip("-")

    return slug or "portfolio"


# Find a unique slug
def generate_unique_slug(title: str, db: Session, excluding_id: int | None = None) -> str:
    base_slug = generate_slug(title)
    slug = base_slug
    counter = 1

    query = db.query(Portfolio).filter(Portfolio.slug == slug)
    if excluding_id is not None:
        query = query.filter(Portfolio.id != excluding_id)
    while query.first():
        counter += 1
        slug = f"{base_slug}-{counter}"
        query = db.query(Portfolio).filter(Portfolio.slug == slug)
        if excluding_id is not None:
            query = query.filter(Portfolio.id != excluding_id)

    return slug


# Get a portfolio belonging to the logged-in user
def get_user_portfolio(
    portfolio_id: int,
    current_user: User,
    db: Session
):
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == current_user.id,
        Portfolio.deleted_at.is_(None),
    ).first()

    if portfolio is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Portfolio not found."
        )

    return portfolio


# ---------------- CREATE PORTFOLIO ----------------

@router.post(
    "",
    response_model=PortfolioResponse,
    status_code=status.HTTP_201_CREATED
)
def create_portfolio(
    portfolio_data: PortfolioCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_portfolio = Portfolio(
        user_id=current_user.id,
        title=portfolio_data.title.strip(),
        slug=generate_unique_slug(portfolio_data.title, db),
        bio=portfolio_data.bio,
        tagline=portfolio_data.tagline,
        is_published=False
    )

    db.add(new_portfolio)
    try:
        db.commit()
        db.refresh(new_portfolio)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A portfolio with this URL already exists.")

    return new_portfolio


# ---------------- GET ALL USER PORTFOLIOS ----------------

@router.get(
    "",
    response_model=list[PortfolioResponse]
)
def get_my_portfolios(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    portfolios = db.query(Portfolio).filter(
        Portfolio.user_id == current_user.id,
        Portfolio.deleted_at.is_(None),
    ).order_by(
        Portfolio.created_at.desc()
    ).all()

    return portfolios


# ---------------- GET ONE PORTFOLIO ----------------

@router.get(
    "/{portfolio_id}",
    response_model=PortfolioResponse
)
def get_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_user_portfolio(
        portfolio_id,
        current_user,
        db
    )


# ---------------- UPDATE PORTFOLIO ----------------

@router.put(
    "/{portfolio_id}",
    response_model=PortfolioResponse
)
def update_portfolio(
    portfolio_id: int,
    portfolio_data: PortfolioUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    portfolio = get_user_portfolio(
        portfolio_id,
        current_user,
        db
    )

    update_data = portfolio_data.model_dump(
        exclude_unset=True
    )

    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Provide at least one field to update."
        )

    if "title" in update_data:
        if update_data["title"] is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Portfolio title cannot be empty."
            )

        update_data["title"] = update_data["title"].strip()
        update_data["slug"] = generate_unique_slug(
            update_data["title"], db, excluding_id=portfolio.id
        )

    for field, value in update_data.items():
        setattr(portfolio, field, value)

    try:
        db.commit()
        db.refresh(portfolio)
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="A portfolio with this URL already exists.")

    return portfolio


# ---------------- PUBLISH / UNPUBLISH PORTFOLIO ----------------

@router.patch(
    "/{portfolio_id}/publish",
    response_model=PortfolioResponse
)
def publish_portfolio(
    portfolio_id: int,
    publish_data: PortfolioPublish,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    portfolio = get_user_portfolio(
        portfolio_id,
        current_user,
        db
    )

    portfolio.is_published = publish_data.is_published
    portfolio.published_at = (
        datetime.now(timezone.utc).replace(tzinfo=None)
        if publish_data.is_published else None
    )

    db.commit()
    db.refresh(portfolio)

    return portfolio


# ---------------- DELETE PORTFOLIO ----------------

@router.delete(
    "/{portfolio_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_portfolio(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    portfolio = get_user_portfolio(
        portfolio_id,
        current_user,
        db
    )

    portfolio.deleted_at = datetime.now(timezone.utc).replace(tzinfo=None)
    portfolio.is_published = False
    db.commit()

    return None


@router.post("/{portfolio_id}/check-slug")
def check_portfolio_slug(
    portfolio_id: int,
    data: SlugCheck,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_user_portfolio(portfolio_id, current_user, db)
    existing = db.query(Portfolio.id).filter(
        Portfolio.slug == data.slug,
        Portfolio.id != portfolio_id,
    ).first()
    return {"slug": data.slug, "available": existing is None}


@router.get("/{portfolio_id}/analytics")
def get_portfolio_analytics(
    portfolio_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = get_user_portfolio(portfolio_id, current_user, db)
    return {"portfolio_id": portfolio.id, "view_count": portfolio.view_count}
