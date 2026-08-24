#!/usr/bin/env bash
# Agenda a rotina diaria (08:00 e 18:00) via crontab
DIR="$(cd "$(dirname "$0")" && pwd)"
chmod +x "$DIR/scripts/rodar_diario.sh"
crontab -l 2>/dev/null | grep -v "rodar_diario.sh" | crontab - || true
{
  echo "0 8 * * * $DIR/scripts/rodar_diario.sh"
  echo "0 18 * * * $DIR/scripts/rodar_diario.sh"
} | crontab -
echo "[OK] Agendado 08:00 e 18:00. Confira: crontab -l"
