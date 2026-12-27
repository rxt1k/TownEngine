"""Batch neural narration using locally installed Kokoro ONNX. No network during rendering."""
import json, sys, pathlib
from kokoro_onnx import Kokoro
import soundfile as sf
root=pathlib.Path(__file__).resolve().parent.parent
jobs=json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
model=Kokoro(str(root/"voice-models/kokoro-v1.0.onnx"),str(root/"voice-models/voices-v1.0.bin"))
for job in jobs:
    audio, sr=model.create(job["text"],voice=job["voice"],speed=job["speed"],lang=job["lang"])
    sf.write(job["output"],audio,sr)
