from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
import models, schemas, auth
from database import get_db

router = APIRouter(prefix="/reviews", tags=["Reviews"], dependencies=[Depends(auth.get_current_user)])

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

    new_review = models.Review(**review.dict(), user_id=current_user.id)
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review


# Wyświetlanie wszystkich recenzji – wszyscy użytkownicy
@router.get("/", response_model=list[schemas.Review])
def list_reviews(db: Session = Depends(get_db), _: models.User = Depends(auth.get_current_user)):
    return db.query(models.Review).all()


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
