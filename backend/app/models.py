
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    Date,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, nullable=True, onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    phone = Column(String(40), nullable=True)
    profile_image_url = Column(String(2048), nullable=True)
    headline = Column(String(200), nullable=True)
    location = Column(String(200), nullable=True)
    website = Column(String(2048), nullable=True)
    github_url = Column(String(2048), nullable=True)
    linkedin_url = Column(String(2048), nullable=True)
    twitter_url = Column(String(2048), nullable=True)
    bio = Column(Text, nullable=True)
    is_email_verified = Column(Boolean, nullable=False, default=False)
    status = Column(String(30), nullable=False, default="active")

    # One user can have multiple portfolios
    portfolios = relationship(
        "Portfolio",
        back_populates="owner",
        cascade="all, delete-orphan"
    )


class Portfolio(Base):
    __tablename__ = "portfolios"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    title = Column(String(150), nullable=False)
    slug = Column(String(150), unique=True, index=True, nullable=False)
    bio = Column(Text, nullable=True)
    tagline = Column(String(250), nullable=True)
    description = Column(Text, nullable=True)
    template_id = Column(Integer, ForeignKey("templates.id", ondelete="SET NULL"), nullable=True)
    is_published = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, nullable=True, onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    published_at = Column(DateTime, nullable=True)
    seo_title = Column(String(200), nullable=True)
    seo_description = Column(String(320), nullable=True)
    theme_config = Column(Text, nullable=False, default="{}")
    view_count = Column(Integer, nullable=False, default=0)
    deleted_at = Column(DateTime, nullable=True)

    # Connect portfolio to its owner
    owner = relationship("User", back_populates="portfolios")
    template = relationship("Template", back_populates="portfolios")
    sections = relationship("PortfolioSection", back_populates="portfolio", cascade="all, delete-orphan", order_by="PortfolioSection.sort_order")
    projects = relationship("Project", back_populates="portfolio", cascade="all, delete-orphan", order_by="Project.sort_order")
    skills = relationship("Skill", back_populates="portfolio", cascade="all, delete-orphan", order_by="Skill.sort_order")
    experiences = relationship("Experience", back_populates="portfolio", cascade="all, delete-orphan", order_by="Experience.sort_order")
    education = relationship("Education", back_populates="portfolio", cascade="all, delete-orphan", order_by="Education.sort_order")
    social_links = relationship("SocialLink", back_populates="portfolio", cascade="all, delete-orphan", order_by="SocialLink.sort_order")


class Template(Base):
    __tablename__ = "templates"
    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), nullable=False, unique=True, index=True)
    description = Column(String(500), nullable=True)
    preview_image_url = Column(String(2048), nullable=True)
    configuration = Column(Text, nullable=False, default="{}")
    is_active = Column(Boolean, nullable=False, default=True)
    is_premium = Column(Boolean, nullable=False, default=False)
    sort_order = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, nullable=True, onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    portfolios = relationship("Portfolio", back_populates="template")


class PortfolioSection(Base):
    __tablename__ = "portfolio_sections"
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    section_type = Column(String(50), nullable=False)
    title = Column(String(150), nullable=True)
    content = Column(Text, nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    is_visible = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, nullable=True, onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    portfolio = relationship("Portfolio", back_populates="sections")


class Project(Base):
    __tablename__ = "projects"
    __table_args__ = (UniqueConstraint("portfolio_id", "slug", name="uq_projects_portfolio_slug"),)
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    slug = Column(String(160), nullable=False)
    short_description = Column(String(500), nullable=True)
    description = Column(Text, nullable=True)
    project_url = Column(String(2048), nullable=True)
    github_url = Column(String(2048), nullable=True)
    image_url = Column(String(2048), nullable=True)
    featured = Column(Boolean, nullable=False, default=False)
    sort_order = Column(Integer, nullable=False, default=0)
    status = Column(String(30), nullable=False, default="published")
    created_at = Column(DateTime, nullable=False, default=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    updated_at = Column(DateTime, nullable=True, onupdate=lambda: datetime.now(timezone.utc).replace(tzinfo=None))
    portfolio = relationship("Portfolio", back_populates="projects")


class Skill(Base):
    __tablename__ = "skills"
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(100), nullable=True)
    proficiency = Column(Integer, nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    portfolio = relationship("Portfolio", back_populates="skills")


class Experience(Base):
    __tablename__ = "experiences"
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    company = Column(String(160), nullable=False)
    role = Column(String(160), nullable=False)
    location = Column(String(160), nullable=True)
    employment_type = Column(String(50), nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    is_current = Column(Boolean, nullable=False, default=False)
    description = Column(Text, nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    portfolio = relationship("Portfolio", back_populates="experiences")


class Education(Base):
    __tablename__ = "education"
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    institution = Column(String(200), nullable=False)
    degree = Column(String(160), nullable=True)
    field_of_study = Column(String(160), nullable=True)
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    grade = Column(String(80), nullable=True)
    description = Column(Text, nullable=True)
    sort_order = Column(Integer, nullable=False, default=0)
    portfolio = relationship("Portfolio", back_populates="education")


class SocialLink(Base):
    __tablename__ = "social_links"
    __table_args__ = (UniqueConstraint("portfolio_id", "platform", name="uq_social_portfolio_platform"),)
    id = Column(Integer, primary_key=True)
    portfolio_id = Column(Integer, ForeignKey("portfolios.id", ondelete="CASCADE"), nullable=False, index=True)
    platform = Column(String(50), nullable=False)
    url = Column(String(2048), nullable=False)
    sort_order = Column(Integer, nullable=False, default=0)
    portfolio = relationship("Portfolio", back_populates="social_links")
