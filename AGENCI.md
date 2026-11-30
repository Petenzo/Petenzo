# Agenci Petenzo: co robią i jak ich używać

Pięciu agentów + łańcuch. Siedzą w repozytorium, więc działają wszędzie, gdzie otworzysz ten projekt w Claude Code (chmura, laptop).

| Agent | Plik | Co robi | Wynik ląduje w |
|---|---|---|---|
| **copywriter** | `.claude/agents/copywriter.md` | Opisy produktów i teksty sprzedażowe: PROBLEM → KORZYŚĆ → CTA, max 200 słów, bez zmyślonych parametrów | `wyniki/opisy/` |
| **ads-creator** | `.claude/agents/ads-creator.md` | Skrypty reklam/klipów TikTok, Reels, FB: HOOK (2 s) → BODY → CTA, min. 3 warianty o różnych kątach, z grupą docelową i rozpisaniem ujęć | `wyniki/reklamy/` |
| **social-media** | `.claude/agents/social-media.md` | Posty: edukacyjne, produktowe, zakulisowe, do 150 słów, plan tygodnia 3/2/1, max 5 hashtagów | `wyniki/social/` |
| **researcher** | `.claude/agents/researcher.md` | Codziennie 3–5 rzeczy z zagranicznego rynku (USA/UK/DE): co, dlaczego, jak użyć w Petenzo, ocena 1–10, źródło, MODA/TREND | `wyniki/research/` |
| **adapter** | `.claude/agents/adapter.md` | Przerabia zagraniczny materiał na polski: 3–5 lekcji, złotówki, polskie marki i realia, nigdy dosłownie | `wyniki/adaptacje/` |
| **łańcuch** `/lancuch` | `.claude/skills/lancuch/SKILL.md` | Researcher → Adapter → Copywriter → Ads → Social, wszystko w jednym pliku do zatwierdzenia | `wyniki/do-zatwierdzenia/` |

Wszyscy najpierw czytają `CLAUDE.md` (tożsamość marki, fakty o ofercie, głos, zakazy). Zmienisz coś o marce, to zmieniasz tylko tam.

## Jak wywołać
Normalnie piszesz w Claude Code, np.:
- `użyj agenta copywriter: opis rękawicy do sierści, cena 59 zł, silikon, pasuje na lewą i prawą rękę`
- `ads-creator: 3 warianty klipu dla grabi do sierści z dywanu`
- `researcher: dzisiejszy research`
- `adapter: zaadaptuj ostatni raport researchu`
- `social-media: plan postów na przyszły tydzień`
- `/lancuch grabie do sierści`: cały pakiet naraz

Lista agentów: `/agents`.

## Na laptopie (krok po kroku)
1. Sklonuj repo i przejdź na tę gałąź (albo po scaleniu na `main`):
   ```
   git clone https://github.com/petenzo/petenzo.git
   cd petenzo
   git checkout claude/practical-wozniak-d6b8wz
   ```
2. Potrzebujesz **Node.js** (dla Brave Search) i **uv** (dla Fetch):
   - Node: https://nodejs.org (wersja LTS)
   - uv: Windows `powershell -c "irm https://astral.sh/uv/install.ps1 | iex"`, Mac/Linux `curl -LsSf https://astral.sh/uv/install.sh | sh`
3. **Klucz Brave Search** (darmowe 2000 zapytań/mies.): https://brave.com/search/api/ → Get started → plan Free → skopiuj klucz.
   Ustaw go **w terminalu, nigdy w rozmowie z Claude**:
   - Windows (na stałe): `setx BRAVE_API_KEY "twoj_klucz"` i otwórz nowy terminal
   - Mac/Linux: dopisz `export BRAVE_API_KEY="twoj_klucz"` do `~/.zshrc` albo `~/.bashrc`, potem `source ~/.zshrc`
4. Uruchom `claude` w folderze projektu. Zapyta, czy włączyć serwery MCP z `.mcp.json` (`brave-search`, `fetch`): zaakceptuj.
5. Sprawdź: `/mcp` (oba serwery "connected") i `/agents` (5 agentów).

Bez klucza Brave Researcher i tak działa: przełącza się na wbudowane WebSearch/WebFetch.

## W chmurze (claude.ai/code)
Agenci i `/lancuch` działają od razu w każdej nowej sesji na tym repo. Brave/Fetch w chmurze nie są potrzebne, bo Researcher używa wbudowanej wyszukiwarki. Jeśli chcesz Brave także w chmurze, dodaj klucz jako sekret środowiska dla hosta `api.search.brave.com` w ustawieniach środowiska.

## Codzienny research automatycznie
W claude.ai/code możesz ustawić zaplanowane zadanie, np. codziennie o 7:40: "Uruchom agenta researcher, zapisz raport, zrób commit i push". Napisz do Claude: "ustaw codzienny research o 7:40".
