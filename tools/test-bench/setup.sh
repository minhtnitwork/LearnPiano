#!/bin/bash
# Dựng lại bộ thử ở /tmp/sim. Cần: ffmpeg, python3 + numpy, node + playwright (npm i -g playwright && npx playwright install chromium).
# Cách dùng: giải nén test-kit.zip, rồi chạy: bash test-bench/setup.sh   (đứng ở thư mục chứa test-bench/ và data/)
set -e
K=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p /tmp/sim/data && cp -r "$K/data/"* /tmp/sim/data/ && cp "$K/test-bench/"* /tmp/sim/
cd /tmp/sim
for f in rec2 rec3 rec4 fast2 fast3; do ffmpeg -y -loglevel error -i data/$f.m4a -ac 1 -ar 48000 $f.wav; done
ffmpeg -y -loglevel error -i data/train42.m4a -ac 1 -ar 44100 train42.wav
cp data/mary.wav data/leg2.wav .
python3 mk_train42_mix.py && python3 mk_stac.py
python3 mkmix.py fast2.wav data/nhan-phim_2.json F2 && python3 mkmix.py fast3.wav data/nhan-phim_3.json F3 && python3 mkmix.py train42.wav data/nhan-phim_1.json H1
echo "Xong. App phải nằm ở /home/claude/learn-piano (git clone https://github.com/minhtnitwork/LearnPiano /home/claude/learn-piano)."
