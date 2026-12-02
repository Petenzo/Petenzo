# Jak robić kolejne filmy na Macu (Terminal + Claude Code)

## Raz na początku (instalacja)
Otwórz Terminal (Cmd + Spacja, wpisz „Terminal”) i wklejaj po kolei:

```bash
# 1. Homebrew (jeśli nie masz) – instrukcja na brew.sh
brew install node ffmpeg git python
npm install -g @anthropic-ai/claude-code

# 2. Silnik filmów
cd ~
git clone https://github.com/tiktoksuccessfactory-gif/tsf-shorts.git
cd tsf-shorts && npm install

# 3. Twoje repo (skrypt głosu, skille, gotowe odcinki)
cd ~
git clone -b claude/nifty-cerf-8nq5sw https://github.com/petenzo/petenzo.git
cp -r petenzo/skills/cartoon-3d-short ~/.claude/skills/      # formuła scenariusza (opcjonalnie)

# 4. Głos AI (tymczasowy lektor)
pip3 install kokoro-onnx soundfile
mkdir -p ~/kokoro && cd ~/kokoro
curl -L -o kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -L -o voices.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

## Każdy nowy film
1. Wrzuć film-wzór do folderu `~/tsf-shorts` (np. `wzor.mp4`).
2. Terminal:
   ```bash
   cd ~/tsf-shorts
   claude
   ```
   W Claude wpisz `/model sonnet` (taniej).
3. Napisz jedną wiadomość, np.:
   > Obejrzyj wzor.mp4. Napisz podobny, ale własny scenariusz (~60 s, angielski) na temat X.
   > Pokaż mi go, zanim zrobisz odcinek.
4. Zatwierdź scenariusz („ok, rób”). Potem:
   > Zrób odcinek `nazwa`. Głos AI: `SPEED=1.08 python3 ~/petenzo/skills/tsf-voice/make_voice.py episodes/nazwa ~/kokoro am_michael`.
   > Bez muzyki. Pokaż podgląd kadrów (stills), NIE renderuj.
5. Obejrzyj podgląd (`out/nazwa/stills/sheet.jpg`). Wszystkie poprawki wypisz w JEDNEJ wiadomości.
6. Render zrób sam w drugim oknie Terminala (Cmd + T):
   ```bash
   cd ~/tsf-shorts
   node scripts/make.mjs nazwa --workers 6
   open out/nazwa
   ```
   Jeśli nie znajdzie Chrome'a, dodaj na początku:
   `TSF_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" `
7. Przed następnym filmem wpisz w Claude `/clear`.

## Oszczędzanie kredytów
- Render nic nie kosztuje – kosztuje tylko rozmowa z Claude.
- Jedna dokładna wiadomość zamiast wielu małych.
- Poprawki na podglądzie (stills), nie na pełnym filmie.
- Jak masz tekst lektora z wzoru – wklej go, Claude nie musi wtedy analizować filmu.
- Nowy film = `/clear`.
