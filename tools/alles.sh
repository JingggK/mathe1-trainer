#!/bin/zsh
# Prüft alle Inhalte mit echtem MATLAB (ca. 40 s): tools/alles.sh <Arbeitsordner>
set -e; D=$1; node tools/pruefe.mjs $D
for i in 0 1 2 3; do (cd $D && /Applications/MATLAB_R2026b.app/bin/matlab -batch lauf$i > log$i.txt 2>&1) & done; wait
node tools/ausgaben.mjs $D
