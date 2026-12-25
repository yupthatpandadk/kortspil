#!/usr/bin/env bash
# Installerer Kortspil-serveren på Ubuntu eller Debian. Kør den igen for at opdatere.
#
#   curl -fsSL https://raw.githubusercontent.com/yupthatpandadk/kortspil/main/server/install.sh | sudo bash
#
# Tilvalg (skriv dem efter "sudo bash -s --"):
#   --domaene spil.eksempel.dk   brug dit eget domæne, som peger på denne maskine
#   --tunnel                     brug en gratis, midlertidig Cloudflare-adresse
#   --cloudflare-token           brug din egen faste Cloudflare Tunnel (spørger efter nøglen); kræver også --domaene
#   --afinstaller                fjern det hele igen
#
# Alt ligger i /opt/kortspil og /var/lib/kortspil. Node.js og Caddy installeres kun dér og rører ikke ved resten af systemet.
set -euo pipefail

main() {
  local MAPPE=/opt/kortspil DATA=/var/lib/kortspil UNITS=/etc/systemd/system
  local KILDE=${KORTSPIL_KILDE:-https://codeload.github.com/yupthatpandadk/kortspil/tar.gz/refs/heads/main}
  local domaene='' maade='' token='' port arch narch host='' adresse='' i tmp

  sig() { printf '\n\033[1m%s\033[0m\n' "$*"; }
  fejl() { printf '\n\033[31mFejl:\033[0m %s\n' "$*" >&2; exit 1; }

  while [ $# -gt 0 ]; do case $1 in
    --domaene) domaene=${2:-}; [[ $domaene =~ ^[A-Za-z0-9.-]+$ ]] || fejl 'Skriv et domæne efter --domaene, for eksempel spil.eksempel.dk'; shift 2;;
    --tunnel) maade=tunnel; shift;;
    --cloudflare-token) maade=fast; shift;;
    --afinstaller) maade=fjern; shift;;
    *) fejl "Kender ikke $1";;
  esac; done

  [ "$(id -u)" = 0 ] || fejl 'Kør scriptet med sudo.'
  command -v systemctl >/dev/null || fejl 'Denne maskine bruger ikke systemd.'

  if [ "$maade" = fjern ]; then
    systemctl disable --now kortspil kortspil-web kortspil-tunnel 2>/dev/null || true
    rm -f "$UNITS"/kortspil.service "$UNITS"/kortspil-web.service "$UNITS"/kortspil-tunnel.service
    systemctl daemon-reload
    rm -rf "$MAPPE" "$DATA"
    id kortspil >/dev/null 2>&1 && userdel kortspil
    sig 'Kortspil-serveren er fjernet.'
    return
  fi

  case $(uname -m) in
    x86_64) arch=amd64 narch=x64;;
    aarch64 | arm64) arch=arm64 narch=arm64;;
    *) fejl "Processoren $(uname -m) er ikke understøttet.";;
  esac
  if [ "$maade" = fast ]; then
    [ -n "$domaene" ] || fejl 'Skriv også --domaene med den adresse, din tunnel har.'
    read -rsp 'Indsæt nøglen (token) til din Cloudflare Tunnel: ' token </dev/tty; echo
    [ -n "$token" ] || fejl 'Der blev ikke skrevet en nøgle.'
  fi
  local p; for p in curl tar xz ss; do command -v $p >/dev/null || { apt-get update -qq; apt-get install -y -qq curl tar xz-utils iproute2 ca-certificates >/dev/null; break; }; done

  tmp=$(mktemp -d); trap "rm -rf '$tmp'" EXIT
  mkdir -p "$MAPPE" "$DATA"
  id kortspil >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin kortspil

  sig '1/4 Henter Node.js'
  if ! "$MAPPE/node/bin/node" -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)' 2>/dev/null; then
    local base=https://nodejs.org/dist/latest-v22.x fil
    curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/sum"
    fil=$(grep -o "node-v[0-9.]*-linux-$narch.tar.xz" "$tmp/sum" | head -1)
    curl -fsSL "$base/$fil" -o "$tmp/$fil"
    (cd "$tmp" && grep " $fil\$" sum | sha256sum -c --quiet -) || fejl 'Node.js blev ikke hentet rigtigt. Prøv igen.'
    rm -rf "$MAPPE/node"; mkdir "$MAPPE/node"; tar -xJf "$tmp/$fil" -C "$MAPPE/node" --strip-components=1
  fi

  sig '2/4 Henter spillet'
  mkdir "$tmp/app"
  curl -fsSL "$KILDE" | tar -xz -C "$tmp/app" --strip-components=1
  (cd "$tmp/app/server" && PATH="$MAPPE/node/bin:$PATH" npm ci --omit=dev --no-audit --no-fund --silent)
  "$MAPPE/node/bin/node" "$tmp/app/server/test.js" || fejl 'Spillet bestod ikke sin egen test. Den gamle udgave er ikke ændret.'
  rm -rf "$MAPPE/app"; mkdir "$MAPPE/app"
  cp -r "$tmp/app/www" "$tmp/app/server" "$MAPPE/app/"

  sig '3/4 Starter serveren'
  systemctl stop kortspil-web kortspil-tunnel kortspil 2>/dev/null || true
  port=3137
  while ss -ltnH "sport = :$port" | grep -q .; do port=$((port + 1)); done
  local FAST="User=kortspil
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
ReadWritePaths=$DATA"
  cat >"$UNITS/kortspil.service" <<EOF
[Unit]
Description=Kortspil på flere telefoner
After=network-online.target
Wants=network-online.target
[Service]
ExecStart=$MAPPE/node/bin/node $MAPPE/app/server/server.js
Environment=PORT=$port
MemoryMax=400M
$FAST
[Install]
WantedBy=multi-user.target
EOF
  chown -R kortspil: "$DATA"
  systemctl daemon-reload
  systemctl enable --quiet kortspil; systemctl restart kortspil
  for i in $(seq 20); do curl -fs "http://127.0.0.1:$port/kortspil.json" >/dev/null && break; sleep .5; done
  curl -fs "http://127.0.0.1:$port/kortspil.json" >/dev/null || fejl 'Serveren ville ikke starte. Se hvorfor med: journalctl -u kortspil -n 50'

  sig '4/4 Finder en sikker adresse'
  if [ -z "$maade" ]; then
    if ss -ltnH '( sport = :80 or sport = :443 )' | grep -q .; then
      echo 'Port 80 eller 443 bruges allerede af et andet program, og det rører jeg ikke ved.'
      if [ -n "$domaene" ]; then
        echo "Peg $domaene videre til http://127.0.0.1:$port i det program. WebSocket skal være slået til. I nginx ser det sådan ud:"
        printf '\n  location / {\n    proxy_pass http://127.0.0.1:%s;\n    proxy_http_version 1.1;\n    proxy_set_header Host $host;\n    proxy_set_header X-Forwarded-For $remote_addr;\n    proxy_set_header Upgrade $http_upgrade;\n    proxy_set_header Connection "upgrade";\n    proxy_read_timeout 120s;\n  }\n\n' "$port"
        echo "Når det er gjort, er adressen: https://$domaene"
        return
      fi
      maade=tunnel
    else maade=web; fi
  fi

  if [ "$maade" = web ]; then
    host=$domaene
    if [ -z "$host" ]; then
      local ip; ip=$(curl -4 -fsS --max-time 10 https://checkip.amazonaws.com || true)
      # sslip.io giver enhver IP-adresse et navn, så der kan laves et gratis certifikat uden et domæne.
      [[ $ip =~ ^[0-9.]+$ ]] && host="${ip//./-}.sslip.io"
    fi
    if [ -n "$host" ]; then
      if [ ! -x "$MAPPE/caddy" ]; then
        local v; v=$(curl -fsSLo /dev/null -w '%{url_effective}' https://github.com/caddyserver/caddy/releases/latest || true); v=${v##*/v}
        [[ $v =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || v=2.10.2
        local cb="https://github.com/caddyserver/caddy/releases/download/v$v" cf="caddy_${v}_linux_$arch.tar.gz"
        curl -fsSL "$cb/$cf" -o "$tmp/$cf"; curl -fsSL "$cb/caddy_${v}_checksums.txt" -o "$tmp/csum"
        (cd "$tmp" && grep " $cf\$" csum | sha512sum -c --quiet -) || fejl 'Caddy blev ikke hentet rigtigt. Prøv igen.'
        tar -xzf "$tmp/$cf" -C "$MAPPE" caddy
      fi
      printf '{\n  admin off\n}\n%s {\n  encode gzip\n  reverse_proxy 127.0.0.1:%s\n}\n' "$host" "$port" >"$MAPPE/Caddyfile"
      cat >"$UNITS/kortspil-web.service" <<EOF
[Unit]
Description=Sikker adresse til Kortspil
After=network-online.target kortspil.service
Wants=network-online.target
[Service]
ExecStart=$MAPPE/caddy run --config $MAPPE/Caddyfile --adapter caddyfile
Environment=XDG_DATA_HOME=$DATA XDG_CONFIG_HOME=$DATA
AmbientCapabilities=CAP_NET_BIND_SERVICE
$FAST
[Install]
WantedBy=multi-user.target
EOF
      if command -v ufw >/dev/null && ufw status | grep -q '^Status: active'; then echo 'Åbner port 80 og 443 i firewallen (ufw).'; ufw allow 80/tcp >/dev/null; ufw allow 443/tcp >/dev/null; fi
      systemctl daemon-reload; systemctl enable --quiet kortspil-web; systemctl restart kortspil-web
      echo "Prøver https://$host – det kan tage op til et minut."
      # Certifikatet kan kun udstedes, hvis maskinen kan nås udefra. Virker det her, virker det altså også for telefonerne.
      for i in $(seq "${KORTSPIL_VENT:-60}"); do curl -fs --max-time 4 --resolve "$host:443:127.0.0.1" "https://$host/kortspil.json" >/dev/null && { adresse="https://$host"; break; }; sleep 1; done
    fi
    if [ -z "$adresse" ]; then
      [ -n "$domaene" ] && fejl "Kunne ikke få et certifikat til $domaene. Tjek, at domænet peger på denne maskine, og at port 80 og 443 er åbne. Se mere med: journalctl -u kortspil-web -n 50"
      echo 'Maskinen kan ikke nås direkte udefra (det er normalt derhjemme). Bruger en Cloudflare-tunnel i stedet.'
      systemctl disable --now --quiet kortspil-web 2>/dev/null || true; rm -f "$UNITS/kortspil-web.service"
      maade=tunnel
    fi
  fi

  if [ "$maade" = tunnel ] || [ "$maade" = fast ]; then
    systemctl disable --quiet kortspil-web 2>/dev/null || true
    curl -fsSL "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-$arch" -o "$tmp/cloudflared"
    install -m 755 "$tmp/cloudflared" "$MAPPE/cloudflared"
    local kommando="tunnel --no-autoupdate --url http://127.0.0.1:$port"
    if [ "$maade" = fast ]; then
      (umask 077; printf 'TUNNEL_TOKEN=%s\n' "$token" >"$MAPPE/tunnel.env"); kommando='tunnel --no-autoupdate run'
    else rm -f "$MAPPE/tunnel.env"; fi
    cat >"$UNITS/kortspil-tunnel.service" <<EOF
[Unit]
Description=Cloudflare-tunnel til Kortspil
After=network-online.target kortspil.service
Wants=network-online.target
[Service]
EnvironmentFile=-$MAPPE/tunnel.env
ExecStart=$MAPPE/cloudflared $kommando
$FAST
[Install]
WantedBy=multi-user.target
EOF
    local siden; siden=$(date '+%Y-%m-%d %H:%M:%S')
    systemctl daemon-reload; systemctl enable --quiet kortspil-tunnel; systemctl restart kortspil-tunnel
    if [ "$maade" = fast ]; then adresse="https://$domaene"
      echo "Husk, at tunnelen på Cloudflare skal pege på http://localhost:$port"
    else
      for i in $(seq 40); do adresse=$(journalctl -u kortspil-tunnel --since "$siden" --no-pager 2>/dev/null | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' | tail -1 || true); [ -n "$adresse" ] && break; sleep 1; done
      [ -n "$adresse" ] || fejl 'Tunnelen ville ikke starte. Se hvorfor med: journalctl -u kortspil-tunnel -n 50'
    fi
  fi

  printf '%s\n' "$adresse" >"$MAPPE/adresse"
  sig 'Færdig! Serveren kører, og den starter selv igen, når maskinen genstarter.'
  printf '\n  Adresse:  \033[1;32m%s\033[0m\n\n' "$adresse"
  echo "Åbn adressen på en telefon, og tryk på “Spil på flere telefoner”."
  echo 'Send adressen til Claude, så finder alle apps serveren af sig selv.'
  [ "$maade" = tunnel ] && printf '\nBemærk: Denne adresse er midlertidig og skifter, når maskinen genstarter. Få en fast adresse med --domaene eller --cloudflare-token.\n'
  return 0
}
main "$@"
