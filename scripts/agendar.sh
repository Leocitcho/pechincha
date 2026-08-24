#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════
#  PECHINCHA — AGENDAMENTO AUTOMÁTICO (Mac/Linux)
#  Roda 1x: agenda a rotina diária via crontab (08:00 e 18:00)
# ═══════════════════════════════════════════════════════════
set -e
DIR="$(cd "$(dirname "$0")/.." && pwd)"
chmod +x "$DIR/scripts/rodar_diario.sh"

# remove regras antigas e adiciona as novas
crontab -l 2>/dev/null | grep -v "rodar_diario.sh" | crontab - || true
{
  echo "0 8 * * * $DIR/scripts/rodar_diario.sh"
  echo "0 18 * * * $DIR/scripts/rodar_diario.sh"
} | crontab -

echo "[OK] Agendado: 08:00 e 18:00 todos os dias."
echo "     Veja com: crontab -l"
