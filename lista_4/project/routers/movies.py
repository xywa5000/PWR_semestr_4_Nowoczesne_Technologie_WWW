from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc
from database import SessionLocal
import models, schemas

router = APIRouter(prefix="/movies", tags=["Movies"])

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/", response_model=schemas.MovieOut)
def create_movie(movie: schemas.MovieCreate, db: Session = Depends(get_db)):
    db_movie = models.Movie(**movie.dict())
    db.add(db_movie)
    db.commit()
    db.refresh(db_movie)
    return db_movie

@router.get("/", response_model=list[schemas.MovieOut])
def get_movies(
    category: str = Query(None),
    sort: str = Query("asc", regex="^(asc|desc)$"),
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    query = db.query(models.Movie)

    if category:
        if category not in schemas.allowed_categories:
            raise HTTPException(status_code=400, detail="Invalid category.")
        query = query.filter(models.Movie.category == category)

    query = query.order_by(asc(models.Movie.release_year) if sort == "asc" else desc(models.Movie.release_year))
    query = query.offset(skip).limit(limit)

    return query.all()

@router.delete("/{movie_id}")
def delete_movie(movie_id: int, db: Session = Depends(get_db)):
    movie = db.query(models.Movie).get(movie_id)
    if not movie:
        raise HTTPException(404, "Movie not found")
    db.delete(movie)
    db.commit()
    return {"message": "Movie deleted"}
