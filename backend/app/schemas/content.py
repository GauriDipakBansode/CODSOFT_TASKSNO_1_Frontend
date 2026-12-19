from datetime import date

from pydantic import AnyHttpUrl, BaseModel, Field, field_validator, model_validator


class ProjectCreate(BaseModel):
    title: str = Field(min_length=2, max_length=150)
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, max_length=5000)
    project_url: AnyHttpUrl | None = None
    github_url: AnyHttpUrl | None = None
    image_url: AnyHttpUrl | None = None
    featured: bool = False
    sort_order: int = Field(default=0, ge=0, le=10000)

    @field_validator('title')
    @classmethod
    def clean_title(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError('Project title must contain at least 2 characters.')
        return value


class ProjectUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=150)
    short_description: str | None = Field(default=None, max_length=500)
    description: str | None = Field(default=None, max_length=5000)
    project_url: AnyHttpUrl | None = None
    github_url: AnyHttpUrl | None = None
    image_url: AnyHttpUrl | None = None
    featured: bool | None = None
    sort_order: int | None = Field(default=None, ge=0, le=10000)


class ProjectResponse(BaseModel):
    id: int
    portfolio_id: int
    title: str
    slug: str
    short_description: str | None
    description: str | None
    project_url: str | None
    github_url: str | None
    image_url: str | None
    featured: bool
    sort_order: int

    model_config = {"from_attributes": True}


class SkillCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    category: str | None = Field(default=None, max_length=100)
    proficiency: int | None = Field(default=None, ge=0, le=100)
    sort_order: int = Field(default=0, ge=0, le=10000)

    @field_validator('name')
    @classmethod
    def clean_name(cls, value):
        value = value.strip()
        if not value:
            raise ValueError('Skill name cannot be empty.')
        return value


class SkillUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    category: str | None = Field(default=None, max_length=100)
    proficiency: int | None = Field(default=None, ge=0, le=100)
    sort_order: int | None = Field(default=None, ge=0, le=10000)


class SkillResponse(BaseModel):
    id: int
    portfolio_id: int
    name: str
    category: str | None
    proficiency: int | None
    sort_order: int

    model_config = {"from_attributes": True}


class ExperienceFields(BaseModel):
    company: str = Field(min_length=1, max_length=160)
    role: str = Field(min_length=1, max_length=160)
    location: str | None = Field(default=None, max_length=160)
    employment_type: str | None = Field(default=None, max_length=50)
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool = False
    description: str | None = Field(default=None, max_length=5000)
    sort_order: int = Field(default=0, ge=0, le=10000)

    @model_validator(mode='after')
    def current_has_no_end(self):
        if self.is_current and self.end_date is not None:
            raise ValueError('Current experience cannot have an end date.')
        return self


class ExperienceCreate(ExperienceFields):
    pass


class ExperienceUpdate(BaseModel):
    company: str | None = Field(default=None, min_length=1, max_length=160)
    role: str | None = Field(default=None, min_length=1, max_length=160)
    location: str | None = Field(default=None, max_length=160)
    employment_type: str | None = Field(default=None, max_length=50)
    start_date: date | None = None
    end_date: date | None = None
    is_current: bool | None = None
    description: str | None = Field(default=None, max_length=5000)
    sort_order: int | None = Field(default=None, ge=0, le=10000)


class ExperienceResponse(ExperienceFields):
    id: int
    portfolio_id: int

    model_config = {"from_attributes": True}


class EducationFields(BaseModel):
    institution: str = Field(min_length=1, max_length=200)
    degree: str | None = Field(default=None, max_length=160)
    field_of_study: str | None = Field(default=None, max_length=160)
    start_date: date | None = None
    end_date: date | None = None
    grade: str | None = Field(default=None, max_length=80)
    description: str | None = Field(default=None, max_length=5000)
    sort_order: int = Field(default=0, ge=0, le=10000)


class EducationCreate(EducationFields):
    pass


class EducationUpdate(BaseModel):
    institution: str | None = Field(default=None, min_length=1, max_length=200)
    degree: str | None = Field(default=None, max_length=160)
    field_of_study: str | None = Field(default=None, max_length=160)
    start_date: date | None = None
    end_date: date | None = None
    grade: str | None = Field(default=None, max_length=80)
    description: str | None = Field(default=None, max_length=5000)
    sort_order: int | None = Field(default=None, ge=0, le=10000)


class EducationResponse(EducationFields):
    id: int
    portfolio_id: int

    model_config = {"from_attributes": True}


class SocialLinkCreate(BaseModel):
    platform: str = Field(min_length=2, max_length=50, pattern=r'^[a-zA-Z0-9_-]+$')
    url: AnyHttpUrl
    sort_order: int = Field(default=0, ge=0, le=10000)


class SocialLinkUpdate(BaseModel):
    platform: str | None = Field(default=None, min_length=2, max_length=50, pattern=r'^[a-zA-Z0-9_-]+$')
    url: AnyHttpUrl | None = None
    sort_order: int | None = Field(default=None, ge=0, le=10000)


class SocialLinkResponse(BaseModel):
    id: int
    portfolio_id: int
    platform: str
    url: str
    sort_order: int

    model_config = {"from_attributes": True}
