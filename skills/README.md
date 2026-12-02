# Skille do filmów

- `cartoon-3d-short/` — skill z https://github.com/mromidev/claude-animated-shorts (MIT), bez folderów
  `references/frames` i `references/sheets` (klatki cudzych filmów, tylko do prywatnego podglądu stylu).
  Najbardziej przydatne: `references/STYLE_BIBLE.md` i formuła scenariusza w `SKILL.md`.
  Instalacja na Macu: `cp -r skills/cartoon-3d-short ~/.claude/skills/`
- `tsf-voice/make_voice.py` — tymczasowy głos AI (Kokoro) + words.json dla tsf-shorts.
  `pip install kokoro-onnx soundfile`, pobierz `kokoro-v1.0.onnx` (zapisz jako kokoro.onnx) i `voices-v1.0.bin`
  (jako voices.bin) z https://github.com/thewh1teagle/kokoro-onnx/releases, potem:
  `SPEED=1.08 python skills/tsf-voice/make_voice.py <tsf-shorts>/episodes/<odcinek> <folder_z_modelem> am_michael`
