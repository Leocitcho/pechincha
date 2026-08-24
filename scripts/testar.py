#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Teste rapido: gera 1 video de exemplo e informa se tudo funciona."""
import os
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(BASE, "scripts"))

sys.argv = ["testar.py", "--estilo", "tiktok", "--min", "15", "--max", "90", "--qtd", "1", "--seed", "1"]

try:
    from gerar_videos_estilos import main
    main()
    print("\n✔ Teste OK: o video foi gerado.")
except Exception as e:
    print("\n✘ FALHOU:", e)
    sys.exit(1)
