from fastapi import FastAPI, Depends
from auth import get_current_user
import models
from database import engine
from routers import users, movies, reviews

models.Base.metadata.create_all(bind=engine)

app = FastAPI()
app.include_router(users.router)
app.include_router(movies.router)
app.include_router(reviews.router)
