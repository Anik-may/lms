#!/bin/sh
# Contact sheets at 3 frames a second, for checking motion without a full render.
rm -rf out/seq; npx remotion render src/index.ts ProductVideo out/seq --sequence --image-format=jpeg --scale=0.25 --every-nth-frame=20 --concurrency=5 --log=error || exit 1
i=0; ls out/seq/*.jpeg | sort -V | while read f; do cp "$f" "out/seq/$(printf 's%04d.jpg' $i)"; i=$((i+1)); done
for s in 0 1 2; do ffmpeg -v error -y -framerate 3 -start_number $((s*43)) -i out/seq/s%04d.jpg -vf "drawtext=text='%{eif\:(n+$((s*43)))/3*100\:d}':x=6:y=6:fontsize=18:box=1:boxcolor=white,tile=5x9" -frames:v 1 -update 1 out/sheet$s.jpg; done
