#!/bin/bash
# Comprueba el candado de la demo pública. Uso: bash test-login.sh
U=https://ride-huatulco-demo.vercel.app
J=$(mktemp); F=0
ok(){ [ "$2" = "$3" ] && echo "OK   $1 ($2)" || { echo "FALLA $1: esperaba $3, salió $2"; F=1; }; }
code(){ curl -s -m 20 -o /dev/null -w '%{http_code}' "$@"; }

ok "home sin clave"        "$(code "$U/")" 401
ok "rutas.js sin clave"    "$(code "$U/rutas.js")" 401
ok "index.html sin clave"  "$(code "$U/index.html")" 401
ok "clave mala"            "$(code -X POST -d clave=1234 "$U/")" 401
ok "cookie inventada"      "$(code -H 'cookie: demo_ok=1' "$U/")" 401
ok "clave buena"           "$(code -c "$J" -X POST -d clave=2026 "$U/")" 303
ok "home con cookie"       "$(code -b "$J" "$U/")" 200
ok "rutas.js con cookie"   "$(code -b "$J" "$U/rutas.js")" 200
ok "liga con parámetros"   "$(code -b "$J" "$U/?argos=1")" 200
ok "fuente del candado"    "$(code -b "$J" "$U/middleware.js")" 404

rm -f "$J"; exit $F
