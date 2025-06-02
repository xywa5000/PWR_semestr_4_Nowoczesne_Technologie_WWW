Testy w formacie:

* **ID testu**
* **Opis**
* **Metoda HTTP i endpoint**
* **Dane wejściowe**
* **Oczekiwany wynik**

---

# Opis skrócony

| ID  | Opis testu                                                     | Metoda i Endpoint              | Oczekiwany rezultat                             |
| --- | -------------------------------------------------------------- | ------------------------------ | ----------------------------------------------- |
| T1  | Rejestracja użytkownika                                        | `POST /users/register`         | ✅ 200 OK, utworzony użytkownik                  |
| T2  | Rejestracja z istniejącym username                             | `POST /users/register`         | ❌ 400, `"Username already registered"`          |
| T3  | Poprawne logowanie                                             | `POST /users/login`            | ✅ 200 OK, `access_token`                        |
| T4  | Logowanie z błędnym hasłem                                     | `POST /users/login`            | ❌ 400, `"Incorrect username or password"`       |
| T5  | Dodanie filmu przez admina                                     | `POST /movies/`                | ✅ 200 OK, nowy film                             |
| T6  | Dodanie filmu przez zwykłego usera                             | `POST /movies/`                | ❌ 403, `"Admin privileges required"`            |
| T7  | Dodanie filmu z niepoprawną kategorią                          | `POST /movies/`                | ❌ 422, błąd walidacji                           |
| T8  | Usunięcie filmu i powiązanych recenzji                         | `DELETE /movies/?movie_id=X`   | ✅ 200 OK, film i recenzje usunięte              |
| T9  | Usunięcie filmu przez zwykłego usera                           | `DELETE /movies/?movie_id=X`   | ❌ 403, `"Admin privileges required"`            |
| T10 | Dodanie recenzji                                               | `POST /reviews/`               | ✅ 200 OK, nowa recenzja                         |
| T11 | Ocena poza zakresem (np. 0 lub 11)                             | `POST /reviews/`               | ❌ 422, błąd walidacji                           |
| T12 | Druga recenzja tego samego filmu przez tego samego użytkownika | `POST /reviews/`               | ❌ 400, `"You have already reviewed this movie"` |
| T13 | Usunięcie recenzji przez autora                                | `DELETE /reviews/?review_id=X` | ✅ 200 OK, recenzja usunięta                     |
| T14 | Usunięcie recenzji przez admina                                | `DELETE /reviews/?review_id=X` | ✅ 200 OK                                        |
| T15 | Usunięcie recenzji przez innego usera                          | `DELETE /reviews/?review_id=X` | ❌ 403, `"You can only delete your own review"`  |
| T16 | Przegląd recenzji z sortowaniem i filtrem po filmie            | `GET /reviews/?movie_id=1&...` | ✅ 200 OK, posortowane recenzje danego filmu     |
| T17 | Pobranie listy użytkowników bez tokena                         | `GET /users/`                  | ❌ 401 Unauthorized                              |
| T18 | Pobranie filmów bez tokena                                     | `GET /movies/`                 | ❌ 401 Unauthorized                              |

---

# Opis szczegółowy

## 1. Rejestracja i logowanie

### T1: Poprawna rejestracja użytkownika

* `POST /users/register`
* Body:

```json
{
  "username": "user1",
  "password": "pass123",
  "role": "user"
}
```

* Oczekiwany: `200 OK`, zwraca `id`, `username`, `role`

---

### T2: Rejestracja z istniejącym username

* `POST /users/register`
* Body:

```json
{
  "username": "user1",
  "password": "pass123",
  "role": "user"
}
```

* Oczekiwany: `400`, detail: `"Username already registered"`

---

### T3: Poprawne logowanie

* `POST /users/login`
* Body (x-www-form-urlencoded):

```
username=user1
password=pass123
```

* Oczekiwany: `200 OK`, zwraca `access_token`

---

### T4: Logowanie z błędnym hasłem

* Oczekiwany: `400`, detail: `"Incorrect username or password"`

---

## 2. Filmy

### T5: Dodanie filmu przez admina

* `POST /movies/` (z tokenem admina)

```json
{
  "title": "Inception",
  "description": "Dreams inside dreams",
  "release_year": 2010,
  "category": "sci-fi"
}
```

* `200 OK`, zwraca `id`

---

### T6: Dodanie filmu przez zwykłego usera

* `403`, detail: `"Admin privileges required"`

---

### T7: Dodanie filmu z niepoprawną kategorią

```json
{
  "title": "X",
  "description": "Y",
  "release_year": 2020,
  "category": "drama"
}
```

* `422 Unprocessable Entity`, błąd walidacji `category`

---

### T8: Usunięcie filmu i powiązanych recenzji

* `DELETE /movies/?movie_id=X` z tokenem admina
* `200 OK`, zwraca: `"Movie and its reviews deleted"`

---

### T9: Usunięcie filmu przez zwykłego usera

* `403`, detail: `"Admin privileges required"`

---

## 3. Recenzje

### T10: Dodanie recenzji

* `POST /reviews/`

```json
{
  "content": "Great movie!",
  "rating": 9,
  "movie_id": 1
}
```

* `200 OK`, zwraca `id`, `user_id`, `movie_id`

---

### T11: Ocena poza zakresem (np. 0)

```json
{
  "content": "Bad",
  "rating": 0,
  "movie_id": 1
}
```

* `422`, błąd walidacji `rating`

---

### T12: Ten sam użytkownik drugi raz ocenia ten sam film

* `400`, detail: `"You have already reviewed this movie"`

---

### T13: Usunięcie recenzji przez autora

* `DELETE /reviews/?review_id=1` (z tokenem autora)
* `200 OK`

---

### T14: Usunięcie recenzji przez admina

* `200 OK`

---

### T15: Usunięcie recenzji przez innego usera

* `403`, detail: `"You can only delete your own review"`

---

### T16: Przegląd recenzji z sortowaniem

* `GET /reviews/?movie_id=1&sort_by=rating&sort_order=desc`
* `200 OK`, posortowane recenzje tylko dla `movie_id=1`

---

## 4. Autoryzacja

### T17: Próba pobrania listy użytkowników bez tokena

* `GET /users/`
* `401 Unauthorized`

---

### T18: Próba pobrania filmów bez tokena

* `401 Unauthorized`

---
