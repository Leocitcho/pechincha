#!/usr/bin/env bash
# Atalho para Mac/Linux: gera o site, sincroniza e abre o Android Studio
echo "Passo 0/3: verificando MainActivity (evita app que nao abre)..."
MAIN_DIR="android/app/src/main/java/com/pechincha/app"
if [ ! -f "$MAIN_DIR/MainActivity.java" ]; then
  mkdir -p "$MAIN_DIR"
  cat > "$MAIN_DIR/MainActivity.java" << 'EOF'
package com.pechincha.app;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {}
EOF
  rm -rf android/app/src/main/java/com/meuapp
  echo "   OK: MainActivity criada em com/pechincha/app"
else
  rm -rf android/app/src/main/java/com/meuapp
  echo "   OK: MainActivity ja no lugar certo"
fi
echo "Passo 1/3: npm run build..."
npm run build || exit 1
echo "Passo 2/3: npx cap sync android..."
npx cap sync android || exit 1
echo "Passo 3/3: npx cap open android..."
npx cap open android || exit 1
echo "Pronto! Clique no play verde no Android Studio."
