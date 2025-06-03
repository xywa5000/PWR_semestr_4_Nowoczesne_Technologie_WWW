import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

tokens = {}
user_ids = {}
movie_ids = {}
review_ids = {}

user_A_name = "user_A"
user_A_pass = "user_A_pass"

user_B_name = "user_B"
user_B_pass = "user_B_pass"

admin_name = "admin_test"
admin_pass = "admin_pass"

def register(username, password, role="user"):
    return client.post("/users/register", json={"username": username, "password": password, "role": role})

def login(username, password):
    return client.post("/users/login", data={"username": username, "password": password})

def post_movie(body, token):
    return client.post("/movies/", json=body, headers={"Authorization": f"Bearer {token}"})

def post_review(body, token):
    return client.post("/reviews/", json=body, headers={"Authorization": f"Bearer {token}"})

def delete_movie(id, token):
    return client.delete(f"/movies/?movie_id={id}", headers={"Authorization": f"Bearer {token}"})

def delete_review(id, token):
    return client.delete(f"/reviews/?review_id={id}", headers={"Authorization": f"Bearer {token}"})

def delete_user(id, token):
    return client.delete(f"/users/?user_id={id}", headers={"Authorization": f"Bearer {token}"})

@pytest.mark.order(1)
def test_scenario_1_user_registration_and_login():
    # user_A
    result = register(user_A_name, user_A_pass)
    assert result.status_code == 200
    user_ids[user_A_name] = result.json()["id"]

    result = client.post("/users/login", data={"username": user_A_name, "password": "wrong"})
    assert result.status_code == 400
    assert result.json()["detail"] == "Incorrect username or password"

    result = client.post("/users/login", data={"username": user_A_name, "password": user_A_pass})
    assert result.status_code == 200
    tokens[user_A_name] = result.json()["access_token"]

    # user_B
    result = register(user_B_name, user_B_pass)
    assert result.status_code == 200
    user_ids[user_B_name] = result.json()["id"]

    result = client.post("/users/login", data={"username": user_B_name, "password": "wrong"})
    assert result.status_code == 400
    assert result.json()["detail"] == "Incorrect username or password"

    result = client.post("/users/login", data={"username": user_B_name, "password": user_B_pass})
    assert result.status_code == 200
    tokens[user_B_name] = result.json()["access_token"]

    # admin
    result = register(admin_name, admin_pass, "admin")
    assert result.status_code == 200
    user_ids[admin_name] = result.json()["id"]

    result = client.post("/users/login", data={"username": admin_name, "password": "wrong"})
    assert result.status_code == 400
    assert result.json()["detail"] == "Incorrect username or password"

    result = client.post("/users/login", data={"username": admin_name, "password": admin_pass})
    assert result.status_code == 200
    tokens[admin_name] = result.json()["access_token"]

@pytest.mark.order(2)
def test_utils_1():
    body_A = {
        "title": "Valid Movie",
        "description": "Valid",
        "release_year": 2025,
        "category": "comedy"
    }
    body_B = {
        "title": "Another Valid Movie",
        "description": "Valid",
        "release_year": 2025,
        "category": "action"
    }

    result = post_movie(body_A, tokens[admin_name])
    assert result.status_code == 200
    movie_ids["movie_A"] = result.json()["id"]

    
    result = post_movie(body_B, tokens[admin_name])
    assert result.status_code == 200
    movie_ids["movie_B"] = result.json()["id"]

@pytest.mark.order(3)
def test_scenario_2_reviews_and_rating_validation():
    body_A = {
        "content": "Great",
        "rating": 8,
        "movie_id": movie_ids["movie_A"]
    }
    body_B = {
        "content": "Amazing",
        "rating": 11,
        "movie_id": movie_ids["movie_B"]
    }
    body_C = {
        "content": "Good",
        "rating": 5,
        "movie_id": movie_ids["movie_B"]
    }

    result = post_review(body_A, tokens[user_A_name])
    assert result.status_code == 200
    review_ids[user_A_name] = result.json()["id"]

    result = post_review(body_B, tokens[user_A_name])
    assert result.status_code == 422

    result = post_review(body_C, tokens[user_A_name])
    assert result.status_code == 200

    result = post_review(body_C, tokens[user_A_name])
    assert result.status_code == 400


@pytest.mark.order(4)
def test_scenario_3_delete_own_and_others_reviews():
    body_A = {
        "content": "OK",
        "rating": 6,
        "movie_id": movie_ids["movie_B"]
    }

    result = post_review(body_A, tokens[user_B_name])
    assert result.status_code == 200
    review_ids[user_B_name] = result.json()["id"]

    result = delete_review(review_ids[user_B_name], tokens[user_A_name])
    assert result.status_code == 403

    result = delete_review(review_ids[user_A_name], tokens[user_A_name])
    assert result.status_code == 200

@pytest.mark.order(5)
def test_scenario_4_admin_operations():
    body_A = {
        "title": "Valid Category",
        "description": "Valid",
        "release_year": 2025,
        "category": "comedy"
    }
    body_B = {
        "title": "Invalid Movie",
        "description": "Invalid",
        "release_year": 2025,
        "category": "badcategory"
    }

    result = post_movie(body_A, tokens[admin_name])
    assert result.status_code == 200
    movie_ids["movie_C"] = result.json()["id"]

    result = post_movie(body_B, tokens[admin_name])
    assert result.status_code == 422

    result = post_movie(body_A, tokens[user_A_name])
    assert result.status_code == 403

    result = delete_review(review_ids[user_B_name], tokens[admin_name])
    assert result.status_code == 200

    result = delete_movie(movie_ids["movie_A"], tokens[user_A_name])
    assert result.status_code == 403

    result = delete_movie(movie_ids["movie_A"], tokens[admin_name])
    assert result.status_code == 200

    result = delete_user(user_ids[user_B_name], tokens[user_A_name])
    assert result.status_code == 403

    result = delete_user(user_ids[user_B_name], tokens[admin_name])
    assert result.status_code == 200

@pytest.mark.order(6)
def test_utils_2():
    result = delete_movie(movie_ids["movie_B"], tokens[admin_name])
    assert result.status_code == 200

    result = delete_movie(movie_ids["movie_C"], tokens[admin_name])
    assert result.status_code == 200

    result = delete_user(user_ids[user_A_name], tokens[admin_name])
    assert result.status_code == 200

    result = delete_user(user_ids[admin_name], tokens[admin_name])
    assert result.status_code == 200
