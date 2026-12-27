"""Run once; installs a local virtual environment and official Kokoro ONNX weights."""
import os, sys, subprocess, pathlib, urllib.request
root=pathlib.Path(__file__).resolve().parent
venv=root/".voice-venv"; models=root/"voice-models"
subprocess.check_call([sys.executable,"-m","venv",str(venv)])
python=venv/("Scripts/python.exe" if os.name=="nt" else "bin/python")
subprocess.check_call([str(python),"-m","pip","install","--upgrade","pip"])
subprocess.check_call([str(python),"-m","pip","install","kokoro-onnx","soundfile"])
models.mkdir(exist_ok=True)
base="https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/"
for name in ("kokoro-v1.0.onnx","voices-v1.0.bin"):
    dest=models/name
    if not dest.exists():
        print("Downloading",name,flush=True)
        temp=dest.with_suffix(dest.suffix+".part")
        req=urllib.request.Request(base+name,headers={"User-Agent":"TownEngine/2.0"})
        with urllib.request.urlopen(req,timeout=120) as src, open(temp,"wb") as f:
            while chunk:=src.read(1024*1024): f.write(chunk)
        temp.replace(dest)
print("Neural voice installed. Restart TownEngine Studio.")
