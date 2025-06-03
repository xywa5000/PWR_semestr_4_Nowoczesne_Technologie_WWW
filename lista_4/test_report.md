# Raport

## Format testów

* **ID testu**
* **Opis**
* **Metoda HTTP i endpoint**
* **Dane wejściowe**
* **Oczekiwany wynik**

## Uruchamianie

```
  pytest test_scenarios.py --tb=short -v --disable-warnings
```

---

# **Opis skrócony**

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
| T10 | Przeglądanie filmów z sortowaniem                              | `POST /movies/...`             | ✅ 200 OK, posortowane filmy danej kategorii     |
| T11 | Dodanie recenzji                                               | `POST /reviews/`               | ✅ 200 OK, nowa recenzja                         |
| T12 | Ocena poza zakresem (np. 0 lub 11)                             | `POST /reviews/`               | ❌ 422, błąd walidacji                           |
| T13 | Druga recenzja tego samego filmu przez tego samego użytkownika | `POST /reviews/`               | ❌ 400, `"You have already reviewed this movie"` |
| T14 | Usunięcie recenzji przez autora                                | `DELETE /reviews/?review_id=X` | ✅ 200 OK, recenzja usunięta                     |
| T15 | Usunięcie recenzji przez admina                                | `DELETE /reviews/?review_id=X` | ✅ 200 OK                                        |
| T16 | Usunięcie recenzji przez innego usera                          | `DELETE /reviews/?review_id=X` | ❌ 403, `"You can only delete your own review"`  |
| T17 | Przegląd recenzji z sortowaniem i filtrem po filmie            | `GET /reviews/?movie_id=1&...` | ✅ 200 OK, posortowane recenzje danego filmu     |
| T18 | Pobranie listy użytkowników bez tokena                         | `GET /users/`                  | ❌ 401 Unauthorized                              |
| T19 | Pobranie filmów bez tokena                                     | `GET /movies/`                 | ❌ 401 Unauthorized                              |

---

# **Opis szczegółowy**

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
* Body:

```json
username=user1
password=pass123
```

* Oczekiwany: `200 OK`, zwraca `access_token`

---

### T4: Logowanie z błędnym hasłem

* `POST /users/login`
* Body:

```json
username=user1
password=wrong_pass
```

* Oczekiwany: `400`, detail: `"Incorrect username or password"`

---

## 2. Filmy

### T5: Dodanie filmu przez admina

* `POST /movies/` (z tokenem admina)
* Body:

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

* `POST /movies/` (z tokenem usera)
* Body:

```json
{
  "title": "Inception",
  "description": "Dreams inside dreams",
  "release_year": 2010,
  "category": "sci-fi"
}
```

* `403`, detail: `"Admin privileges required"`

---

### T7: Dodanie filmu z niepoprawną kategorią

* `POST /movies/` (z tokenem admina)
* Body:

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

* `DELETE /movies/?movie_id=X` (z tokenem admina)
* Params:

```json
{
    "movie_id": 1
}
```

* `200 OK`, zwraca: `"Movie and its reviews deleted"`

---

### T9: Usunięcie filmu przez zwykłego usera

* `DELETE /movies/?movie_id=X` (z tokenem usera)
* Params:

```json
{
    "movie_id": 1
}
```

* `403`, detail: `"Admin privileges required"`

---

### T10: Przeglądanie filmów z sortowaniem

* `GET /movies/?category=horror&sort_by=release_year&sort_order=asc&skip=0&limit=10`
* Params:

```json
{
    "category": "horror",
    "sort_by": "release_year",
    "sort_order": "asc",
    "skip": 0,
    "limit": 10
}
```

* `200 OK`, posortowane filmy danej kategorii

---

## 3. Recenzje

### T11: Dodanie recenzji

* `POST /reviews/`
* Body:

```json
{
  "content": "Great movie!",
  "rating": 9,
  "movie_id": 1
}
```

* `200 OK`, zwraca `id`, `user_id`, `movie_id`

---

### T12: Ocena poza zakresem (np. 0)

* `POST /reviews/`
* Body:

```json
{
  "content": "Bad",
  "rating": 0,
  "movie_id": 1
}
```

* `422`, błąd walidacji `rating`

---

### T13: Ten sam użytkownik drugi raz ocenia ten sam film

* `POST /reviews/`
* Body:

```json
{
  "content": "Great movie!",
  "rating": 9,
  "movie_id": 1
}
```

* `400`, detail: `"You have already reviewed this movie"`

---

### T14: Usunięcie recenzji przez autora

* `DELETE /reviews/?review_id=1` (z tokenem autora)
* Params:

```json
{
    "review_id": 1
}
```

* `200 OK`

---

### T15: Usunięcie recenzji przez admina

* `DELETE /reviews/?review_id=1` (z tokenem admina)
* Params:

```json
{
    "review_id": 1
}
```

* `200 OK`

---

### T16: Usunięcie recenzji przez innego usera

* `DELETE /reviews/?review_id=1` (z tokenem innego usera)
* Params:

```json
{
    "review_id": 1
}
```

* `403`, detail: `"You can only delete your own review"`

---

### T17: Przegląd recenzji z sortowaniem

* `GET /reviews/?movie_id=1&sort_by=rating&sort_order=desc`
* Params:

```json
{
    "movie_id": 1,
    "sort_order": "asc",
    "skip": 0,
    "limit": 10
}
```

* `200 OK`, posortowane recenzje tylko dla `movie_id=1`

---

## 4. Autoryzacja

### T18: Próba pobrania listy użytkowników bez tokena

* `GET /users/`
* `401 Unauthorized`

---

### T19: Próba pobrania filmów bez tokena

* `GET /movies/`
* `401 Unauthorized`

---

# **Przeprowadzone scenariusze testowe**

## Scenariusz 1: Rejestracja i logowanie użytkownika

| Krok | Opis działania                   | Oczekiwany wynik                          | ID testu | Wynik |
| ---- | -------------------------------- | ----------------------------------------- | -------- | ----- |
| 1    | Rejestracja nowego użytkownika   | ✅ 200 OK, użytkownik utworzony            | T1       | ✅  |
| 2    | Próba logowania z błędnym hasłem | ❌ 400, `"Incorrect username or password"` | T4       | ✅  |
| 3    | Logowanie z poprawnymi danymi    | ✅ 200 OK, zwrócony `access_token`         | T3       | ✅  |

---

## Scenariusz 2: Dodawanie recenzji i walidacja oceny

| Krok | Opis działania                         | Oczekiwany wynik                                | ID testu | Wynik |
| ---- | -------------------------------------- | ----------------------------------------------- | -------- | ----- |
| 1    | Logowanie użytkownika                  | ✅ 200 OK                                        | T3       | ✅  |
| 2    | Dodanie recenzji filmu A z oceną 8     | ✅ 200 OK, recenzja dodana                       | T11      | ✅  |
| 3    | Dodanie recenzji filmu B z oceną 11    | ❌ 422, błąd walidacji (ocena spoza zakresu)     | T12      | ✅  |
| 4    | Dodanie recenzji filmu B z oceną 7     | ✅ 200 OK                                        | T11      | ✅  |
| 5    | Ponowna próba dodania recenzji filmu B | ❌ 400, `"You have already reviewed this movie"` | T13      | ✅  |

---

## Scenariusz 3: Usuwanie własnej i cudzej recenzji

| Krok | Opis działania                                     | Oczekiwany wynik                               | ID testu | Wynik |
| ---- | -------------------------------------------------- | ---------------------------------------------- | -------- | ----- |
| 1    | Logowanie użytkownika A                            | ✅ 200 OK                                       | T3       | ✅  |
| 2    | Użytkownik A dodaje recenzję filmu C               | ✅ 200 OK                                       | T11      | ✅  |
| 3    | Logowanie użytkownika B                            | ✅ 200 OK                                       | T3       | ✅  |
| 4    | Użytkownik B dodaje recenzję filmu C               | ✅ 200 OK                                       | T11      | ✅  |
| 5    | Użytkownik B próbuje usunąć recenzję użytkownika A | ❌ 403, `"You can only delete your own review"` | T16      | ✅  |
| 6    | Użytkownik B usuwa swoją recenzję                  | ✅ 200 OK, `"Review deleted"`                   | T14      | ✅  |

---

## Scenariusz 4: Operacje administracyjne

| Krok | Opis działania                              | Oczekiwany wynik            | ID testu | Wynik |
| ---- | ------------------------------------------- | --------------------------- | -------- | ----- |
| 1    | Logowanie jako administrator                | ✅ 200 OK                    | T3       | ✅  |
| 2    | Dodanie filmu z poprawną kategorią          | ✅ 200 OK                    | T5       | ✅  |
| 3    | Próba dodania filmu z niepoprawną kategorią | ❌ 422, `"Invalid category"` | T7       | ✅  |
| 4    | Usunięcie filmu z recenzjami                | ✅ 200 OK                    | T8       | ✅  |

---
