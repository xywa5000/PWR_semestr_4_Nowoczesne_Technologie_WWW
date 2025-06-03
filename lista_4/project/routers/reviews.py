from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import Optional, Literal
from sqlalchemy.orm import Session
from sqlalchemy import asc, desc
import models, schemas, auth
from database import get_db

router = APIRouter(prefix="/reviews", tags=["Reviews"], dependencies=[])

# Dodanie recenzji – każdy zalogowany użytkownik
@router.post("/", response_model=schemas.Review)
def create_review(
    review: schemas.ReviewCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    movie = db.query(models.Movie).filter(models.Movie.id == review.movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")

    existing_review = db.query(models.Review).filter(
        models.Review.movie_id == review.movie_id,
        models.Review.user_id == current_user.id
    ).first()
    if existing_review:
        raise HTTPException(status_code=400, detail="You have already reviewed this movie")

    new_review = models.Review(**review.dict(), user_id=current_user.id)
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review

# Wyświetlanie wszystkich recenzji – każdy zalogowany użytkownik
@router.get("/", response_model=list[schemas.Review])
def list_reviews(
    db: Session = Depends(get_db),
    movie_id: Optional[int] = Query(None),
    sort_order: Optional[Literal["asc", "desc"]] = "desc",  # sortowanie od najlepszych domyślnie
    skip: int = 0,
    limit: int = 100,
    _: models.User = Depends(auth.get_current_user)
):
    query = db.query(models.Review)
    
    if movie_id:
        query = query.filter(models.Review.movie_id == movie_id)
    
    order = asc(models.Review.rating) if sort_order == "asc" else desc(models.Review.rating)
    query = query.order_by(order)

    return query.offset(skip).limit(limit).all()


# Usuwanie recenzji – tylko autor albo admin
@router.delete("/")
def delete_review(
    review_id: int = Query(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    if review.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="You can only delete your own review")

    db.delete(review)
    db.commit()
    return {"detail": "Review deleted"}
