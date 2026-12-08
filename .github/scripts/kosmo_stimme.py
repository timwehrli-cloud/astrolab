# Erzeugt Kosmos Sprachaufnahmen aus js/kosmo-text.js mit Piper (freie Sprachsynthese, MIT)
# und der Stimme «Thorsten» (Thorsten-Voice, CC0). Ergebnis: voice/<key>-<hash>.mp3 + voice/index.json
import hashlib, json, os, re, subprocess, sys, urllib.request, wave

SRC = "js/kosmo-text.js"; OUT = "voice"; MODEL = "de_DE-thorsten-high"
BASE = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/"
LENGTH = 1.12   # etwas langsamer sprechen, für Kinder

def obj(path, name):
    s = open(path, encoding="utf-8").read()
    return json.loads(s[s.index("{", s.index(name)):s.rindex("}") + 1])
lines = obj(SRC, "AL_KOSMO")
# Erklärungen der schwierigen Wörter (Glossar) bekommen auch Aufnahmen
for k, g in obj("js/glossar.js", "AL_GLOSSAR").items():
    lines["g_" + k] = g["t"]
# Englische Wörter so schreiben, wie man sie ausspricht (nur für die Aufnahme)
SAY = {"computer": "kompjuter", "scanner": "skänner", "scannen": "skännen", "scanne": "skänne", "kuiper": "käuper", "quiz": "kwis",
       "laptop": "läptop", "rover": "rower", "voyager": "woijädscher", "perseverance": "pörsewierens", "new horizons": "nju horeisens"}
def spoken(t):
    for a, b in SAY.items():
        t = re.sub(a, lambda m: b.capitalize() if m.group(0)[0].isupper() else b, t, flags=re.I)
    return t
SPEAK_V = 2   # erhöhen, wenn alle Aufnahmen neu gemacht werden sollen
os.makedirs(OUT, exist_ok=True)
idx_path = os.path.join(OUT, "index.json")
old = json.load(open(idx_path)) if os.path.exists(idx_path) else {}

todo = {k: t for k, t in lines.items() if not (k in old and old[k]["text"] == t and old[k].get("v") == SPEAK_V and os.path.exists(os.path.join(OUT, old[k]["file"])))}
print("neu zu sprechen:", list(todo))
if todo:
    for ext in (".onnx", ".onnx.json"):
        if not os.path.exists(MODEL + ext):
            urllib.request.urlretrieve(BASE + MODEL + ext, MODEL + ext)
    from piper import PiperVoice
    voice = PiperVoice.load(MODEL + ".onnx")
    def synth(text, path):
        with wave.open(path, "wb") as wf:
            try:
                from piper import SynthesisConfig
                voice.synthesize_wav(text, wf, syn_config=SynthesisConfig(length_scale=LENGTH))
            except ImportError:
                voice.synthesize(text, wf, length_scale=LENGTH)
    for k, t in todo.items():
        clean = spoken(re.sub(r"[«»]", "", t))
        h = hashlib.sha1((t + str(SPEAK_V)).encode()).hexdigest()[:6]
        f = f"{k}-{h}.mp3"
        synth(clean, "/tmp/k.wav")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/k.wav", "-af", "afade=t=in:d=0.02,apad=pad_dur=0.15",
                        "-ac", "1", "-ar", "24000", "-b:a", "56k", os.path.join(OUT, f)], check=True)
        if k in old and old[k]["file"] != f:
            try: os.remove(os.path.join(OUT, old[k]["file"]))
            except FileNotFoundError: pass
        old[k] = {"file": f, "text": t, "v": SPEAK_V}
        print("OK", k, f)
for k in list(old):
    if k not in lines:
        try: os.remove(os.path.join(OUT, old[k]["file"]))
        except FileNotFoundError: pass
        del old[k]
json.dump(old, open(idx_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
