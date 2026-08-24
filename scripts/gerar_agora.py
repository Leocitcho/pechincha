#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Wrapper simples: gera vídeos com os argumentos padrão da rotina.
O GERAR-VIDEOS.bat (e o GitHub Actions) chamam este arquivo.

IMPORTANTE: o sorteio dos produtos usa a DATA como semente, então
CADA DIA gera produtos diferentes (mas estáveis durante o dia).
"""
import os
import sys
import time

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE, "scripts"))

# semente = dia do ano (muda todo dia, estável no dia)
seed = int(time.strftime("%j"))

sys.argv = [
    "gerar_agora.py",
    "--estilo", "tiktok",
    "--min", "15",
    "--max", "90",
    "--qtd", "3",
    "--seed", str(seed),
]

from gerar_videos_estilos import main  # noqa: E402

if __name__ == "__main__":
    main()
