from pydantic import BaseModel


class TemplateResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: str | None = None
    preview_image_url: str | None = None
    configuration: str
    is_premium: bool
    sort_order: int

    model_config = {"from_attributes": True}


class TemplateSelection(BaseModel):
    template_id: int
