"""Add normalized profile, template, and portfolio content fields.

Revision ID: 20261219_0002
Revises: 20261219_0001
Create Date: 2026-12-19
"""
from alembic import op
import sqlalchemy as sa

revision = "20261219_0002"
down_revision = "20261219_0001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("users", sa.Column("updated_at", sa.DateTime(), nullable=True))
    op.add_column("users", sa.Column("phone", sa.String(40), nullable=True))
    op.add_column("users", sa.Column("profile_image_url", sa.String(2048), nullable=True))
    op.add_column("users", sa.Column("headline", sa.String(200), nullable=True))
    op.add_column("users", sa.Column("location", sa.String(200), nullable=True))
    op.add_column("users", sa.Column("website", sa.String(2048), nullable=True))
    op.add_column("users", sa.Column("github_url", sa.String(2048), nullable=True))
    op.add_column("users", sa.Column("linkedin_url", sa.String(2048), nullable=True))
    op.add_column("users", sa.Column("twitter_url", sa.String(2048), nullable=True))
    op.add_column("users", sa.Column("bio", sa.Text(), nullable=True))
    op.add_column("users", sa.Column("is_email_verified", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("users", sa.Column("status", sa.String(30), nullable=False, server_default="active"))

    op.create_table(
        "templates",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("slug", sa.String(100), nullable=False),
        sa.Column("description", sa.String(500), nullable=True),
        sa.Column("preview_image_url", sa.String(2048), nullable=True),
        sa.Column("configuration", sa.Text(), nullable=False, server_default="{}"),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("is_premium", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.getutcdate()),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_templates_slug", "templates", ["slug"], unique=True)

    op.add_column("portfolios", sa.Column("tagline", sa.String(250), nullable=True))
    op.add_column("portfolios", sa.Column("description", sa.Text(), nullable=True))
    op.add_column("portfolios", sa.Column("template_id", sa.Integer(), nullable=True))
    op.add_column("portfolios", sa.Column("updated_at", sa.DateTime(), nullable=True))
    op.add_column("portfolios", sa.Column("published_at", sa.DateTime(), nullable=True))
    op.add_column("portfolios", sa.Column("seo_title", sa.String(200), nullable=True))
    op.add_column("portfolios", sa.Column("seo_description", sa.String(320), nullable=True))
    op.add_column("portfolios", sa.Column("theme_config", sa.Text(), nullable=False, server_default="{}"))
    op.add_column("portfolios", sa.Column("view_count", sa.Integer(), nullable=False, server_default="0"))
    op.add_column("portfolios", sa.Column("deleted_at", sa.DateTime(), nullable=True))
    op.create_foreign_key("fk_portfolios_template_id_templates", "portfolios", "templates", ["template_id"], ["id"], ondelete="SET NULL")

    op.create_table(
        "portfolio_sections",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("section_type", sa.String(50), nullable=False),
        sa.Column("title", sa.String(150), nullable=True),
        sa.Column("content", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("is_visible", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.getutcdate()),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_portfolio_sections_portfolio_id", "portfolio_sections", ["portfolio_id"])

    op.create_table(
        "projects",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(150), nullable=False),
        sa.Column("slug", sa.String(160), nullable=False),
        sa.Column("short_description", sa.String(500), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("project_url", sa.String(2048), nullable=True),
        sa.Column("github_url", sa.String(2048), nullable=True),
        sa.Column("image_url", sa.String(2048), nullable=True),
        sa.Column("featured", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("status", sa.String(30), nullable=False, server_default="published"),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.func.getutcdate()),
        sa.Column("updated_at", sa.DateTime(), nullable=True),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("portfolio_id", "slug", name="uq_projects_portfolio_slug"),
    )
    op.create_index("ix_projects_portfolio_id", "projects", ["portfolio_id"])

    op.create_table(
        "skills",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("category", sa.String(100), nullable=True),
        sa.Column("proficiency", sa.Integer(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_skills_portfolio_id", "skills", ["portfolio_id"])

    op.create_table(
        "experiences",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("company", sa.String(160), nullable=False),
        sa.Column("role", sa.String(160), nullable=False),
        sa.Column("location", sa.String(160), nullable=True),
        sa.Column("employment_type", sa.String(50), nullable=True),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("is_current", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_experiences_portfolio_id", "experiences", ["portfolio_id"])

    op.create_table(
        "education",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("institution", sa.String(200), nullable=False),
        sa.Column("degree", sa.String(160), nullable=True),
        sa.Column("field_of_study", sa.String(160), nullable=True),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("grade", sa.String(80), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_education_portfolio_id", "education", ["portfolio_id"])

    op.create_table(
        "social_links",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("portfolio_id", sa.Integer(), nullable=False),
        sa.Column("platform", sa.String(50), nullable=False),
        sa.Column("url", sa.String(2048), nullable=False),
        sa.Column("sort_order", sa.Integer(), nullable=False, server_default="0"),
        sa.ForeignKeyConstraint(["portfolio_id"], ["portfolios.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("portfolio_id", "platform", name="uq_social_portfolio_platform"),
    )
    op.create_index("ix_social_links_portfolio_id", "social_links", ["portfolio_id"])

    templates = sa.table(
        "templates",
        sa.column("name", sa.String), sa.column("slug", sa.String),
        sa.column("description", sa.String), sa.column("configuration", sa.Text),
        sa.column("is_active", sa.Boolean), sa.column("is_premium", sa.Boolean),
        sa.column("sort_order", sa.Integer),
    )
    op.bulk_insert(templates, [
        {"name": "Modern Developer", "slug": "modern-developer", "description": "A focused layout for engineering work.", "configuration": '{"accent":"#6554d9","font":"system"}', "is_active": True, "is_premium": False, "sort_order": 1},
        {"name": "Minimal Professional", "slug": "minimal-professional", "description": "A clean, typography-led portfolio.", "configuration": '{"accent":"#273449","font":"system"}', "is_active": True, "is_premium": False, "sort_order": 2},
        {"name": "Creative Visual", "slug": "creative-visual", "description": "A visual layout for creative work.", "configuration": '{"accent":"#db795f","font":"system"}', "is_active": True, "is_premium": False, "sort_order": 3},
    ])


def downgrade():
    op.drop_index("ix_social_links_portfolio_id", table_name="social_links")
    op.drop_table("social_links")
    op.drop_index("ix_education_portfolio_id", table_name="education")
    op.drop_table("education")
    op.drop_index("ix_experiences_portfolio_id", table_name="experiences")
    op.drop_table("experiences")
    op.drop_index("ix_skills_portfolio_id", table_name="skills")
    op.drop_table("skills")
    op.drop_index("ix_projects_portfolio_id", table_name="projects")
    op.drop_table("projects")
    op.drop_index("ix_portfolio_sections_portfolio_id", table_name="portfolio_sections")
    op.drop_table("portfolio_sections")
    op.drop_constraint("fk_portfolios_template_id_templates", "portfolios", type_="foreignkey")
    for column in ("deleted_at", "view_count", "theme_config", "seo_description", "seo_title", "published_at", "updated_at", "template_id", "description", "tagline"):
        op.drop_column("portfolios", column)
    op.drop_index("ix_templates_slug", table_name="templates")
    op.drop_table("templates")
    for column in ("status", "is_email_verified", "bio", "twitter_url", "linkedin_url", "github_url", "website", "location", "headline", "profile_image_url", "phone", "updated_at"):
        op.drop_column("users", column)
