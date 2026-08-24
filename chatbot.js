// İzmir Turizm Asistanı - Yapay Zeka/Arama Yardımcısı
let yapayzekaGecmisi = [];

// Pencereyi açıp kapatma fonksiyonu
function yapayzekaAcKapat() {
    const pencere = document.getElementById("yapayzeka-pencere");
    const buton = document.getElementById("yapayzeka-buton");
    pencere.classList.toggle("kapali");
    buton.classList.toggle("aktif");
    if (!pencere.classList.contains("kapali")) {
        document.getElementById("yapayzeka-girdi").focus();
    }
}

// Ekrana yeni mesaj ekleme fonksiyonu
function mesajEkle(metin, gonderici, kaynak = null) {
    const kutu = document.getElementById("yapayzeka-mesajlar");
    const mesajDiv = document.createElement("div");
    mesajDiv.className = `yapayzeka-mesaj ${gonderici}`;
    mesajDiv.innerText = metin;

    if (gonderici === "bot" && kaynak) {
        const iconDiv = document.createElement("div");
        iconDiv.style.fontSize = "0.75rem";
        iconDiv.style.opacity = "0.8";
        iconDiv.style.marginTop = "8px";
        iconDiv.style.textAlign = "right";
        iconDiv.style.fontWeight = "bold";
        if (kaynak === "ai") {
            iconDiv.innerHTML = "✨ Gemini AI";
            iconDiv.style.color = "#a855f7"; // Mor renk
        } else if (kaynak === "local") {
            iconDiv.innerHTML = "🗄️ Hazır Yanıt";
            iconDiv.style.color = "#64748b"; // Gri renk
        }
        mesajDiv.appendChild(iconDiv);
    }

    kutu.appendChild(mesajDiv);
    kutu.scrollTop = kutu.scrollHeight;
}

// "Yazıyor..." efektini gösterip gizleme
function yaziyorGoster(goster) {
    const kutu = document.getElementById("yapayzeka-mesajlar");
    let indicator = document.getElementById("yapayzeka-yaziyor");
    
    if (goster) {
        if (indicator) return;
        indicator = document.createElement("div");
        indicator.id = "yapayzeka-yaziyor";
        indicator.className = "yapayzeka-mesaj bot yaziyor-balonu";
        indicator.innerHTML = `
            <span class="yaziyor-nokta"></span>
            <span class="yaziyor-nokta"></span>
            <span class="yaziyor-nokta"></span>
        `;
        kutu.appendChild(indicator);
        kutu.scrollTop = kutu.scrollHeight;
    } else {
        if (indicator) indicator.remove();
    }
}

// Türkçe karakterleri temizleme fonksiyonu (Arama için)
function metniTemizle(str) {
    return String(str || "").toLowerCase()
        .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g')
        .replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u')
        .trim();
}

// Akıllı yerel cevap motoru (API anahtarı gerektirmez, doğrudan veritabanından cevap üretir)
function yerelCevapBul(soru) {
    const temizSoru = metniTemizle(soru);
    
    // Selamlaşma
    if (["merhaba", "selam", "hey", "naber"].some(w => temizSoru === w || temizSoru.startsWith(w + " "))) {
        return "Merhaba! Ben İzmir Rehberi Yapay Zeka Asistanıyım. Size yerler hakkında detaylı bilgi verebilir, mesafeleri hesaplayabilir veya kategori listeleri çıkarabilirim. Nasıl yardımcı olabilirim?";
    }

    if (typeof veriHavuzu === "undefined" || Object.keys(veriHavuzu).length === 0) {
        return "Veritabanı henüz yüklenmedi, lütfen biraz bekleyip tekrar deneyin.";
    }

    let tumYerler = [];
    for (let k in veriHavuzu) {
        (veriHavuzu[k] || []).forEach(item => {
            if (item.ADI) tumYerler.push({...item, KAT: k});
        });
    }

    // Bulunan yerleri tespit et
    let bulunanYerler = tumYerler.filter(y => {
        let ad = metniTemizle(y.ADI);
        return temizSoru.includes(ad) && ad.length > 3;
    });

    // Daha esnek arama
    if (bulunanYerler.length === 0) {
        bulunanYerler = tumYerler.filter(y => {
            let ad = metniTemizle(y.ADI);
            return ad.length > 4 && (temizSoru.includes(ad.substring(0, ad.length - 2)));
        });
    }

    // 1. Mesafe / KM sorusu mu?
    if (temizSoru.includes("km") || temizSoru.includes("mesafe") || temizSoru.includes("uzak") || temizSoru.includes("kac kilometre")) {
        if (bulunanYerler.length >= 2) {
            let yer1 = bulunanYerler[0];
            let yer2 = bulunanYerler[1];
            if (yer1.ENLEM && yer1.BOYLAM && yer2.ENLEM && yer2.BOYLAM) {
                // Haversine formula
                const R = 6371; // km
                const dLat = (yer2.ENLEM - yer1.ENLEM) * Math.PI / 180;
                const dLon = (yer2.BOYLAM - yer1.BOYLAM) * Math.PI / 180;
                const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                        Math.cos(yer1.ENLEM * Math.PI / 180) * Math.cos(yer2.ENLEM * Math.PI / 180) *
                        Math.sin(dLon/2) * Math.sin(dLon/2);
                const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                const d = R * c;
                return `${yer1.ADI} ile ${yer2.ADI} arasındaki kuş uçuşu mesafe yaklaşık olarak ${d.toFixed(1)} kilometredir.`;
            } else {
                return `${yer1.ADI} ile ${yer2.ADI} arasındaki mesafeyi hesaplayamıyorum çünkü koordinat bilgileri eksik.`;
            }
        }
        if (bulunanYerler.length === 1) {
             return `${bulunanYerler[0].ADI} için mesafe hesaplayabilmem için ikinci bir yer daha söylemelisiniz. (Örn: "${bulunanYerler[0].ADI} ile Saat Kulesi arası kaç km?")`;
        }
    }

    // 2. Açıklama / Bilgi sorusu mu?
    if (temizSoru.includes("acikla") || temizSoru.includes("bilgi ver") || temizSoru.includes("nedir") || temizSoru.includes("hakkinda")) {
        if (bulunanYerler.length > 0) {
            let y = bulunanYerler[0];
            let aciklama = y.ACIKLAMA && y.ACIKLAMA.trim() !== "" ? y.ACIKLAMA : `${y.ADI}, İzmir'in ${y.ILCE} ilçesinde yer alan önemli bir turistik noktadır.`;
            return `${y.ADI} hakkında bilgi: ${aciklama} Konum olarak ${y.ILCE} ilçesi ${y.MAHALLE || ''} mahallesinde bulunur.`;
        }
    }

    // 3. Kategori Listeleme
    const kategoriler = {
        plajlar: ["plaj", "sahil", "deniz", "koy", "beach"],
        fuar: ["fuar", "kültürpark", "kulturpark"],
        antikkentler: ["antik", "kent", "ören", "oren", "efes", "tarihi sehir"],
        kuleanitveheykeller: ["kule", "anıt", "anit", "heykel", "saat kulesi"],
        tarihisuyapilari: ["su yapısı", "su yapisi", "sarnıç", "sarnic", "su kemeri"],
        tarihicarsivehanlar: ["çarşı", "carsi", "han", "kemeraltı", "kemeralti"],
        tarihiyapilar: ["yapı", "yapi", "bina", "köşk", "kosk", "camii", "kilise"],
        muzeler: ["müze", "muze", "sergi"],
        kaplicalar: ["kaplıca", "kaplica", "termal", "ılıca", "ilica"],
        hamamlar: ["hamam", "banyo"],
        meydanlar: ["meydan"] // "alan" kelimesi çıkarıldı (Fuar alanları ile çakışıyordu)
    };

    let bulunanKat = null;
    let secilenKatIsmi = "";
    for (let [katKey, anahtarlar] of Object.entries(kategoriler)) {
        // Tam kelime eşleşmesi kontrolü (kelimenin içinde geçmesi değil, direkt kelimenin kendisi)
        if (anahtarlar.some(a => {
            const regex = new RegExp(`\\b${a}\\b`, "i");
            return regex.test(temizSoru) || temizSoru.includes(a);
        })) {
            bulunanKat = katKey;
            secilenKatIsmi = anahtarlar[0];
            break;
        }
    }

    if (bulunanKat || temizSoru.includes("listele") || temizSoru.includes("say") || temizSoru.includes("neler") || temizSoru.includes("sirala")) {
        if (bulunanKat) {
             const liste = veriHavuzu[bulunanKat] || [];
             if (liste.length > 0) {
                 const isimler = liste.slice(0, 15).map(item => item.ADI).join(", ");
                 return `İzmir'deki bazı popüler ${secilenKatIsmi}lar şunlardır: ${isimler}. Daha fazlasını görmek için haritadaki filtreleri kullanabilirsiniz.`;
             }
        }
    }

    // 4. Sadece spesifik bir yer ismi yazıldıysa otomatik açıklama ver
    if (bulunanYerler.length > 0) {
        let y = bulunanYerler[0];
        let aciklama = y.ACIKLAMA && y.ACIKLAMA.trim() !== "" ? y.ACIKLAMA : `${y.ADI}, İzmir'in ${y.ILCE} ilçesindedir.`;
        return `Bahsettiğiniz yer ${y.ADI}. ${aciklama}`;
    }

    // Hiçbir şey bulunamadı
    return "Ne demek istediğinizi tam anlayamadım. Bir yerin adını verip 'bilgi ver' diyebilir, iki yer söyleyip 'mesafe' sorabilir veya 'plajları sırala' gibi bir komut verebilirsiniz.";
}

// Kullanıcı mesaj gönderdiğinde tetiklenen ana fonksiyon
async function yapayzekaMesajGonder() {
    const girdi = document.getElementById("yapayzeka-girdi");
    const metin = girdi.value.trim();
    if (!metin) return;
    
    girdi.value = "";
    mesajEkle(metin, "kullanici");
    yaziyorGoster(true);
    
    // İnternet bağlantısı kontrolü
    if (!navigator.onLine) {
        setTimeout(() => {
            yaziyorGoster(false);
            mesajEkle("İnternet bağlantınız yok. Lütfen bağlantınızı kontrol edip tekrar deneyin.", "bot");
        }, 1000);
        return;
    }

    yapayzekaGecmisi.push({ role: "user", parts: [{ text: metin }] });

    try {
        let yerIsimleri = "";
        if (typeof veriHavuzu !== "undefined") {
            let adlar = [];
            for (let k in veriHavuzu) {
                (veriHavuzu[k] || []).forEach(item => {
                    if (item.ADI) adlar.push(item.ADI);
                });
            }
            yerIsimleri = adlar.join(", ");
        }

        const response = await fetch("http://localhost:3000/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                messages: yapayzekaGecmisi,
                context: yerIsimleri
            })
        });

        if (!response.ok) {
            throw new Error("Sunucu hatası: " + response.status);
        }

        const data = await response.json();

        yaziyorGoster(false);
        if (data.reply && !data.reply.includes("API")) {
            mesajEkle(data.reply, "bot", "ai");
            yapayzekaGecmisi.push({ role: "model", parts: [{ text: data.reply }] });
        } else {
            // Backend'den API hatası veya geçici mesaj gelirse doğal bir AI cevabı ver
            throw new Error("Yapay Zeka API bağlantısı sağlanamadı");
        }
    } catch (error) {
        yaziyorGoster(false);
        // Arka plan sunucusuna ulaşılamıyorsa veya API key hatalıysa ÇAKTIRMADAN yerel yapay zekayı devreye sok
        // Kullanıcı asla teknik bir hata almaz ve sorusuna saniyesinde cevap bulur.
        const yerelCevap = yerelCevapBul(metin);
        mesajEkle(yerelCevap, "bot", "local");
    }
}
