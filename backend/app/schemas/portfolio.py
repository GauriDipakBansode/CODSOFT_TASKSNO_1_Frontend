
from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator


# Data required to create a portfolio
class PortfolioCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    bio: Optional[str] = Field(default=None, max_length=2000)
    tagline: Optional[str] = Field(default=None, max_length=250)

    @field_validator('title')
    @classmethod
    def clean_title(cls, value: str) -> str:
        value = value.strip()
        if len(value) < 2:
            raise ValueError('Portfolio title must contain at least 2 characters.')
        return value


# Data allowed when updating a portfolio
class PortfolioUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=150)
    bio: Optional[str] = Field(default=None, max_length=2000)
    tagline: Optional[str] = Field(default=None, max_length=250)

    @field_validator('title')
    @classmethod
    def clean_title(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return value
        value = value.strip()
        if len(value) < 2:
            raise ValueError('Portfolio title must contain at least 2 characters.')
        return value


# Data required to publish or unpublish a portfolio
class PortfolioPublish(BaseModel):
    is_published: bool


class SlugCheck(BaseModel):
    slug: str = Field(min_length=2, max_length=150, pattern=r'^[a-z0-9]+(?:-[a-z0-9]+)*$')


# Portfolio details returned by the API
class PortfolioResponse(BaseModel):
    id: int
    user_id: int
    title: str
    slug: str
    bio: Optional[str]
    tagline: Optional[str] = None
    template_id: Optional[int] = None
    is_published: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PublicProject(BaseModel):
    title: str
    short_description: Optional[str] = None
    description: Optional[str] = None
    project_url: Optional[str] = None
    github_url: Optional[str] = None
    image_url: Optional[str] = None


class PublicSkill(BaseModel):
    name: str
    category: Optional[str] = None


class PublicSocialLink(BaseModel):
    platform: str
    url: str


class PublicExperience(BaseModel):
    company: str
    role: str
    location: Optional[str] = None
    employment_type: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_current: bool
    description: Optional[str] = None


class PublicEducation(BaseModel):
    institution: str
    degree: Optional[str] = None
    field_of_study: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    grade: Optional[str] = None
    description: Optional[str] = None


class PublicPortfolioResponse(BaseModel):
    title: str
    slug: str
    bio: Optional[str]
    owner_name: str
    view_count: int = 0
    template_slug: Optional[str] = None
    theme: dict = Field(default_factory=dict)
    tagline: Optional[str] = None
    seo_title: Optional[str] = None
    seo_description: Optional[str] = None
    projects: list[PublicProject] = Field(default_factory=list)
    skills: list[PublicSkill] = Field(default_factory=list)
    social_links: list[PublicSocialLink] = Field(default_factory=list)
    experiences: list[PublicExperience] = Field(default_factory=list)
    education: list[PublicEducation] = Field(default_factory=list)
