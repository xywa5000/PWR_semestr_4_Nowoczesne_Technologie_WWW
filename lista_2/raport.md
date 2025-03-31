# Nowoczesne Technologie WWW

## Lista 2

### Instalacja narzędzi

Do wykonania listy zainstalowoano preprocesor scsss an systemie linux ubuntu:

```bash
$ sudo apt update
$ sudo apt install sass
$ sass --version
```

### Zadanie 1.

Wykorzystano wymagane narzedzia scss:
- zmienne
- funkcje
- domieszki
- rozszerzenia
- zagnieżdżenia selektorów

### Zadanie 2.

Tworzenie pliku *.css z pliku *.scss:

```bash
# plik skompresowany
$ sass style.scss style.css --style=compressed
$ ls
style.scss style.css.map style.css
$ ls -lh style.css
-rwxrwxrwx 1 dobrucki dobrucki 5.3K Mar 31 14:22 style.css

# plik deweloperski
$ sass style.scss style.css --style=expanded
$ ls
style.scss style.css.map style.css
$ ls -lh style.css
-rwxrwxrwx 1 dobrucki dobrucki 7.6K Mar 31 14:23 style.css
```

Jak widać plik skompresowany jest widocznie mniejszy (o 30%), co może mieć widoczny wpływ w przypadku większych projektów.
