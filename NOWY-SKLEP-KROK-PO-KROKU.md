# Nowy sklep – krok po kroku

## 1. Konto i domena
1. Załóż nowy sklep w Shopify (nowe konto/sklep) i wybierz plan.
2. Kup domenę w home.pl (np. nazwa.pl).
3. Shopify → **Ustawienia → Domeny → Połącz istniejącą domenę** → wpisz domenę.
4. home.pl → **Domeny → domena → Strefa DNS**:
   - **A**, nazwa pusta (@) → `23.227.38.65`
   - **CNAME**, nazwa `www` → `shops.myshopify.com`
5. Shopify → **Zweryfikuj** → ustaw domenę jako **główną**.

## 2. Poczta kontakt@domena (ImprovMX)
1. improvmx.com → dodaj domenę + swój Gmail, alias `*` lub `kontakt` → Gmail.
2. home.pl → Strefa DNS (stare MX usuń, A i CNAME zostaw):
   - **MX** 10 → `mx1.improvmx.com.`
   - **MX** 20 → `mx2.improvmx.com.`
   - **TXT** → `v=spf1 include:spf.improvmx.com ~all`
3. ImprovMX → **Check again**, aż będzie zielono. Test: wyślij maila na kontakt@.
4. Shopify → **Ustawienia → Szczegóły sklepu** → e-mail sklepu = kontakt@domena.

## 3. Dane sklepu
1. **Ustawienia → Szczegóły sklepu**: nazwa sklepu, kraj Polska, waluta PLN, strefa czasowa.
2. **Ustawienia → Języki**: polski jako główny.
3. Wyłącz hasło na sklepie (Sklep online → Preferencje), gdy wszystko gotowe.

## 4. Produkt i dostawca
1. Zainstaluj aplikację dostawcy (np. Kungfubuy) i zaimportuj produkt.
2. Uzupełnij warianty, zdjęcia, cenę i cenę przed obniżką.
3. Ustaw krótki adres produktu (Uchwyt URL), np. `/products/nazwa`.
4. Sprawdź, czy produkt jest **Aktywny** i dostępny w kanale Sklep online.

## 5. Płatności
1. **Ustawienia → Płatności → Shopify Payments**: włącz BLIK, karty, Apple Pay, Google Pay.
2. Dodaj PayPal.
3. Shop Pay – wyłącz, jeśli nie chcesz pola z telefonem w kasie.

## 6. Dostawa
1. **Ustawienia → Wysyłka i dostawa → Profil ogólny → Polska**:
   - Paczkomaty InPost – 0 zł
   - Kurier pod adres – 0 zł
2. Wyłącz niepotrzebne (Orlen, DPD, Ekspresowa, International).
3. Zainstaluj aplikację InPost (wybór paczkomatu).
4. **Ustawienia → Realizacja zakupu**: telefon do wysyłki = **Wymagany**.

## 7. Rabaty za zestawy
1. **Rabaty → Utwórz → Automatyczny**:
   - Kup 2 → kwota rabatu (np. −49,99 zł), min. 2 sztuki
   - Kup 3 → kwota rabatu (np. −119,98 zł), min. 3 sztuki

## 8. Strona (motyw)
1. Daj mi zdjęcia produktu, ceny i opis – robię stronę na naszym szablonie (kolory pod produkt).
2. Wgrywam motyw do Shopify, Ty klikasz tylko **Opublikuj**.
3. **Nigdy nie klikaj „Dostosuj” ani „Zaktualizuj”** przy motywie.
4. Sprawdzasz w Chrome / oknie prywatnym: wybór wariantów, koszyk, dostawa, kasa.

## 9. Polityki
1. **Ustawienia → Zasady**: regulamin, prywatność, wysyłka, zwroty, kontakt (wklejasz gotowe teksty ode mnie).
2. Te same podstrony są w motywie.

## 10. Kasa (wygląd)
1. **Ustawienia → Realizacja zakupu → Dostosuj**: logo, kolory strony, Zapisz.

## 11. Google Search Console
1. search.google.com/search-console → **Dodaj usługę → Prefiks URL** → `https://domena`.
2. Metoda **Tag HTML** → wklejasz mi kod → wstawiam do motywu → Opublikuj → **Weryfikuj**.
3. **Mapy witryn** → `sitemap.xml` → Prześlij.
4. Wklej link produktu u góry → **Poproś o zindeksowanie**.

## 12. Social media
1. Shopify → kanał **Facebook i Instagram** (katalog) i **Shop**.
2. Strona na Facebooku + Instagram firmowy: logo, zdjęcie w tle, bio z linkiem do sklepu.
3. ManyChat: połącz Instagram (przez stronę FB), automatyczne odpowiedzi.

## 13. Test końcowy
1. Zrób testowe zamówienie (paczkomat i kurier) – dostawa 0 zł, rabaty się liczą.
2. Sprawdź maila z potwierdzeniem i czy kontakt@ dochodzi na Gmaila.
3. Dopiero potem reklamy.

---

# az.pl – rekordy DNS pole po polu (sprawdzone na screenach, nostalio.pl)

Gdzie: cp.az.pl → **Domeny** → kliknij domenę → **Zarządzaj strefą DNS** → **Dodaj rekord** → okno „Dodaj nowy rekord”.
TTL zawsze zostaw puste (domyślnie 3600). Po każdym rekordzie klikasz **OK**.

## Rekord 1 – A (sklep pod domeną)
- Typ rekordu: **A**
- Adres IPv4: **23.227.38.65**
- Host (Opcjonalne): **puste** (obok jest dopisane .domena.pl)
- TTL: puste
- **OK**

## Rekord 2 – CNAME (www)
- Typ rekordu: **CNAME**
- Nazwa kanoniczna: **shops.myshopify.com.** (z kropką na końcu)
- Host (wymagane): **www**
- TTL: puste
- **OK**

## Rekord 3 – MX (poczta, pierwszy)
- Typ rekordu: **MX**
- Host serwera poczty: **mx1.improvmx.com.** (z kropką)
- Priorytet: **10**
- Host (Opcjonalne): puste
- TTL: puste
- **OK**

## Rekord 4 – MX (poczta, drugi)
- Typ rekordu: **MX**
- Host serwera poczty: **mx2.improvmx.com.** (z kropką)
- Priorytet: **20**
- Host (Opcjonalne): puste
- TTL: puste
- **OK**

## Rekord 5 – TXT (żeby maile nie leciały do spamu)
- Typ rekordu: **TXT**
- Treść: **v=spf1 include:spf.improvmx.com ~all**
- Host: puste
- TTL: puste
- **OK**

## Tak ma wyglądać lista w az.pl po 5 rekordach (sprawdzone, nostalio.pl)
| Typ | Host | Dane |
|---|---|---|
| TXT | domena.pl. | v=spf1 include:spf.improvmx.com ~all |
| MX | domena.pl. | 20 mx2.improvmx.com. |
| MX | domena.pl. | 10 mx1.improvmx.com. |
| CNAME | www.domena.pl. | shops.myshopify.com. |
| A | domena.pl. | 23.227.38.65 |

Potem: Shopify → Domeny → Zweryfikuj → ustaw jako główną; ImprovMX → Check again; Google Search Console (rekord TXT google-site-verification, Host puste).

## Rekord 6 – TXT shopify_verification (Shopify może o niego poprosić przy weryfikacji domeny)
Shopify → Domeny → domena pokazuje tabelkę: TXT | shopify_verification | kod.
- Typ rekordu: **TXT**
- Treść: **kod z Shopify** (skopiuj w całości z kolumny Wartość)
- Host: **shopify_verification**
- TTL: puste
- **OK**
Potem w Shopify poczekaj / kliknij Zweryfikuj ponownie.

## Wynik (nostalio.pl, 30.11.2026)
Po 5 rekordach + TXT shopify_verification (Host: shopify_verification, Treść: aktualny kod z Shopify) domena przeszła: Połączona, aktywna globalnie, certyfikat TLS, typ: Domena podstawowa.
Uwaga: świeża domena może potrzebować kilku godzin. Kod shopify_verification może się zmienić – wpisuj zawsze ten, który Shopify pokazuje w tej chwili.

## Rekord Google Search Console (az.pl)
Search Console → Dodaj usługę → lewe okienko „Domena” → domena.pl → skopiuj google-site-verification=...
az.pl → Dodaj nowy rekord:
- Typ rekordu: **TXT**
- Wartość tekstowa: **google-site-verification=…** (cały kod z Google)
- Host (Opcjonalne): puste
- TTL: puste
- **OK**
Potem Google → Weryfikuj. Jeśli „Ownership verification failed” i widzi tylko v=spf1 – to normalne, rekord jeszcze się nie rozszedł. Kliknij Weryfikuj ponownie za 30–60 min (do kilku godzin).
Wynik nostalio.pl: „Ownership verified” po kilku minutach czekania. Rekordu TXT google-site-verification NIGDY nie usuwaj.
