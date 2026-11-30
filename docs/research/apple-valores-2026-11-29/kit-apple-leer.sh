#!/bin/zsh
# leer.sh <liga> <página> <salida> capa1 capa2 …
URL=$1; PAG=$2; OUT=$3; shift 3
A=(clic:120,78 espera:1500 "pag:$PAG" espera:9000 clic:1732,22 espera:2000)
for c in "$@"; do A+=("buscar:$c" "capa:$c#0" "insp:$c"); done
node ver.mjs "$URL" $OUT 15000 "${A[@]}" 2>&1 | grep -v "^página\|^foto" | sed -E 's/Frame Template Custom \(Resized\) //; s/Position and size Position [0-9,.-]+X [0-9,.-]+Y Rotate [0-9.]+°/·/; s/Appearance Opacity 100% //' | cut -c1-1500
