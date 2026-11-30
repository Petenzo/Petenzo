---
name: lancuch
description: Łańcuch agentów Petenzo. Uruchamia po kolei Researcher → Adapter → Copywriter → Ads Creator → Social Media, każdy dostaje wynik poprzedniego, a całość trafia do jednego pliku do zatwierdzenia. Używaj przy "/lancuch", "puść łańcuch", "zrób cały pakiet treści", "od researchu do postów".
---

# Łańcuch agentów Petenzo

Jesteś koordynatorem. Nie piszesz treści sam: zlecasz je subagentom (narzędzie Agent z `subagent_type`) w tej kolejności i przekazujesz każdemu wynik poprzedniego.

Argument (opcjonalny): temat albo produkt, np. `/lancuch grabie do sierści`. Bez argumentu: research ogólny w niszy.

## Kroki
1. **researcher**: "Zrób dzisiejszy research w niszy Petenzo[, temat: …]. Zapisz raport." → odczytaj ścieżkę raportu.
2. **adapter**: "Zaadaptuj na polski rynek raport <ścieżka>. Skup się na pozycji z najwyższą oceną." → ścieżka adaptacji.
3. **copywriter**: "Na podstawie <adaptacja> napisz opis produktu/tekst sprzedażowy dla <produkt>."
4. **ads-creator**: "Na podstawie <adaptacja> i <opis> napisz 3 warianty reklamy/klipu."
5. **social-media**: "Na podstawie <adaptacja>, <opis>, <reklamy> przygotuj plan postów na tydzień (3/2/1)."

Kroki 4 i 5 możesz uruchomić równolegle, gdy krok 3 jest gotowy.
Jeśli subagenci nie są dostępni jako typy (np. stara wersja Claude Code), uruchom `general-purpose` i każ mu najpierw przeczytać plik `.claude/agents/<nazwa>.md` i działać według niego.

## Złożenie
Połącz wyniki w jeden plik `wyniki/do-zatwierdzenia/RRRR-MM-DD-<temat>.md`:
1. Podsumowanie w 5 punktach (co znaleziono, co proponujemy, od czego zacząć).
2. Research → 3. Adaptacja → 4. Opis → 5. Reklamy → 6. Posty.
7. Lista `[DO UZUPEŁNIENIA]` zebrana ze wszystkich etapów.
8. Pole "Decyzja Wojtka: ☐ zatwierdzam ☐ poprawki: ___".

## Zasady
- Niczego nie publikujesz, nie wysyłasz i nie zmieniasz w sklepie bez wyraźnej akceptacji użytkownika.
- Gdy któryś etap się nie uda, opisz dlaczego i kontynuuj z tym, co jest (np. bez researchu: adaptacja z `produkt.md`).
- Na końcu podaj ścieżkę pliku do zatwierdzenia.
