"""Gera WAVs locais de textos fixos, fora da pasta pública do Next."""
import ctypes as c
import hashlib
import json
from pathlib import Path
import sys
import wave

output = Path(".pilot-local/voice-v1")
output.mkdir(parents=True, exist_ok=True)
engine = c.CDLL("libespeak-ng.so.1")
rate = engine.espeak_Initialize(2, 0, None, 0)  # AUDIO_OUTPUT_SYNCHRONOUS
if rate < 1 or engine.espeak_SetVoiceByName(b"pt-br") != 0:
    raise RuntimeError("Voz pt-BR indisponível")
engine.espeak_SetParameter(1, 145, 0)
samples = bytearray()


@c.CFUNCTYPE(c.c_int, c.c_void_p, c.c_int, c.c_void_p)
def collect(pointer, count, events):
    if pointer and count > 0:
        samples.extend(c.string_at(pointer, count * 2))
    return 0


engine.espeak_SetSynthCallback(collect)
for line in sys.stdin:
    text = json.loads(line).encode("utf-8")
    path = output / (hashlib.sha256(text).hexdigest() + ".wav")
    if path.exists():
        continue
    samples.clear()
    if engine.espeak_Synth(text, len(text)+1, 0, 1, 0, 1, None, None) or not samples:
        raise RuntimeError("Falha na síntese")
    with wave.open(str(path.with_suffix(".tmp")), "wb") as audio:
        audio.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        audio.writeframes(samples)
    path.with_suffix(".tmp").replace(path)
engine.espeak_Terminate()
