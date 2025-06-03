# Dokumentacja API

## API Endpoints

Wymagania dostępowe:

- [a] - all
- [u] - user
- [s] - superuser (admin)

| Kategoria   | Metoda | Endpoint               | Dostęp                         |
| ----------- | ------ | ---------------------- | ------------------------------ |
| **Users**   | POST   | `/users/register`      | Publiczny `[a]`                |
|             | POST   | `/users/login`         | Publiczny (a)                  |
|             | GET    | `/users/`              | Administrator `[s]`            |
|             | DELETE | `/users/{user_id}`     | Administrator `[s]`            |
| **Movies**  | POST   | `/movies/`             | Administrator `[s]`            |
|             | GET    | `/movies/`             | Użytkownik `[u]`               |
|             | DELETE | `/movies/{movie_id}`   | Administrator `[s]`            |
| **Reviews** | POST   | `/reviews/`            | Użytkownik `[u]`               |
|             | GET    | `/reviews/`            | Użytkownik `[u]`               |
|             | DELETE | `/reviews/{review_id}` | Użytkownik / Admin `[u]/[s]`   |


## Uruchamianie

```
$ uvicorn main:app --reload
```

FastAPI dostępne jest tutaj: http://127.0.0.1:8000/docs

## Autoryzacja

Wszystkie operacje wymagające autoryzacji muszą zawierać nagłówek:

```
Authorization: Bearer <access_token>
```

Token uzyskiwany jest podczas logowania.



## Użytkownicy

### POST `/register`

**Opis:** Rejestracja nowego użytkownika

**Dostęp:** Publiczny

**Body:**

```json
{
  "username": "jan",
  "password": "tajnehaslo",
  "is_admin": false
}
```



### POST `/login`

**Opis:** Logowanie i uzyskanie tokena JWT

**Dostęp:** Publiczny

**Body:**

```json
{
  "username": "jan",
  "password": "tajnehaslo"
}
```

**Response:**

```json
{
  "access_token": "<token>",
  "token_type": "bearer"
}
```



## Filmy

### GET `/movies/`

**Opis:** Lista wszystkich filmów

**Dostęp:** Publiczny



### GET `/movies/{movie_id}`

**Opis:** Szczegóły konkretnego filmu

**Dostęp:** Publiczny



### POST `/movies/`

**Opis:** Dodanie nowego filmu

**Dostęp:** Tylko administrator

**Body:**

```json
{
  "title": "Incepcja",
  "description": "Film o snach",
  "category": "Sci-Fi"
}
```



### DELETE `/movies/{movie_id}`

**Opis:** Usunięcie filmu (wraz z recenzjami)

**Dostęp:** Tylko administrator



## Recenzje

### GET `/reviews/`

**Opis:** Lista wszystkich recenzji

**Dostęp:** Publiczny



### GET `/movies/{movie_id}/reviews`

**Opis:** Recenzje danego filmu

**Dostęp:** Publiczny



### POST `/reviews/`

**Opis:** Dodanie recenzji filmu

**Dostęp:** Zalogowany użytkownik

**Body:**

```json
{
  "movie_id": 1,
  "rating": 8,
  "comment": "Świetny film"
}
```

**Zasady:**

* `rating` musi być liczbą całkowitą od 1 do 10

* Każdy użytkownik może ocenić dany film tylko raz



### DELETE `/reviews/{review_id}`

**Opis:** Usunięcie własnej recenzji

**Dostęp:** Właściciel recenzji lub administrator



## Operacje tylko dla administratora

* `POST /movies/` – dodanie filmu
* `DELETE /movies/{movie_id}` – usunięcie filmu
* `GET /users/` – lista użytkowników (jeśli zaimplementowane)
* `DELETE /users/{user_id}` – usunięcie użytkownika (jeśli zaimplementowane)



## Kody odpowiedzi

| Kod | Znaczenie                          |
| --- | ---------------------------------- |
| 200 | OK                                 |
| 201 | Utworzono                          |
| 400 | Błąd żądania                       |
| 401 | Brak autoryzacji                   |
| 403 | Brak dostępu                       |
| 404 | Nie znaleziono                     |
| 422 | Błąd walidacji danych wejściowych  |
