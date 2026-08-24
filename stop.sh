#!/bin/bash

if [ -f .pids ]; then
    echo "İzmir Turizm Merkezi kapatılıyor..."

    # PID'leri oku
    BACKEND_PID=$(sed -n '1p' .pids)
    FRONTEND_PID=$(sed -n '2p' .pids)

    # İşlemleri sonlandır
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null

    # Dosyayı sil
    rm .pids
    echo "✅ Sistem başarıyla kapatıldı!"
else
    echo "Sistem zaten kapalı gibi görünüyor ('.pids' dosyası bulunamadı)."
fi

# Ne olur ne olmaz diye portları da zorla temizleyelim
kill -9 $(lsof -t -i:3000) 2>/dev/null
kill -9 $(lsof -t -i:8080) 2>/dev/null
echo "Portlar (3000 ve 8080) temizlendi."
