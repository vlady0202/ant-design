#!/bin/bash
# Crypto Bot 24/7: installer for a Mac (runs one trading pass every 5 minutes with launchd).
# No administrator password needed. Everything lives in ~/CryptoBot.
#
#   curl -fsSL https://raw.githubusercontent.com/vlady0202/ant-design/master/crypto-bot/server/install-mac.sh | bash
#
# Re-running it updates the code and keeps the saved keys (to change them: rm ~/CryptoBot/bot.env and re-run).
# Uninstall:  launchctl unload ~/Library/LaunchAgents/com.cryptobot.*.plist; rm ~/Library/LaunchAgents/com.cryptobot.*.plist
set -eu
REPO="${CB_REPO:-vlady0202/ant-design}"
BASE="$HOME/CryptoBot"
APP="$BASE/app"
ENVF="$BASE/bot.env"
NODE_VERSION="v20.18.0"
AGENTS="$HOME/Library/LaunchAgents"
say(){ printf '\n== %s\n' "$*"; }

[ "$(uname -s)" = "Darwin" ] || { echo "Este instalador es para Mac."; exit 1; }
mkdir -p "$BASE/tmp" "$BASE/logs" "$AGENTS"

say "Comprobando git (herramientas de desarrollo de Apple)"
if ! xcode-select -p >/dev/null 2>&1; then
  xcode-select --install >/dev/null 2>&1 || true
  echo "macOS va a instalar las 'Command Line Tools' (incluyen git)."
  echo "Pulsa 'Instalar' en la ventana que aparece, espera a que termine y vuelve a pegar el mismo comando."
  exit 0
fi
git --version

say "Preparando Node.js"
NODE="$(command -v node || true)"
if [ -n "$NODE" ] && [ "$("$NODE" -p 'process.versions.node.split(".")[0]')" -ge 18 ]; then
  echo "Se usa el Node.js del sistema: $("$NODE" -v)"
else
  case "$(uname -m)" in arm64) ARCH=arm64 ;; *) ARCH=x64 ;; esac
  if [ ! -x "$BASE/node/bin/node" ]; then
    curl -fsSL "https://nodejs.org/dist/$NODE_VERSION/node-$NODE_VERSION-darwin-$ARCH.tar.gz" -o "$BASE/tmp/node.tgz"
    mkdir -p "$BASE/node"
    tar -xzf "$BASE/tmp/node.tgz" -C "$BASE/node" --strip-components 1
    rm -f "$BASE/tmp/node.tgz"
  fi
  NODE="$BASE/node/bin/node"
  echo "Node.js $("$NODE" -v) instalado en $BASE/node"
fi

say "Descargando el bot (solo la carpeta crypto-bot)"
if [ -d "$APP/.git" ]; then
  git -C "$APP" pull -q --ff-only
else
  git clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$REPO.git" "$APP"
  git -C "$APP" sparse-checkout set crypto-bot
fi

if [ ! -f "$ENVF" ]; then
  say "Claves (se guardan solo en este Mac, en $ENVF)"
  echo "Pega tu token de GitHub (fine-grained, solo este repositorio, Contents: Read and write) y pulsa Enter."
  echo "No se verá mientras lo pegas:"
  read -rs TOKEN < /dev/tty; echo
  [ -n "$TOKEN" ] || { echo "Falta el token."; exit 1; }
  if ! git ls-remote "https://x-access-token:${TOKEN}@github.com/${REPO}.git" HEAD >/dev/null 2>&1; then
    echo "GitHub rechazó el token. Revisa que tenga acceso a $REPO y vuelve a pegar el comando."; exit 1
  fi
  echo "Claves de Kraken Futures demo (opcional). Pulsa Enter para omitirlas."
  read -rp "KRAKEN_DEMO_KEY: " KK < /dev/tty || true
  KS=""
  if [ -n "${KK:-}" ]; then read -rsp "KRAKEN_DEMO_SECRET (no se verá): " KS < /dev/tty; echo; fi
  ( umask 077
    printf 'GH_TOKEN=%s\nGITHUB_REPOSITORY=%s\nRUNNER_TEMP=%s\nKRAKEN_DEMO_KEY=%s\nKRAKEN_DEMO_SECRET=%s\n' "$TOKEN" "$REPO" "$BASE/tmp" "${KK:-}" "${KS:-}" > "$ENVF" )
  unset TOKEN KK KS
else
  echo "Se conservan las claves guardadas en $ENVF."
fi
if ! grep -q '^CB_NTFY_TOPIC=' "$ENVF"; then
  echo "CB_NTFY_TOPIC=cryptobot-$(od -An -N9 -tx1 /dev/urandom | tr -d ' \n')" >> "$ENVF"
fi
chmod 600 "$ENVF"
TOPIC="$(grep '^CB_NTFY_TOPIC=' "$ENVF" | cut -d= -f2)"

say "Programando una pasada cada 5 minutos"
cat > "$BASE/run.sh" <<EOF
#!/bin/bash
# One trading pass (called by launchd every 5 minutes).
set -a; . "$ENVF"; set +a
export PATH="$(dirname "$NODE"):/usr/bin:/bin:/usr/sbin:/sbin"
cd "$APP" || exit 1
git pull -q --ff-only 2>/dev/null || true
echo "--- \$(date '+%Y-%m-%d %H:%M:%S')"
/bin/bash "$APP/crypto-bot/server/pass.sh"
EOF
chmod 700 "$BASE/run.sh"

cat > "$AGENTS/com.cryptobot.pass.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.cryptobot.pass</string>
  <key>ProgramArguments</key><array><string>/bin/bash</string><string>$BASE/run.sh</string></array>
  <key>StartInterval</key><integer>300</integer>
  <key>RunAtLoad</key><true/>
  <key>StandardOutPath</key><string>$BASE/logs/bot.log</string>
  <key>StandardErrorPath</key><string>$BASE/logs/bot.log</string>
</dict></plist>
EOF
# Keeps the Mac from idle-sleeping (the screen can still turn off) so the passes keep running.
cat > "$AGENTS/com.cryptobot.awake.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.cryptobot.awake</string>
  <key>ProgramArguments</key><array><string>/usr/bin/caffeinate</string><string>-i</string></array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
</dict></plist>
EOF
for p in pass awake; do
  launchctl unload "$AGENTS/com.cryptobot.$p.plist" 2>/dev/null || true
  launchctl load "$AGENTS/com.cryptobot.$p.plist"
done

say "Listo"
echo "El bot ya está funcionando en este Mac: una pasada cada 5 minutos mientras tu sesión esté abierta."
echo "La primera pasada puede tardar unos minutos (se pone al día con los días parado)."
echo
echo "AVISOS EN TU IPHONE: instala la app gratuita 'ntfy', pulsa + y suscríbete a este tema:"
echo "    $TOPIC"
echo "(Guárdalo en privado: quien lo conozca podría leer los avisos.)"
echo
echo "Ver lo que hace:   tail -f ~/CryptoBot/logs/bot.log"
echo "Pararlo:           launchctl unload ~/Library/LaunchAgents/com.cryptobot.pass.plist ~/Library/LaunchAgents/com.cryptobot.awake.plist"
