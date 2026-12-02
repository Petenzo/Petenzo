"""Temporary narrator voice for a TSF episode (Kokoro TTS), plus estimated word timings.
usage: python make_voice.py <episode_dir> <model_dir> [voice]
Writes voice.mp3, words.json, transcript.txt into the episode folder."""
import json, os, re, subprocess, sys
import numpy as np
from kokoro_onnx import Kokoro

ep, mdir = sys.argv[1], sys.argv[2]
VOICE = sys.argv[3] if len(sys.argv) > 3 else 'am_michael'
SPEED = float(os.environ.get('SPEED', '1.0'))
SAY = {'1325,': 'thirteen twenty-five,'}  # how a written word should be spoken

text = open(os.path.join(ep, 'SCRIPT.txt'), encoding='utf-8').read().strip()
paras = [p.strip() for p in text.split('\n') if p.strip()]
k = Kokoro(os.path.join(mdir, 'kokoro.onnx'), os.path.join(mdir, 'voices.bin'))

SR = 24000
out, words, t = [], [], 0.25
out.append(np.zeros(int(SR * 0.25), np.float32))
for pi, p in enumerate(paras):
    sents = re.findall(r'[^.?!]+[.?!]+', p) or [p]
    for si, s in enumerate(sents):
        s = s.strip()
        toks = s.split()
        spoken = ' '.join(SAY.get(w, w) for w in toks)
        a, sr = k.create(spoken, voice=VOICE, speed=SPEED, lang='en-us')
        a = a.astype(np.float32)
        env = np.abs(a) > 0.01
        i0 = int(np.argmax(env)); i1 = len(a) - int(np.argmax(env[::-1]))
        a = a[max(0, i0 - 240): min(len(a), i1 + 240)]
        dur = len(a) / SR
        wts = [len(re.sub(r'[^\w]', '', SAY.get(w, w))) + 2.5 for w in toks]
        tot = sum(wts); acc = 0.0
        for w, wt in zip(toks, wts):
            s0 = t + 0.01 + (dur - 0.02) * acc / tot; acc += wt
            e0 = t + 0.01 + (dur - 0.02) * acc / tot
            words.append({'w': w, 's': round(s0, 3), 'e': round(e0 - 0.03, 3)})
        out.append(a); t += dur
        gap = 0.55 if si == len(sents) - 1 else 0.32
        if s.endswith('?'): gap = 0.5
        out.append(np.zeros(int(SR * gap), np.float32)); t += gap
audio = np.concatenate(out)
audio = audio / max(1e-6, np.abs(audio).max()) * 0.9
pcm = (audio * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', os.path.join(ep, 'voice.mp3')], input=pcm, check=True)
json.dump(words, open(os.path.join(ep, 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
with open(os.path.join(ep, 'transcript.txt'), 'w', encoding='utf-8') as f:
    f.write(f'# {len(words)} words, voice length {len(audio)/SR:.2f} s (TEMPORARY AI voice, estimated timings: record your own voice.mp3 and run python scripts/words.py)\n')
    for i, w in enumerate(words): f.write(f"{i:4d}  {w['s']:7.2f} - {w['e']:7.2f}  {w['w']}\n")
print(f'{len(words)} words, {len(audio)/SR:.1f} s')
