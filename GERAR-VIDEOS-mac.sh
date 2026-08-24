#!/usr/bin/env bash
# Gera 3 videos de achadinhos (R$15 a R$90) na pasta videos/
DIR="$(cd "$(dirname "$0")" && pwd)"
echo "Gerando 3 videos de achadinhos..."
python3 "$DIR/scripts/gerar_agora.py"
echo ""
echo "Pronto! Videos em: $DIR/videos"
