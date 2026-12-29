#!/bin/sh
# Lay the narration (capture/voice.py) over the soundtrack, music dipping under the voice, and write the one final video.
# Picture: out/picture.mp4 if freshly rendered (npm run render), otherwise the current final.
set -e; V=${1:-af_heart}; F=out/learn-product-video.mp4; P=out/picture.mp4; [ -f $P ] || P=$F
ffmpeg -v error -y -i public/soundtrack.wav -i out/voice_$V.wav -i $P -filter_complex "
[1:a]aresample=48000,highpass=f=75,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=90:makeup=1.5,loudnorm=I=-15:TP=-2:LRA=7,aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=42.5,asplit[v][k];
[0:a]volume=-7dB[m];[m][k]sidechaincompress=threshold=0.02:ratio=5:attack=25:release=350[d];
[d][v]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 2:v -map "[a]" -t 42.5 -c:v copy -c:a aac -b:a 256k -movflags +faststart out/tmp.mp4
mv out/tmp.mp4 $F; rm -f out/picture.mp4
