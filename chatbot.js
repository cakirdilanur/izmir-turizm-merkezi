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
function mesajEkle(metin, gonderici) {
    const kutu = document.getElementById("yapayzeka-mesajlar");
    const mesajDiv = document.createElement("div");
    mesajDiv.className = `yapayzeka-mesaj ${gonderici}`;
    mesajDiv.innerText = metin;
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

// API çalışmazsa kullanılacak yerel akıllı cevap motoru (Fallback)
function yerelCevapBul(soru) {
    const temizSoru = metniTemizle(soru);
    
    // Konu dışı filtreleme kelimeleri
    const yasakliKelimeler = ["yemek tarifi", "tarif", "kod yaz", "python", "javascript", "matematik", "felsefe", "hava durumu", "istanbul", "ankara", "nasil yazilir"];
    for (let kelime of yasakliKelimeler) {
        if (temizSoru.includes(kelime)) {
            return "Üzgünüm, yalnızca İzmir Turizm Merkezi projesi ve İzmir'in turistik yerleri ile ilgili sorulara cevap verebilirim.";
        }
    }

    // Selamlaşma
    if (temizSoru.includes("merhaba") || temizSoru.includes("selam") || temizSoru.includes("hey")) {
        return "Merhaba! İzmir Turizm Rehberi yapay zeka asistanıyım. Bana İzmir'deki plajlar, müzeler, antik kentler veya gezilecek yerler hakkında soru sorabilirsiniz.";
    }

    // Kategori anahtarları
    const kategoriler = {
        plajlar: ["plaj", "sahil", "deniz", "koy", "beach"],
        meydanlar: ["meydan", "alan"],
        hamamlar: ["hamam", "banyo"],
        kaplicalar: ["kaplica", "termal", "ilica"],
        fuar: ["fuar", "kulturpark"],
        antikkentler: ["antik", "kent", "orenyeri", "tarihi sehir"],
        kuleanitveheykeller: ["kule", "anit", "heykel", "saat kulesi"],
        tarihiyapilar: ["yapi", "bina", "kosk", "camii", "kilise", "tarihi yer"],
        tarihisuyapilari: ["su yapisi", "su kemeri", "sarnic", "kemer"],
        tarihicarsivehanlar: ["carsi", "han", "kemeralti"],
        muzeler: ["muze", "sergi"]
    };

    // İlçeler listesi (İzmir'in 30 ilçesi)
    const ilceler = ["aliaga", "balcova", "bayindir", "bayrakli", "bergama", "beydag", "bornova", "buca", "cesme", "cigli", "dikili", "foca", "gaziemir", "guzelbahce", "karabaglar", "karaburun", "karsiyaka", "kemalpasa", "kinik", "kiraz", "konak", "menderes", "menemen", "narlidere", "odemis", "seferihisar", "selcuk", "tire", "torbali", "urla"];
    
    let bulunanKat = null;
    for (let [katKey, anahtarlar] of Object.entries(kategoriler)) {
        if (anahtarlar.some(a => temizSoru.includes(a))) {
            bulunanKat = katKey;
            break;
        }
    }

    let bulunanIlce = null;
    for (let ilce of ilceler) {
        if (temizSoru.includes(ilce)) {
            bulunanIlce = ilce;
            break;
        }
    }

    // Projedeki veritabanı (global veriHavuzu nesnesi) yüklendiyse kullan
    if (typeof veriHavuzu !== "undefined" && Object.keys(veriHavuzu).length > 0) {
        // Hem kategori hem ilçe arandıysa
        if (bulunanKat && bulunanIlce) {
            const liste = (veriHavuzu[bulunanKat] || []).filter(item => metniTemizle(item.ILCE).includes(bulunanIlce));
            if (liste.length > 0) {
                const isimler = liste.map(item => item.ADI).join(", ");
                return `${bulunanIlce.toUpperCase()} ilçesindeki aradığınız yerler şunlardır: ${isimler}.`;
            }
        }
        
        // Sadece ilçe sorulduysa
        if (bulunanIlce) {
            let bulunanlar = [];
            for (let katKey of Object.keys(veriHavuzu)) {
                const liste = (veriHavuzu[katKey] || []).filter(item => metniTemizle(item.ILCE).includes(bulunanIlce));
                if (liste.length > 0) {
                    bulunanlar.push(...liste.map(item => item.ADI));
                }
            }
            if (bulunanlar.length > 0) {
                return `${bulunanIlce.toUpperCase()} ilçesinde şu turistik noktaları gezebilirsiniz: ${bulunanlar.slice(0, 10).join(", ")}.`;
            }
        }

        // Sadece kategori sorulduysa
        if (bulunanKat) {
            const liste = veriHavuzu[bulunanKat] || [];
            if (liste.length > 0) {
                const ornekler = liste.slice(0, 8).map(item => `${item.ADI} (${item.ILCE})`).join(", ");
                return `İzmir'de bulunan bazı turistik noktalar şunlardır: ${ornekler}. Daha fazlasını haritada filtreleyerek görebilirsiniz!`;
            }
        }
    }

    // Genel eşleşmeme durumu
    return "İzmir turizmi ve projemizde yer alan plajlar, müzeler, tarihi hanlar gibi yerler hakkında bilgi verebilirim. Lütfen sorunuzu daha net veya İzmir ile alakalı olacak şekilde yazın.";
}

// Backend'deki API'sine soru sorma
async function geminiSor(soru) {
    const contents = [];
    yapayzekaGecmisi.forEach(msg => {
        contents.push({ role: msg.role, parts: [{ text: msg.text }] });
    });
    contents.push({ role: "user", parts: [{ text: soru }] });
    
    // Veritabanındaki yerleri bağlam olarak al
    let baglam = "";
    if (typeof veriHavuzu !== "undefined" && Object.keys(veriHavuzu).length > 0) {
        let tumYerler = [];
        for (let k in veriHavuzu) {
            (veriHavuzu[k] || []).forEach(item => {
                if (item.ADI) tumYerler.push(item.ADI);
            });
        }
        baglam = "Projedeki bazı yerler: " + tumYerler.slice(0, 50).join(", ");
    }

    const response = await fetch(`http://localhost:3000/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            messages: contents,
            context: baglam
        })
    });

    if (!response.ok) throw new Error("Backend API hatası");

    const data = await response.json();
    if (data.error) throw new Error(data.error);

    const cevapText = data.reply;
    if (!cevapText) throw new Error("Boş cevap");

    yapayzekaGecmisi.push({ role: "user", text: soru });
    yapayzekaGecmisi.push({ role: "model", text: cevapText.trim() });
    
    if (yapayzekaGecmisi.length > 20) yapayzekaGecmisi = yapayzekaGecmisi.slice(-20);
    return cevapText.trim();
}

// Kullanıcı mesaj gönderdiğinde tetiklenen ana fonksiyon
async function yapayzekaMesajGonder() {
    // İnternet bağlantısı kontrolü
    if (!navigator.onLine) {
        mesajEkle("⚠️ İnternet bağlantınız yok, lütfen bağlantınızı kontrol edin.", "bot");
        return;
    }

    const girdi = document.getElementById("yapayzeka-girdi");
    const metin = girdi.value.trim();
    if (!metin) return;
    
    girdi.value = "";
    mesajEkle(metin, "kullanici");
    yaziyorGoster(true);
    
    try {
        const cevap = await geminiSor(metin);
        yaziyorGoster(false);
        mesajEkle(cevap, "bot");
    } catch (err) {
        console.error(err);
        // API hatası durumunda da yerel arama motorunu devreye sok
        const yerelCevap = yerelCevapBul(metin);
        yaziyorGoster(false);
        mesajEkle(yerelCevap, "bot");
    }
}
