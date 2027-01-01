# fijas.sh puerto prefijo consulta t1 t2 …   (cuadros sueltos del recorrido, al doble)
PT=$1; P=$2; C=$3; shift 3; a=()
for t in "$@"; do a+=("$P-$t.png|180|listo.then(()=>{cuadro($t);return null})"); done
cd /private/tmp/claude-501/s/270079273065/scratchpad/lab && ESPERA=1500 node cdp.mjs $PT 393 852 2 "http://127.0.0.1:8141/historia.html?sindedo&$C" "${a[@]}"
