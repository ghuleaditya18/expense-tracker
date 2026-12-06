import re
from pydantic import BaseModel, ConfigDict, Field, field_validator

CATEGORY_NAME_REGEX = re.compile(r"^[A-Za-z0-9][A-Za-z0-9\s&/-]{1,49}$")
HEX_COLOR_REGEX = re.compile(r"^#[0-9A-Fa-f]{6}$")


class CategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=50)
    color: str = "#0d9488"

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not CATEGORY_NAME_REGEX.match(cleaned):
            raise ValueError(
                "Category name must be 2–50 characters (letters, numbers, spaces, &, /, -)"
            )
        return cleaned

    @field_validator("color")
    @classmethod
    def validate_color(cls, value: str) -> str:
        cleaned = value.strip()
        if not HEX_COLOR_REGEX.match(cleaned):
            raise ValueError("Color must be a valid 6-digit hex code (e.g. #0d9488)")
        return cleaned


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    color: str
    user_id: int
