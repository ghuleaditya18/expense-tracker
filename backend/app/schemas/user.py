import re
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator

EMAIL_REGEX = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
NAME_REGEX = re.compile(r"^[A-Za-z][A-Za-z\s.'-]{1,99}$")
PASSWORD_REGEX = re.compile(
    r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':\"\\|,.<>/?~`])\S{8,128}$"
)


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not NAME_REGEX.match(cleaned):
            raise ValueError(
                "Name must be 2–100 characters and start with a letter (letters, spaces, ., ', - allowed)"
            )
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = str(value).strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address (e.g. name@example.com)")
        return cleaned

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if not PASSWORD_REGEX.match(value):
            raise ValueError(
                "Password must be 8–128 characters with at least 1 uppercase letter, "
                "1 lowercase letter, 1 number, 1 special character, and no spaces"
            )
        return value


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = str(value).strip().lower()
        if not EMAIL_REGEX.match(cleaned):
            raise ValueError("Please enter a valid email address")
        return cleaned


class BudgetUpdate(BaseModel):
    monthly_budget: float | None = Field(default=None, gt=0)

    @field_validator("monthly_budget")
    @classmethod
    def validate_budget(cls, value: float | None) -> float | None:
        if value is not None and round(value, 2) != value:
            raise ValueError("Monthly budget can have at most 2 decimal places")
        return value


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    monthly_budget: float | None = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
