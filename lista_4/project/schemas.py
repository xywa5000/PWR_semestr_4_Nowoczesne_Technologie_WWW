from pydantic import BaseModel, Field, validator
from typing import Optional, Literal
from enum import Enum

allowed_categories = [
    "action", "comedy", "criminal", "family", "horror", "romantic", "sci-fi", "thriller"
]

class UserCreate(BaseModel):
    username: str
    password: str
    role: Optional[Literal["user", "admin"]] = "user"  # domyślnie zwykły user

class UserOut(BaseModel):
    id: int
    username: str
    role: str

    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None


class MovieBase(BaseModel):
    title: str
    description: str
    release_year: int
    category: str

    @validator("category")
    def validate_category(cls, v):
        if v not in allowed_categories:
            raise ValueError(f"Invalid category. Must be one of: {', '.join(allowed_categories)}")
        return v

class MovieCreate(MovieBase):
    pass

class Movie(MovieBase):
    id: int
    class Config:
        orm_mode = True


class ReviewBase(BaseModel):
    content: str
    rating: int = Field(..., ge=1, le=10)  # ocena od 1 do 10

class ReviewCreate(ReviewBase):
    movie_id: int

class Review(ReviewBase):
    id: int
    user_id: int
    movie_id: int
    class Config:
        orm_mode = True
