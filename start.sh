#!/bin/bash

echo "İzmir Turizm Merkezi başlatılıyor..."

# Mevcut çalışan portları temizle (isteğe bağlı güvenlik önlemi)
kill -9 $(lsof -t -i:3000) 2>/dev/null
kill -9 $(lsof -t -i:8080) 2>/dev/null

# Backend'i başlat
echo "Backend sunucusu başlatılıyor (Port 3000)..."
node server.js > backend.log 2>&1 &
BACKEND_PID=$!

# Frontend'i başlat (npx serve kullanarak)
echo "Ön yüz (Frontend) başlatılıyor (Port 8080)..."
npx serve . -p 8080 > frontend.log 2>&1 &
FRONTEND_PID=$!

# PID'leri kaydet (daha sonra durdurabilmek için)
echo $BACKEND_PID > .pids
echo $FRONTEND_PID >> .pids

echo ""
echo "✅ Sistem başarıyla başlatıldı!"
echo "📍 Web sitesine gitmek için tıklayın: http://localhost:8080/harita.html"
echo "📍 Ana sayfa için tıklayın: http://localhost:8080/"
echo "Sistemi kapatmak istediğinizde terminale './stop.sh' yazabilirsiniz."
