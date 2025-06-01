from pydantic import BaseModel, validator
from typing import Optional

allowed_categories = {
    "action", "comedy", "criminal", "family",
    "horror", "romantic", "sci-fi", "thriller"
}

class UserCreate(BaseModel):
    username: str
    email: str

class UserOut(UserCreate):
    id: int
    class Config:
        orm_mode = True

class MovieCreate(BaseModel):
    title: str
    description: str
    release_year: int
    category: str

    @validator("category")
    def validate_category(cls, v):
        if v not in allowed_categories:
            raise ValueError(f"Invalid category. Choose from: {', '.join(allowed_categories)}")
        return v

class MovieOut(MovieCreate):
    id: int
    class Config:
        orm_mode = True

class ReviewCreate(BaseModel):
    content: str
    rating: int
    user_id: int
    movie_id: int

class ReviewOut(ReviewCreate):
    id: int
    class Config:
        orm_mode = True
