#!/usr/bin/env bash
# Fetches the agent sidecar (macOS/Linux): copies $AGENT_BIN, else downloads AGENT_VERSION (or latest.json) from R2.
set -euo pipefail

RELEASES_URL="${AGENT_RELEASES_URL:-https://sign.stella.org.pe}"
RELEASES_URL="${RELEASES_URL%/}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TRIPLE="${TARGET_TRIPLE:-$(rustc -vV | sed -n 's/^host: //p')}"
# Tauri requires the target-triple suffix for externalBin.
DEST="$ROOT/src-tauri/binaries/tramitedoc-agent-$TRIPLE"

case "$TRIPLE" in
  aarch64-apple-darwin) ASSET=tramitedoc-agent-darwin-arm64 ;;
  x86_64-apple-darwin) ASSET=tramitedoc-agent-darwin-amd64 ;;
  x86_64-unknown-linux-gnu) ASSET=tramitedoc-agent-linux-amd64 ;;
  aarch64-unknown-linux-gnu) ASSET=tramitedoc-agent-linux-arm64 ;;
  *) echo "Plataforma no soportada: $TRIPLE" >&2; exit 1 ;;
esac

mkdir -p "$(dirname "$DEST")"

if [ -n "${AGENT_BIN:-}" ]; then
  [ -f "$AGENT_BIN" ] || { echo "AGENT_BIN no existe: $AGENT_BIN" >&2; exit 1; }
  install -m 755 "$AGENT_BIN" "$DEST"
  echo "Agente copiado desde $AGENT_BIN -> $DEST"
  exit 0
fi

VERSION="${AGENT_VERSION:-$(curl -fsSL -H 'Cache-Control: no-cache' "$RELEASES_URL/latest.json" | sed -n 's/.*"version" *: *"\([^"]*\)".*/\1/p')}"
VERSION="${VERSION#v}"
[ -n "$VERSION" ] || { echo "No se pudo leer la versión del agente" >&2; exit 1; }

echo "Descargando agente v$VERSION desde $RELEASES_URL/v$VERSION/$ASSET"
curl -fsSL "$RELEASES_URL/v$VERSION/$ASSET" -o "$DEST"
chmod 755 "$DEST"
echo "Agente v$VERSION -> $DEST"
