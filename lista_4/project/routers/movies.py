from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc
from typing import Optional, Literal
import models, schemas, auth
from database import get_db

router = APIRouter(prefix="/movies", tags=["Movies"], dependencies=[])

@router.post("/", response_model=schemas.Movie)
def create_movie(
    movie: schemas.MovieCreate,
    db: Session = Depends(get_db),
    _: models.User = Depends(auth.get_current_admin)
):
    db_movie = models.Movie(**movie.dict())
    db.add(db_movie)
    db.commit()
    db.refresh(db_movie)
    return db_movie


@router.get("/", response_model=list[schemas.Movie])
def list_movies(
    db: Session = Depends(get_db),
    category: Optional[str] = Query(None),
    sort_by: Optional[Literal["release_year", "category"]] = "release_year",
    sort_order: Optional[Literal["asc", "desc"]] = "asc",
    skip: int = 0,
    limit: int = 100,
    _: models.User = Depends(auth.get_current_user)  # każdy zalogowany użytkownik
):
    query = db.query(models.Movie)
    
    if category:
        query = query.filter(models.Movie.category == category)
    
    if sort_by:
        order = asc(getattr(models.Movie, sort_by)) if sort_order == "asc" else desc(getattr(models.Movie, sort_by))
        query = query.order_by(order)
    
    return query.offset(skip).limit(limit).all()


@router.delete("/")
def delete_movie(movie_id: int = Query(...), db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_admin)):
    movie = db.query(models.Movie).filter(models.Movie.id == movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    # Usuń wszystkie recenzje tego filmu
    db.query(models.Review).filter(models.Review.movie_id == movie_id).delete()

    db.delete(movie)
    db.commit()
    return {"detail": "Movie and its reviews deleted"}
