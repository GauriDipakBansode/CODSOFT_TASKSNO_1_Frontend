from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import get_current_user
from app.models import Portfolio, Template, User
from app.schemas.template import TemplateResponse, TemplateSelection

router = APIRouter(tags=["Templates"])


@router.get("/templates", response_model=list[TemplateResponse])
def list_templates(db: Session = Depends(get_db)):
    return db.query(Template).filter(Template.is_active == True).order_by(Template.sort_order, Template.id).all()


@router.get("/templates/{template_id}", response_model=TemplateResponse)
def get_template(template_id: int, db: Session = Depends(get_db)):
    template = db.query(Template).filter(Template.id == template_id, Template.is_active == True).first()
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found.")
    return template


@router.post("/portfolios/{portfolio_id}/template", response_model=TemplateResponse)
def select_template(
    portfolio_id: int,
    selection: TemplateSelection,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == current_user.id,
        Portfolio.deleted_at.is_(None),
    ).first()
    if portfolio is None:
        raise HTTPException(status_code=404, detail="Portfolio not found.")
    template = db.query(Template).filter(
        Template.id == selection.template_id,
        Template.is_active == True,
    ).first()
    if template is None:
        raise HTTPException(status_code=404, detail="Template not found.")
    portfolio.template_id = template.id
    db.commit()
    return template
