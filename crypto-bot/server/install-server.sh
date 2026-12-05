#!/usr/bin/env bash
# Crypto Bot 24/7: installer for an Ubuntu server (for example an Oracle Cloud Always Free VM).
# Runs one trading pass every 5 minutes with systemd and keeps the bot's data in the
# repository's bot-data branch, so the app on the iPhone and the iMac keeps working as before.
#
# Usage (on the server):
#   curl -fsSL https://raw.githubusercontent.com/vlady0202/ant-design/master/crypto-bot/server/install-server.sh | sudo bash
# Re-running it updates the code and keeps the saved keys. To change the keys: sudo rm /etc/crypto-bot.env and re-run.
set -euo pipefail
REPO="${CB_REPO:-vlady0202/ant-design}"
DIR=/opt/crypto-bot
ENVF=/etc/crypto-bot.env
DATA=/var/lib/crypto-bot

[ "$(id -u)" = 0 ] || { echo "Ejecútalo con sudo."; exit 1; }
say(){ printf '\n== %s\n' "$*"; }

say "Instalando git y Node.js 20"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl ca-certificates >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
echo "Node $(node -v)"

say "Descargando el bot (solo la carpeta crypto-bot)"
id cryptobot >/dev/null 2>&1 || useradd --system --home-dir "$DATA" --shell /usr/sbin/nologin cryptobot
mkdir -p "$DATA/tmp"
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" pull -q --ff-only
else
  git clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$REPO.git" "$DIR"
  git -C "$DIR" sparse-checkout set crypto-bot
fi
chown -R cryptobot: "$DIR" "$DATA"

if [ ! -f "$ENVF" ]; then
  say "Claves (se guardan solo en este servidor, en $ENVF)"
  echo "Pega tu token de GitHub (fine-grained, solo este repositorio, Contents: Read and write) y pulsa Enter."
  echo "No se verá mientras lo pegas:"
  read -rs TOKEN < /dev/tty; echo
  [ -n "$TOKEN" ] || { echo "Falta el token."; exit 1; }
  if ! git ls-remote "https://x-access-token:${TOKEN}@github.com/${REPO}.git" HEAD >/dev/null 2>&1; then
    echo "GitHub rechazó el token. Revisa que tenga acceso a $REPO y vuelve a ejecutar el instalador."; exit 1
  fi
  echo "Claves de Kraken Futures demo (opcional). Pulsa Enter para omitirlas."
  read -rp "KRAKEN_DEMO_KEY: " KK < /dev/tty || true
  KS=""
  if [ -n "${KK:-}" ]; then read -rsp "KRAKEN_DEMO_SECRET (no se verá): " KS < /dev/tty; echo; fi
  umask 077
  cat > "$ENVF" <<EOF
GH_TOKEN=$TOKEN
GITHUB_REPOSITORY=$REPO
RUNNER_TEMP=$DATA/tmp
KRAKEN_DEMO_KEY=${KK:-}
KRAKEN_DEMO_SECRET=${KS:-}
EOF
  chown root:cryptobot "$ENVF"; chmod 640 "$ENVF"
  unset TOKEN KK KS
else
  echo "Se conservan las claves guardadas en $ENVF."
fi
if ! grep -q '^CB_NTFY_TOPIC=' "$ENVF"; then
  TOPIC="cryptobot-$(od -An -N9 -tx1 /dev/urandom | tr -d ' \n')"
  echo "CB_NTFY_TOPIC=$TOPIC" >> "$ENVF"
fi
TOPIC=$(grep '^CB_NTFY_TOPIC=' "$ENVF" | cut -d= -f2)

say "Programando una pasada cada 5 minutos (systemd)"
cat > /etc/systemd/system/crypto-bot.service <<EOF
[Unit]
Description=Crypto Bot 24/7 (una pasada)
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
User=cryptobot
EnvironmentFile=$ENVF
WorkingDirectory=$DIR
ExecStartPre=-/usr/bin/git -C $DIR pull -q --ff-only
ExecStart=/bin/bash $DIR/crypto-bot/server/pass.sh
TimeoutStartSec=20min
Nice=5
EOF
cat > /etc/systemd/system/crypto-bot.timer <<EOF
[Unit]
Description=Crypto Bot 24/7 cada 5 minutos

[Timer]
OnBootSec=2min
OnUnitActiveSec=5min
AccuracySec=30s
Persistent=true

[Install]
WantedBy=timers.target
EOF
systemctl daemon-reload
systemctl enable --now crypto-bot.timer >/dev/null
systemctl start --no-block crypto-bot.service

say "Listo"
echo "El bot ya está funcionando. La primera pasada puede tardar unos minutos (revisa el historial atrasado)."
echo
echo "AVISOS EN TU IPHONE: instala la app gratuita 'ntfy', pulsa + y suscríbete a este tema:"
echo "    $TOPIC"
echo "(Guárdalo en privado: quien lo conozca podría leer los avisos.)"
echo
echo "Ver lo que hace en directo:   sudo journalctl -u crypto-bot -f"
echo "Próxima pasada:               systemctl list-timers crypto-bot.timer"
echo "Pararlo:                      sudo systemctl disable --now crypto-bot.timer"
