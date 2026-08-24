#!/usr/bin/env bash
# ============================================================
#  PECHINCHA - INSTALADOR AUTOMATICO (Mac)
#  Roda 1x: chmod +x INSTALAR-MAC.sh && ./INSTALAR-MAC.sh
#  Instala ffmpeg + Pillow automaticamente (via Homebrew/pip)
# ============================================================
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
echo "Pasta do projeto: $DIR"

command -v python3 >/dev/null 2>&1 || { echo "Instale o Python em python.org (marque 'Add to PATH')"; exit 1; }

echo "[1/2] Instalando ffmpeg (pode pedir senha)..."
if ! command -v ffmpeg >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then
    brew install ffmpeg
  else
    echo "Instale o ffmpeg: https://ffmpeg.org/download.html (ou rode: brew install ffmpeg)"
    echo "Se nao tiver o Homebrew: https://brew.sh"
    exit 1
  fi
else
  echo "      ffmpeg ja instalado. OK"
fi

echo "[2/2] Instalando Pillow..."
python3 -m pip install --quiet --break-system-packages Pillow 2>/dev/null || python3 -m pip install --quiet Pillow

echo ""
echo "============================================"
echo "  INSTALACAO CONCLUIDA!"
echo "============================================"
echo "Para gerar videos:   ./GERAR-VIDEOS-mac.sh"
echo "Para agendar 2x/dia: ./AGENDAR-MAC.sh"
