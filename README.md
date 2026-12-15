# CBTEST · test wiedzy CBT

Statyczny test jednokrotnego wyboru (4 odpowiedzi, 1 poprawna) do powtórki materiału z kursu terapii poznawczo-behawioralnej. Nie wymaga serwera ani instalacji: to zwykłe pliki HTML, CSS i JS.

## Co potrafi

- 18 przedmiotów, łącznie 971 pytań (Afekt 80, Diagn 55, Dzieci 60, Grupa 26, Konc 40, Lek 54, OCD 60, PTSD 80, Psychopat 45, Relaks 60, Schizo 54, Seks 60, Somat 60, Superw 26, TBeh 44, TPozn 50, Wstep 57, ZabOdz 60). Można wybrać jeden przedmiot, kilka albo wszystkie; pytania z zaznaczonych przedmiotów są mieszane.
- Seria 10, 25 lub 50 pytań albo „Wszystkie” (cała pula zaznaczonych przedmiotów; liczba pytań widoczna na przycisku). Serię można przerwać przyciskiem „Zakończ serię”.
- Po każdej odpowiedzi: dobrze/źle, krótkie wyjaśnienie i źródło (nazwa pliku z materiałów).
- Podsumowanie serii: wynik łączny, wynik dla każdego przedmiotu i lista pytań do powtórki.
- Dobór pytań do serii: najpierw pytania z ostatnią błędną odpowiedzią, potem jeszcze niewidziane, a opanowane dopiero, gdy tamtych zabraknie (wśród nich częściej te z gorszą historią). Wybrany zestaw jest potem tasowany.
- Tryb „Tylko moje błędy”: pytania, na które ostatnia odpowiedź była błędna.
- Postęp zapisuje się w przeglądarce (localStorage), na danym urządzeniu i w danej przeglądarce. W sekcji „Mój postęp” można go:
  - **wyeksportować** do pliku JSON (`cbtest-postep-RRRR-MM-DD.json`), np. jako kopię zapasową albo żeby przenieść go na inne urządzenie,
  - **zaimportować** z takiego pliku (zastępuje bieżącą historię, po potwierdzeniu),
  - **wyczyścić** (po potwierdzeniu; operacji nie da się cofnąć, chyba że masz wcześniejszy eksport).
- Ikona w nagłówku działa jak miernik: wskazówka pokazuje odsetek dobrych odpowiedzi w bieżącej serii, a segmenty skali zapalają się wraz z postępem serii.
- Tryb jasny i ciemny (automatycznie według systemu, z przełącznikiem w nagłówku). Animacje wyłączają się, gdy system ma ustawione ograniczenie ruchu.
- Skróty klawiszowe: 1–4 lub A–D wybierają odpowiedź, Enter przechodzi dalej.

## Uruchomienie lokalne

Otwórz `index.html` w przeglądarce (dwuklik). Wszystko działa także bez internetu.

## Publikacja na GitHub Pages

1. Utwórz repozytorium na GitHubie (może być prywatne tylko na płatnym planie; na darmowym Pages działa dla repozytoriów publicznych).
2. Wgraj **zawartość** tego folderu (`index.html`, `style.css`, `app.js`, `favicon.svg`, `README.md`, foldery `dane/` i `fonts/`) do głównego katalogu repozytorium. Na stronie GitHuba wystarczy „Add file → Upload files” i przeciągnięcie plików razem z folderami `dane` i `fonts`.
3. W repozytorium: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, gałąź `main`, folder `/ (root)`, Save.
4. Po minucie-dwóch test będzie dostępny pod adresem `https://<nazwa-użytkownika>.github.io/<nazwa-repozytorium>/`.

Uwaga: repozytorium publiczne oznacza, że pytania (i nazwy plików źródłowych) będą widoczne dla każdego. Same materiały kursowe nie są częścią tego folderu.

## Struktura plików

```
index.html     strona i kolejność ładowania skryptów
style.css      wygląd (kolory w zmiennych na górze pliku)
app.js         logika testu (w tym miernik w logo)
favicon.svg    ikona karty przeglądarki
dane/          po jednym pliku z pytaniami na przedmiot
  Afekt.js  Diagn.js  Dzieci.js Grupa.js  Konc.js  Lek.js
  OCD.js    PTSD.js  Psychopat.js Relaks.js Schizo.js Seks.js
  Somat.js  Superw.js TBeh.js  TPozn.js  Wstep.js ZabOdz.js
fonts/         Zmianologica Sans (woff2, okrojone do znaków łacińskich i polskich)
```

Czcionka Zmianologica Sans jest na licencji SIL Open Font License 1.1, więc można ją publikować razem z testem. Jeśli czcionka jest zainstalowana w systemie, przeglądarka użyje lokalnej kopii.

## Jak edytować pytania

Każdy plik w `dane/` wygląda tak:

```js
CBT.dodaj("OCD", [
{id:"OCD-001", q:"Treść pytania?", a:["POPRAWNA","błędna 1","błędna 2","błędna 3"], e:"Wyjaśnienie 1–2 zdania.", src:"OCD_prezentacja.pdf"},
...
]);
```

- `a[0]` to **zawsze** odpowiedź poprawna. Kolejność odpowiedzi jest losowana w teście, więc nie trzeba jej mieszać ręcznie.
- `id` musi być unikalne i **nie powinno się go zmieniać**, bo do niego przypisana jest historia odpowiedzi w przeglądarce. Nowe pytanie dostaje nowy numer (np. `OCD-045`).
- `src` to nazwa pliku z materiałów albo pełny link `https://…` (wtedy w teście pokaże się klikalny odnośnik).
- Każde pytanie ma dokładnie 4 różne odpowiedzi. Pytanie z błędnym formatem jest pomijane (ostrzeżenie w konsoli przeglądarki).
- Tekst w cudzysłowie `"…"`: jeśli w treści potrzebny jest znak `"`, użyj polskich cudzysłowów „…” albo poprzedź go ukośnikiem: `\"`.

### Nowy przedmiot

1. Utwórz plik `dane/Nazwa.js` w powyższym formacie, z `CBT.dodaj("Nazwa", [...])`.
2. Dopisz w `index.html` linię `<script src="dane/Nazwa.js?v=N"></script>` przed `CBT.start()`. Przy każdej publikacji podbij `?v=N` we wszystkich linkach do skryptów i CSS, żeby telefony nie trzymały starej wersji z pamięci podręcznej.
3. Opcjonalnie dodaj pełną nazwę i skrót na kafelku w obiekcie `PRZEDMIOTY` na górze `app.js` (inaczej wyświetli się kod przedmiotu).

## Źródła pytań

Wszystkie pytania powstały wyłącznie na podstawie materiałów z kursu; źródłem jest nazwa pliku. Liczba pytań w przedmiocie zależy od objętości materiału: Superw, Konc i Grupa mają go najmniej, więc mają mniej pytań.
