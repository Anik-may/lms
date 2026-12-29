"""Narration with Kokoro (open source, runs locally). One clip per line, placed on the film's clock."""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
R=Path(__file__).parents[1]; M=Path.home()/".cache/kokoro-onnx"; VOICE=sys.argv[1] if len(sys.argv)>1 else "af_heart"
# start, latest end, line
LINES=[(0.35,4.4,"Teaching online takes too many tools."),
 (5.3,7.6,"Meet Learn. One place for all of it."),
 (7.95,11.2,"Search, and find the right course."),
 (11.6,14.8,"Know exactly what you get, before you pay."),
 (15.2,19.8,"Learn by doing, with quizzes, projects, and progress that saves as you go."),
 (20.15,22.4,"Then, finish that last lesson."),
 (22.8,24.95,"And earn a certificate you can share."),
 (25.2,27.3,"And if you're the teacher?"),
 (27.75,32.3,"Build your course on one page. Type a title, add the lesson, upload the video."),
 (32.65,34.9,"Answer every student in one place."),
 (35.15,37.3,"And see what's working."),
 (38.2,42.2,"Learning today. Leading tomorrow. Start your first course.")]
k=Kokoro(str(M/"kokoro.onnx"),str(M/"voices.bin")); out=None; rep=[]
for a,b,t in LINES:
    for sp in (1.0,1.06,1.12,1.18,1.24,1.3):
        x,sr=k.create(t,voice=VOICE,speed=sp,lang="en-us")
        i=np.where(np.abs(x)>.01)[0]; x=x[max(0,i[0]-int(.02*sr)):i[-1]+int(.12*sr)]
        if len(x)/sr<=b-a: break
    if out is None: out=np.zeros(int(42.5*sr),np.float32)
    n=int(.02*sr); x[-n:]*=np.linspace(1,0,n); i=int(a*sr); out[i:i+len(x)]+=x[:len(out)-i]
    rep.append((a,round(a+len(x)/sr,2),b,sp,t))
for r in rep: print(*r, "" if r[1]<=r[2] else "  <-- TOO LONG")
sf.write(R/f"out/voice_{VOICE}.wav",out,sr)
