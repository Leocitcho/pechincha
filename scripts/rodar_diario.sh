#!/usr/bin/env bash
# Rotina diaria (Mac/Linux): gera videos + posta no Telegram se configurado
DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR/videos"
LOG="$DIR/videos/diario.log"
echo "[$(date)] Inicio" >> "$LOG"
python3 "$DIR/scripts/gerar_agora.py" >> "$LOG" 2>&1
if [ -f "$DIR/.env" ]; then
  python3 "$DIR/scripts/postar_telegram.py" --pasta "$DIR/videos" >> "$LOG" 2>&1
fi
echo "[$(date)] Fim" >> "$LOG"
