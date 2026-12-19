import json
import re

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload, selectinload
from sqlalchemy import update

from app.database import get_db
from app.models import Portfolio
from app.schemas.portfolio import PublicPortfolioResponse

router = APIRouter(tags=["Public portfolios"])


@router.get("/p/{slug}", response_model=PublicPortfolioResponse)
def get_public_portfolio(slug: str, db: Session = Depends(get_db)):
    portfolio = (
        db.query(Portfolio)
        .options(
            joinedload(Portfolio.owner),
            joinedload(Portfolio.template),
            selectinload(Portfolio.projects),
            selectinload(Portfolio.skills),
            selectinload(Portfolio.social_links),
            selectinload(Portfolio.experiences),
            selectinload(Portfolio.education),
        )
        .filter(
            Portfolio.slug == slug,
            Portfolio.is_published == True,
            Portfolio.deleted_at.is_(None),
        )
        .first()
    )
    if portfolio is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Published portfolio not found.",
        )
    try:
        theme = json.loads(portfolio.theme_config or "{}")
        if not theme and portfolio.template:
            theme = json.loads(portfolio.template.configuration or "{}")
    except (TypeError, json.JSONDecodeError):
        theme = {}
    accent = theme.get("accent") if isinstance(theme, dict) else None
    if not isinstance(accent, str) or not re.fullmatch(r"#[0-9a-fA-F]{6}", accent):
        theme = {}
    else:
        font = theme.get("font")
        theme = {"accent": accent, "font": font if font in {"system", "serif", "mono"} else "system"}

    payload = {
        "title": portfolio.title,
        "slug": portfolio.slug,
        "bio": portfolio.bio,
        "owner_name": portfolio.owner.full_name,
        "view_count": portfolio.view_count + 1,
        "template_slug": portfolio.template.slug if portfolio.template else "minimal-professional",
        "theme": theme,
        "tagline": portfolio.tagline,
        "seo_title": portfolio.seo_title,
        "seo_description": portfolio.seo_description,
        "projects": [
            {
                "title": project.title,
                "short_description": project.short_description,
                "description": project.description,
                "project_url": project.project_url,
                "github_url": project.github_url,
                "image_url": project.image_url,
            }
            for project in portfolio.projects
            if project.status == "published"
        ],
        "skills": [
            {"name": skill.name, "category": skill.category}
            for skill in portfolio.skills
        ],
        "social_links": [
            {"platform": link.platform, "url": link.url}
            for link in portfolio.social_links
        ],
        "experiences": [
            {
                "company": experience.company,
                "role": experience.role,
                "location": experience.location,
                "employment_type": experience.employment_type,
                "start_date": experience.start_date,
                "end_date": experience.end_date,
                "is_current": experience.is_current,
                "description": experience.description,
            }
            for experience in portfolio.experiences
        ],
        "education": [
            {
                "institution": item.institution,
                "degree": item.degree,
                "field_of_study": item.field_of_study,
                "start_date": item.start_date,
                "end_date": item.end_date,
                "grade": item.grade,
                "description": item.description,
            }
            for item in portfolio.education
        ],
    }
    db.execute(
        update(Portfolio)
        .where(Portfolio.id == portfolio.id)
        .values(view_count=Portfolio.view_count + 1)
    )
    db.commit()
    return payload
