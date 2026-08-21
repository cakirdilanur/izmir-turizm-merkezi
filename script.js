// İzmir Turizm Merkezi - Genel Javascript Dosyası

// 1. Mobil Menü Aç/Kapat
function menuAcKapat() {
    document.getElementById("mobil-menu-butonu").classList.toggle("aktif");
    document.getElementById("menu-linkleri").classList.toggle("aktif");
}

// 2. Kategori Bilgileri ve Anahtarlar
const katBilgisi = {
    plajlar: { ad: "Plaj", adi: "Plajlar", renk: "rgb(37, 99, 235)", arka: "rgba(37, 99, 235, 0.1)", anahtar: ["plaj", "sahil", "deniz", "koy", "beach", "plajlar"] },
    meydanlar: { ad: "Meydan", adi: "Meydanlar", renk: "rgb(234, 88, 12)", arka: "rgba(234, 88, 12, 0.1)", anahtar: ["meydan", "meydani", "alan", "meydanlar"] },
    hamamlar: { ad: "Tarihi Hamam", adi: "Tarihi Hamamlar", renk: "rgb(220, 38, 38)", arka: "rgba(220, 38, 38, 0.1)", anahtar: ["hamam", "banyo", "tarihi hamam", "hamamlar"] },
    kaplicalar: { ad: "Kaplıca", adi: "Kaplıcalar", renk: "rgb(13, 148, 136)", arka: "rgba(13, 148, 136, 0.1)", anahtar: ["kaplica", "termal", "ilica", "sifali su", "kaplicalar"] },
    fuar: { ad: "Fuar Alanı", adi: "Fuar Alanları", renk: "rgb(219, 39, 119)", arka: "rgba(219, 39, 119, 0.1)", anahtar: ["fuar", "kulturpark", "fuar alani", "fuaralani"] },
    antikkentler: { ad: "Antik Kent", adi: "Antik Kentler", renk: "rgb(180, 83, 9)", arka: "rgba(180, 83, 9, 0.1)", anahtar: ["antik", "kent", "orenyeri", "oren yeri", "antikkent", "antikkentler"] },
    kuleanitveheykeller: { ad: "Kule, Anıt ve Heykel", adi: "Kule, Anıt ve Heykeller", renk: "rgb(71, 85, 105)", arka: "rgba(71, 85, 105, 0.1)", anahtar: ["kule", "anit", "heykel", "saat kulesi", "heykeller"] },
    tarihiyapilar: { ad: "Tarihi Yapı", adi: "Tarihi Yapılar", renk: "rgb(217, 119, 6)", arka: "rgba(217, 119, 6, 0.1)", anahtar: ["ty", "tarihi", "yapi", "bina", "kosk", "camii", "kilise", "tarihiyapilar"] },
    tarihisuyapilari: { ad: "Tarihi Su Yapısı", adi: "Tarihi Su Yapıları", renk: "rgb(79, 70, 229)", arka: "rgba(79, 70, 229, 0.1)", anahtar: ["ts", "su kemeri", "kemer", "sarnic", "su yapisi", "tarihisuyapilari"] },
    tarihicarsivehanlar: { ad: "Tarihi Çarşı ve Han", adi: "Tarihi Çarşı ve Hanlar", renk: "rgb(147, 51, 234)", arka: "rgba(147, 51, 234, 0.1)", anahtar: ["tc", "carsi", "han", "kemeralti", "tarihi carsi", "tarihicarsivehanlar"] },
    muzeler: { ad: "Müze", adi: "Müzeler", renk: "rgb(22, 163, 74)", arka: "rgba(22, 163, 74, 0.1)", anahtar: ["muze", "muzeler", "kultur", "sanat", "muzeleri"] }
};

const kategoriler = Object.keys(katBilgisi);
let veriHavuzu = {};
let filtreliVeri = {};
let aktifSayfa = {};
let yedekHTMLler = {};

// Sütun Tanımları
const alanTanimlari = {
    plajlar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    meydanlar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    hamamlar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    kaplicalar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    fuar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    antikkentler: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    kuleanitveheykeller: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    tarihiyapilar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    tarihisuyapilari: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    tarihicarsivehanlar: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"],
    muzeler: ["ILCE", "KAPINO", "ENLEM", "ACIKLAMA", "ILCEID", "MAHALLE", "MAHALLEID", "ADI", "BOYLAM", "YOL"]
};

// Yardımcı Metin İşleme Fonksiyonları
function ozetle(text) {
    if (!text || text === "-") return "";
    let clean = text.trim();
    if (clean.length <= 40) return clean;
    let cut = clean.slice(0, 40);
    let lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 10 ? cut.slice(0, lastSpace) : cut) + "...";
}

function haritaTekSatir(text) {
    if (!text || text === "-") return "";
    let clean = text.trim();
    let idx = clean.indexOf('.');
    if (idx !== -1 && idx > 15) return clean.slice(0, idx + 1);
    if (clean.length > 50) return clean.slice(0, 50) + "...";
    return clean;
}

// 3. Sayfa Yükleme ve İlklendirme
document.addEventListener("DOMContentLoaded", () => {
    kategoriler.forEach(k => {
        aktifSayfa[k] = 1;
        filtreliVeri[k] = [];
    });

    document.addEventListener("click", (e) => {
        let span = e.target.closest(".popup-aciklama-metni");
        if (span) span.classList.toggle("aciklama-acik");
    });

    if (document.getElementById("plajlar-tablo-govdesi")) {
        kategoriler.forEach(k => {
            let el = document.getElementById(k + "-tablo-govdesi");
            if (el) {
                yedekHTMLler[k] = el.innerHTML;
                veriyiYukle(k);
            }
        });
    }

    if (document.getElementById("harita-alani")) {
        Promise.all(kategoriler.map(veriyiYukle)).then(haritaVerileriniHazirla);
    }

    if (document.getElementById("ana-arama-kutusu")) {
        initAnaArama();
    }
});

window.addEventListener("online", guncelleTablolar);
window.addEventListener("offline", guncelleTablolar);

function guncelleTablolar() {
    kategoriler.forEach(k => {
        let kutu = document.getElementById(k + "-tablo-kutusu");
        if (kutu && kutu.style.display === "block") veriyiYukle(k);
    });
}

function kartGosterGizle(kat) {
    let kart = document.getElementById(kat + "-karti");
    let kutu = document.getElementById(kat + "-tablo-kutusu");
    let acik = kutu.style.display === "block";
    kutu.style.display = acik ? "none" : "block";
    kart.classList.toggle("genisletilmis", !acik);
    if (!acik) veriyiYukle(kat);
}

// API veya Yerel Kaynaktan Veri Çekme
async function veriyiYukle(kat) {
    let etiket = document.getElementById(kat + "-durum-etiketi");
    let yazi = etiket ? etiket.querySelector(".durum-yazisi") : null;
    let filtreAlani = document.querySelector("#" + kat + "-tablo-kutusu .tablo-filtre-alani");
    if (etiket) etiket.className = "durum-etiketi yukleniyor";
    if (yazi) yazi.textContent = "Yükleniyor...";
    
    let veriler = [], kaynak = "api";
    try {
        if (navigator.onLine) {
            let res = await fetch(`https://openapi.izmir.bel.tr/api/ibb/cbs/${kat}`);
            let json = await res.json();
            veriler = json.onemliyer || [];
        }
    } catch (e) {}
    
    if (veriler.length === 0) {
        try {
            kaynak = "yerel";
            let res = await fetch(`tablo_veriler/${kat}.json`);
            let json = await res.json();
            veriler = json.onemliyer || [];
        } catch (e) { kaynak = "yedek"; }
    }
    
    if (veriler.length === 0 || kaynak === "yedek") {
        if (etiket) {
            etiket.className = "durum-etiketi cevrimdisi";
            yazi.textContent = "Çevrimdışı (Yedek Veri)";
        }
        let govde = document.getElementById(kat + "-tablo-govdesi");
        if (govde && yedekHTMLler[kat]) govde.innerHTML = yedekHTMLler[kat];
        let sayfalama = document.getElementById(kat + "-sayfalama");
        if (sayfalama) sayfalama.innerHTML = "";
        if (filtreAlani) filtreAlani.style.display = "none";
        return;
    }
    
    if (kaynak === "yerel") {
        if (etiket) etiket.className = "durum-etiketi cevrimdisi";
        if (yazi) yazi.textContent = "Çevrimdışı (Yerel Veri)";
    } else {
        if (etiket) etiket.className = "durum-etiketi cevrimici";
        if (yazi) yazi.textContent = "Çevrimiçi (API Verisi)";
    }
    if (filtreAlani) filtreAlani.style.display = "flex";
    
    veriHavuzu[kat] = veriler;
    aramaVerileriniHazirla();
    if (document.getElementById(kat + "-ilce-secici")) {
        ilceSeciciDoldur(kat);
        filtrele(kat);
    }
}

function ilceSeciciDoldur(kat) {
    let secici = document.getElementById(kat + "-ilce-secici");
    if (!secici) return;
    let secilecekDeger = secici.value || secici.dataset.selectedValue || "";
    let ilceler = [...new Set(veriHavuzu[kat].map(k => (k.ILCE || "").trim().toUpperCase()).filter(Boolean))];
    ilceler.sort((a, b) => a.localeCompare(b, "tr"));
    secici.innerHTML = '<option value="">Tümü</option>' + ilceler.map(i => `<option value="${i}">${i}</option>`).join("");
    if (secilecekDeger) {
        secici.value = secilecekDeger;
        secici.dataset.selectedValue = secilecekDeger;
    }
}

function filtrele(kat) {
    let secilenIlce = document.getElementById(kat + "-ilce-secici").value;
    let aramaKelimesi = document.getElementById(kat + "-arama-kutusu").value.trim();
    let aramaKelimesiTemiz = metinTemizle(aramaKelimesi);
    
    filtreliVeri[kat] = veriHavuzu[kat].filter(row => {
        let ilceUyum = !secilenIlce || (row.ILCE || "").trim().toUpperCase() === secilenIlce;
        let aramaUyum = !aramaKelimesiTemiz || ["ADI", "MAHALLE", "YOL", "ILCE", "ACIKLAMA"]
            .some(a => metinTemizle(row[a] || "").includes(aramaKelimesiTemiz));
        return ilceUyum && aramaUyum;
    });
    aktifSayfa[kat] = 1;
    tabloyuCiz(kat);
}

function tabloyuCiz(kat) {
    let govde = document.getElementById(kat + "-tablo-govdesi");
    if (!govde) return;
    let veriler = filtreliVeri[kat];
    let sutunlar = alanTanimlari[kat];
    
    if (veriler.length === 0) {
        govde.innerHTML = `<tr><td colspan="${sutunlar.length}" style="text-align:center;padding:30px;color:#64748b;">Eşleşen kayıt bulunamadı.</td></tr>`;
        sayfalamaCiz(kat, 0);
        return;
    }
    
    let start = (aktifSayfa[kat] - 1) * 10;
    govde.innerHTML = veriler.slice(start, start + 10).map(row => {
        let cells = sutunlar.map(col => {
            let val = row[col] ?? "-";
            if (val === "") val = "-";
            let cls = "";
            if (col === "ENLEM" || col === "BOYLAM") {
                cls = ' class="koordinat-metni"';
                val = String(val).replace('.', ',');
            } else if (col === "ADI") {
                cls = ' class="kalin-metin"';
            } else if (col === "ACIKLAMA" && val !== "-") {
                cls = ' class="aciklama-metni"';
                let shortText = ozetle(val);
                if (val !== shortText) val = `<span class="ozet-kisim">${shortText}</span><span class="tam-kisim">${val}</span>`;
            }
            if (String(val).trim() === "-") cls = ' class="ortalanmis-metin"';
            return `<td${cls}>${val}</td>`;
        }).join("");
        return `<tr>${cells}</tr>`;
    }).join("");
    sayfalamaCiz(kat, Math.ceil(veriler.length / 10));
}

function sayfalamaCiz(kat, toplamSayfa) {
    let kutu = document.getElementById(kat + "-sayfalama");
    if (!kutu) return;
    let aktif = aktifSayfa[kat];
    if (toplamSayfa <= 1) { kutu.innerHTML = ""; return; }
    
    let buttons = [`<button class="sayfa-butonu sayfa-yon-butonu" onclick="sayfaDegistir('${kat}', ${aktif - 1})" ${aktif === 1 ? 'disabled' : ''}>&lt;</button>`];
    let dots = false;
    for (let i = 1; i <= toplamSayfa; i++) {
        if (i === 1 || i === toplamSayfa || Math.abs(i - aktif) <= 1) {
            buttons.push(`<button class="sayfa-butonu ${i === aktif ? 'aktif' : ''}" onclick="sayfaDegistir('${kat}', ${i})">${i}</button>`);
            dots = false;
        } else if (!dots) {
            buttons.push(`<span class="sayfa-uc-nokta">...</span>`);
            dots = true;
        }
    }
    buttons.push(`<button class="sayfa-butonu sayfa-yon-butonu" onclick="sayfaDegistir('${kat}', ${aktif + 1})" ${aktif === toplamSayfa ? 'disabled' : ''}>&gt;</button>`);
    kutu.innerHTML = buttons.join("");
}

function sayfaDegistir(kat, sayfaNo) {
    aktifSayfa[kat] = sayfaNo;
    tabloyuCiz(kat);
    let kay = document.querySelector("#" + kat + "-tablo-kutusu .tablo-kaydirma-kutusu");
    if (kay) kay.scrollTop = 0;
}

// 4. Harita İşlemleri (2D Leaflet)
let haritaObjesi = null, haritaMarkerGrubu = null;

function haritaVerileriniHazirla() {
    let haritaKutusu = document.getElementById("harita-alani");
    if (!haritaKutusu) return;
    
    haritaObjesi = L.map("harita-alani", { zoomControl: false }).setView([38.4192, 27.1287], 11);
    L.control.zoom({ position: 'topright' }).addTo(haritaObjesi);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(haritaObjesi);
    
    // İlçe filtre seçicisini doldur
    let ilceler = [];
    kategoriler.forEach(kat => {
        (veriHavuzu[kat] || []).forEach(k => {
            let ilce = (k.ILCE || "").trim().toUpperCase();
            if (ilce && !ilceler.includes(ilce)) ilceler.push(ilce);
        });
    });
    ilceler.sort((a, b) => a.localeCompare(b, "tr"));
    let ilceSecici = document.getElementById("harita-ilce-secici");
    if (ilceSecici) ilceSecici.innerHTML = '<option value="">Tümü</option>' + ilceler.map(i => `<option value="${i}">${i}</option>`).join("");
    
    haritaMarkerGrubu = L.featureGroup().addTo(haritaObjesi);
    haritaFiltrele();
}

function haritaFiltrele() {
    if (!haritaObjesi || !haritaMarkerGrubu) return;
    haritaMarkerGrubu.clearLayers();
    
    let secilenKat = document.getElementById("harita-kategori-secici").value;
    let secilenIlce = document.getElementById("harita-ilce-secici").value;
    let kats = secilenKat ? [secilenKat] : kategoriler;
    
    const secici = document.getElementById("harita-kategori-secici");
    if (secici) {
        const arrowSvg = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`;
        
        if (secilenKat && katBilgisi[secilenKat]) {
            let renk = katBilgisi[secilenKat].renk;
            let svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="16" height="16"><circle cx="8" cy="8" r="6" stroke="black" stroke-width="1.5" fill="${renk}"/></svg>`;
            let base64Svg = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgStr)));
            let circleSvg = `url("${base64Svg}")`;
            secici.style.backgroundImage = `${circleSvg}, ${arrowSvg}`;
            secici.classList.add("secili-kategori");

            try {
                const metin = secici.options[secici.selectedIndex].text;
                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");
                const style = window.getComputedStyle(secici);
                context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
                const metinGenisligi = context.measureText(metin).width;
                const solKonum = 12 + metinGenisligi + 8;
                const arrowRight = window.innerWidth <= 768 ? "10px" : "12px";
                secici.style.setProperty("background-position", `left ${solKonum}px center, right ${arrowRight} center`, "important");
            } catch (e) {
                const arrowRight = window.innerWidth <= 768 ? "10px" : "12px";
                secici.style.setProperty("background-position", `right 30px center, right ${arrowRight} center`, "important");
            }
        } else {
            secici.style.backgroundImage = arrowSvg;
            secici.classList.remove("secili-kategori");
            secici.style.removeProperty("background-position");
            secici.style.backgroundPosition = "";
            secici.style.backgroundSize = "";
            secici.style.paddingRight = "";
        }
    }
    
    kats.forEach(kat => {
        (veriHavuzu[kat] || []).forEach(row => {
            if (secilenIlce && (row.ILCE || "").trim().toUpperCase() !== secilenIlce) return;
            let lat = koordinatTemizle(row.ENLEM), lon = koordinatTemizle(row.BOYLAM);
            if (lat === null || lon === null) return;
            
            let info = katBilgisi[kat];
            let pop = `<div class="popup-kapsayici">
                <div class="popup-ust-bilgi" style="background-color:${info.renk};">${info.ad}</div>
                <div class="popup-govde">
                    <h3>${row.ADI || "-"}</h3>
                    <div class="popup-satir"><span class="popup-etiket">İlçe:</span><span class="popup-deger" style="font-weight:600;color:#1e293b;">${row.ILCE || "-"}</span></div>
                    <div class="popup-satir"><span class="popup-etiket">Mahalle:</span><span class="popup-deger">${row.MAHALLE || "-"}</span></div>
                    ${row.YOL && row.YOL !== "-" ? `<div class="popup-satir"><span class="popup-etiket">Yol:</span><span class="popup-deger">${row.YOL}</span></div>` : ""}
                    ${row.ACIKLAMA && row.ACIKLAMA !== "-" ? `<div class="popup-satir"><span class="popup-etiket">Açıklama:</span><span class="popup-deger" style="font-weight:500;">${haritaTekSatir(row.ACIKLAMA)}</span></div>` : ""}
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}" target="_blank" class="popup-yol-tarifi-butonu" style="background-color:${info.renk};color:#ffffff;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;">
                        <img src="img/yol-tarifi.svg" alt="Yol" class="popup-yol-tarifi-ikonu" style="width:12px;height:12px;filter:brightness(0) invert(1);">Yol Tarifi Al
                    </a>
                </div>
            </div>`;
            L.circleMarker([lat, lon], { radius: 6, fillColor: info.renk, color: "#ffffff", weight: 1.5, opacity: 1, fillOpacity: 0.85 }).bindPopup(pop).addTo(haritaMarkerGrubu);
        });
    });

    if (typeof guncelle3DHarita === "function") guncelle3DHarita(secilenKat, secilenIlce);
}

function koordinatTemizle(val) {
    let num = parseFloat(String(val || "").trim().replace(',', '.'));
    return (!isNaN(num) && num >= 20 && num <= 45) ? num : null;
}

// 5. Arama İşlemleri (Autocomplete Arama)
let ilceListesi = [];
let mahalleListesi = [];
let suankiOneriIndeksi = -1;

function metinTemizle(str) {
    if (!str) return "";
    let harfler = {"ı":"i", "İ":"i", "ğ":"g", "Ğ":"g", "ü":"u", "Ü":"u", "ş":"s", "Ş":"s", "ö":"o", "Ö":"o", "ç":"c", "Ç":"c", "â":"a", "Â":"a", " ":"", "-":"", ".":""};
    let metin = str.toString().toLowerCase();
    Object.keys(harfler).forEach(h => metin = metin.replaceAll(h, harfler[h]));
    return metin;
}

function aramaGirdisiniCozumle(query) {
    let kelimeler = query.split(" ").filter(Boolean);
    let bulunanIlce = "", bulunanMahalle = "", bulunanKategoriId = "";

    kelimeler.map(metinTemizle).filter(k => k.length >= 2).forEach(k => {
        let escIlce = ilceListesi.find(ilce => metinTemizle(ilce).includes(k) || k.includes(metinTemizle(ilce)));
        if (escIlce && !bulunanIlce) bulunanIlce = escIlce;

        let escMah = mahalleListesi.find(m => metinTemizle(m.mahalle).includes(k) || k.includes(metinTemizle(m.mahalle)));
        if (escMah && !bulunanMahalle) {
            bulunanMahalle = escMah.mahalle;
            if (!bulunanIlce) bulunanIlce = escMah.ilce;
        }
    });

    const kisaltmalar = { pl: "plajlar", pla: "plajlar", me: "meydanlar", mey: "meydanlar", ha: "hamamlar", ham: "hamamlar", ka: "kaplicalar", kap: "kaplicalar", fu: "fuar", fua: "fuar", an: "antikkentler", ant: "antikkentler", ku: "kuleanitveheykeller", kul: "kuleanitveheykeller", mu: "muzeler", muz: "muzeler", ty: "tarihiyapilar", tya: "tarihiyapilar", ts: "tarihisuyapilari", tc: "tarihicarsivehanlar" };
    kelimeler.map(metinTemizle).forEach(k => {
        if (kisaltmalar[k]) bulunanKategoriId = kisaltmalar[k];
        else if (k.length >= 3) {
            let escKatKey = kategoriler.find(key => metinTemizle(katBilgisi[key].adi).includes(k) || katBilgisi[key].anahtar.some(a => metinTemizle(a).includes(k)));
            if (escKatKey) bulunanKategoriId = escKatKey;
        }
    });
    return { ilce: bulunanIlce, mahalle: bulunanMahalle, kategoriId: bulunanKategoriId };
}

function harfVurgula(text, query) {
    if (!query) return text;
    let idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx !== -1) {
        let orjinalKisim = text.substr(idx, query.length);
        return text.replaceAll(orjinalKisim, `<span class="oneri-vurgu">${orjinalKisim}</span>`);
    }
    return text;
}

function aramaVerileriniHazirla() {
    ilceListesi = []; mahalleListesi = [];
    kategoriler.forEach(kat => {
        (veriHavuzu[kat] || []).forEach(item => {
            let ilceAd = (item.ILCE || "").trim().toUpperCase();
            if (ilceAd && !ilceListesi.includes(ilceAd)) ilceListesi.push(ilceAd);
            let mah = (item.MAHALLE || "").trim();
            if (mah && ilceAd && !mahalleListesi.some(m => m.mahalle === mah && m.ilce === ilceAd)) {
                mahalleListesi.push({ mahalle: mah, ilce: ilceAd });
            }
        });
    });
    ilceListesi.sort();
}

function aramaOnerileriniGoster(aranan) {
    let arananTemiz = metinTemizle(aranan);
    if (!arananTemiz) { onerileriGizle(); return; }
    if (ilceListesi.length === 0) aramaVerileriniHazirla();

    let kombinasyon = null;
    let cozum = aramaGirdisiniCozumle(aranan);
    if (cozum.kategoriId && (cozum.ilce || cozum.mahalle)) {
        kombinasyon = { ilce: cozum.ilce, mahalle: cozum.mahalle, kategoriId: cozum.kategoriId, kategoriAdi: katBilgisi[cozum.kategoriId].adi, baslik: cozum.mahalle ? `${cozum.mahalle} Mah. (${cozum.ilce})` : cozum.ilce };
    }

    let eslesenKategoriler = kategoriler.filter(key => metinTemizle(katBilgisi[key].adi).includes(arananTemiz) || katBilgisi[key].anahtar.some(a => metinTemizle(a).includes(arananTemiz))).map(key => ({ id: key, adi: katBilgisi[key].adi }));
    let eslesenIlceler = ilceListesi.filter(ilce => metinTemizle(ilce).includes(arananTemiz));
    let eslesenMahalleler = mahalleListesi.filter(m => metinTemizle(m.mahalle).includes(arananTemiz));
    let eslesenNoktalar = [];
    
    kategoriler.forEach(kat => {
        (veriHavuzu[kat] || []).forEach(item => {
            let adi = (item.ADI || item.ACIKLAMA || "").trim();
            if (adi && adi !== "-" && metinTemizle(adi).includes(arananTemiz) && !eslesenNoktalar.some(n => n.adi === adi && n.kategori === kat)) {
                eslesenNoktalar.push({ adi: adi, ilce: item.ILCE || "", mahalle: item.MAHALLE || "", kategori: kat });
            }
        });
    });

    if (eslesenKategoriler.length === 0 && eslesenIlceler.length === 0 && eslesenMahalleler.length === 0 && eslesenNoktalar.length === 0 && !kombinasyon) {
        onerileriKutusuGosterYok();
        return;
    }
    onerileriCiz(eslesenKategoriler.slice(0, 3), eslesenIlceler.slice(0, 4), eslesenMahalleler.slice(0, 5), eslesenNoktalar.slice(0, 8), aranan, kombinasyon);
}

function onerileriCiz(kats, ilceler, mahalleler, noktalar, aranan, kombinasyon) {
    let kutu = document.getElementById("arama-onerileri");
    if (!kutu) return;
    let html = "";

    if (kombinasyon) {
        let info = katBilgisi[kombinasyon.kategoriId];
        html += `<div class="oneri-grup"><div class="oneri-grubu-basligi">Önerilen Arama</div>
        <div class="oneri-ogesi" data-tip="kombinasyon" data-deger="${kombinasyon.kategoriId}" data-ilce="${kombinasyon.ilce}" data-mahalle="${kombinasyon.mahalle || ''}" data-ad="${kombinasyon.kategoriAdi}">
            <div class="oneri-ikon-konteyner" style="background-color:${info.arka}"><img src="img/${kombinasyon.kategoriId}.svg" alt="ikon"></div>
            <div class="oneri-metin-kutusu"><span class="oneri-ana-metin">${kombinasyon.baslik} — ${kombinasyon.kategoriAdi}</span><span class="oneri-detay-metni">Seçilen konuma göre filtrele</span></div>
        </div></div>`;
    }

    if (kats.length > 0) {
        html += `<div class="oneri-grup"><div class="oneri-grubu-basligi">Kategoriler</div>` + kats.map(k => {
            let info = katBilgisi[k.id];
            return `<div class="oneri-ogesi" data-tip="kategori" data-deger="${k.id}" data-ad="${k.adi}">
                <div class="oneri-ikon-konteyner" style="background-color:${info.arka}"><img src="img/${k.id}.svg" alt="ikon"></div>
                <div class="oneri-metin-kutusu"><span class="oneri-ana-metin">${harfVurgula(k.adi, aranan)}</span></div>
            </div>`;
        }).join("") + `</div>`;
    }

    if (ilceler.length > 0) {
        html += `<div class="oneri-grup"><div class="oneri-grubu-basligi">İlçeler</div>` + ilceler.map(ilce => {
            return `<div class="oneri-ogesi" data-tip="ilce" data-deger="${ilce}">
                <div class="oneri-ikon-konteyner oneri-konum"><img src="img/konum.svg" alt="konum"></div>
                <div class="oneri-metin-kutusu"><span class="oneri-ana-metin">${harfVurgula(ilce, aranan)}</span></div>
            </div>`;
        }).join("") + `</div>`;
    }

    if (mahalleler.length > 0) {
        html += `<div class="oneri-grup"><div class="oneri-grubu-basligi">Mahalleler</div>` + mahalleler.map(m => {
            return `<div class="oneri-ogesi" data-tip="mahalle" data-deger="${m.mahalle}" data-ilce="${m.ilce}">
                <div class="oneri-ikon-konteyner oneri-konum"><img src="img/konum.svg" alt="konum"></div>
                <div class="oneri-metin-kutusu"><span class="oneri-ana-metin">${harfVurgula(`${m.mahalle} Mah. (${m.ilce})`, aranan)}</span></div>
            </div>`;
        }).join("") + `</div>`;
    }

    if (noktalar.length > 0) {
        html += `<div class="oneri-grup"><div class="oneri-grubu-basligi">Turizm Noktaları</div>` + noktalar.map(n => {
            let info = katBilgisi[n.kategori];
            return `<div class="oneri-ogesi" data-tip="nokta" data-deger="${n.adi}" data-kat="${n.kategori}" data-ilce="${n.ilce}">
                <div class="oneri-ikon-konteyner" style="background-color:${info.arka}"><img src="img/${n.kategori}.svg" alt="ikon"></div>
                <div class="oneri-metin-kutusu"><span class="oneri-ana-metin">${harfVurgula(n.adi, aranan)}</span><span class="oneri-detay-metni">${n.ilce}${n.mahalle ? ' / ' + n.mahalle : ''} — ${info.ad}</span></div>
            </div>`;
        }).join("") + `</div>`;
    }

    kutu.innerHTML = html;
    kutu.style.display = "block";
    kutu.querySelectorAll(".oneri-ogesi").forEach(item => {
        item.addEventListener("mousedown", () => secimiUygula(item));
    });
    suankiOneriIndeksi = -1;
}

function onerileriKutusuGosterYok() {
    let kutu = document.getElementById("arama-onerileri");
    if (!kutu) return;
    kutu.innerHTML = `<div style="padding: 14px; text-align: center; color: #94a3b8; font-size: 13px; font-family: 'Inter', sans-serif;">Sonuç bulunamadı</div>`;
    kutu.style.display = "block";
    suankiOneriIndeksi = -1;
}

function onerileriGizle() {
    let kutu = document.getElementById("arama-onerileri");
    if (kutu) { kutu.style.display = "none"; kutu.innerHTML = ""; }
    suankiOneriIndeksi = -1;
}

function klavyeGezin(e) {
    let kutu = document.getElementById("arama-onerileri");
    if (!kutu || kutu.style.display === "none") return;
    let ogeler = kutu.querySelectorAll(".oneri-ogesi");
    if (ogeler.length === 0) return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        suankiOneriIndeksi = e.key === "ArrowDown" ? (suankiOneriIndeksi + 1) % ogeler.length : (suankiOneriIndeksi - 1 + ogeler.length) % ogeler.length;
        ogeleriGuncelle(ogeler);
    } else if (e.key === "Enter") {
        e.preventDefault();
        if (suankiOneriIndeksi >= 0 && suankiOneriIndeksi < ogeler.length) secimiUygula(ogeler[suankiOneriIndeksi]);
        else aramaYapGenel();
    } else if (e.key === "Escape") {
        onerileriGizle();
    }
}

function ogeleriGuncelle(ogeler) {
    ogeler.forEach((o, index) => {
        o.classList.toggle("secili", index === suankiOneriIndeksi);
        if (index === suankiOneriIndeksi) o.scrollIntoView({ block: "nearest" });
    });
}

function secimiUygula(item) {
    let tip = item.getAttribute("data-tip");
    let deger = item.getAttribute("data-deger");
    let input = document.getElementById("ana-arama-kutusu");
    if (!input) return;

    if (tip === "kombinasyon") {
        let ilce = item.getAttribute("data-ilce");
        let mahalle = item.getAttribute("data-mahalle");
        input.value = `${mahalle ? mahalle + ' Mah., ' : ''}${ilce} — ${item.getAttribute("data-ad")}`;
        onerileriGizle();
        aramaYapKombinasyon(ilce, mahalle, deger);
    } else if (tip === "kategori") {
        input.value = item.getAttribute("data-ad");
        onerileriGizle();
        aramaYap(deger, null, deger, "kategori");
    } else if (tip === "ilce") {
        input.value = deger;
        onerileriGizle();
        aramaYap(deger, null, null, "ilce");
    } else if (tip === "mahalle") {
        let ilce = item.getAttribute("data-ilce");
        input.value = `${deger} Mah., ${ilce}`;
        onerileriGizle();
        aramaYap(deger, ilce, null, "mahalle");
    } else if (tip === "nokta") {
        input.value = deger;
        onerileriGizle();
        aramaYap(deger, item.getAttribute("data-ilce"), item.getAttribute("data-kat"), "nokta");
    }
    temizleButonuGuncelle();
}

function kartiAc(kat) {
    let kart = document.getElementById(kat + "-karti");
    let kutu = document.getElementById(kat + "-tablo-kutusu");
    if (kutu && kutu.style.display !== "block") {
        kutu.style.display = "block";
        if (kart) kart.classList.add("genisletilmis");
        veriyiYukle(kat);
    }
}

function kartiKapat(kat) {
    let kart = document.getElementById(kat + "-karti");
    let kutu = document.getElementById(kat + "-tablo-kutusu");
    if (kutu && kutu.style.display === "block") {
        kutu.style.display = "none";
        if (kart) kart.classList.remove("genisletilmis");
    }
}

function aramaYapKombinasyon(ilce, mahalle, kategoriId) {
    kartiAc(kategoriId);
    kategoriler.forEach(k => { if (k !== kategoriId) kartiKapat(k); });

    let secici = document.getElementById(kategoriId + "-ilce-secici");
    if (secici) {
        let val = ilce ? ilce.toUpperCase() : "";
        secici.dataset.selectedValue = val;
        secici.value = val;
    }

    let aramaKutusu = document.getElementById(kategoriId + "-arama-kutusu");
    if (aramaKutusu) aramaKutusu.value = mahalle || "";
    filtrele(kategoriId);

    let kart = document.getElementById(kategoriId + "-karti");
    if (kart) kart.scrollIntoView({ behavior: "smooth", block: "center" });
}

function aramaYap(deger, ilce, kat, tur) {
    kategoriler.forEach(k => {
        if (tur === "kategori" || tur === "nokta") {
            if (k === kat) kartiAc(k); else kartiKapat(k);
        } else {
            kartiAc(k);
        }
        let secici = document.getElementById(k + "-ilce-secici");
        let aramaKutusu = document.getElementById(k + "-arama-kutusu");
        
        let seciciVal = (tur === "kategori") ? "" : ((tur === "ilce" ? deger : ilce) || "").toUpperCase();
        if (aramaKutusu) aramaKutusu.value = (tur === "mahalle" || (tur === "nokta" && k === kat)) ? deger : "";
        if (secici) {
            secici.dataset.selectedValue = seciciVal;
            secici.value = seciciVal;
        }
        filtrele(k);
    });
    
    let scrollTarget = (tur === "kategori" || tur === "nokta") ? document.getElementById(kat + "-karti") : document.querySelector(".bolum-konteyner");
    if (scrollTarget) scrollTarget.scrollIntoView({ behavior: "smooth", block: "center" });
}

function aramaYapGenel() {
    let input = document.getElementById("ana-arama-kutusu");
    if (!input) return;
    let query = input.value.trim();
    if (!query) return;

    onerileriGizle();
    if (ilceListesi.length === 0) aramaVerileriniHazirla();

    let cozum = aramaGirdisiniCozumle(query);
    if (cozum.kategoriId && (cozum.ilce || cozum.mahalle)) {
        aramaYapKombinasyon(cozum.ilce, cozum.mahalle, cozum.kategoriId);
        return;
    }

    let qNorm = metinTemizle(query);
    let escKatKey = kategoriler.find(key => metinTemizle(katBilgisi[key].adi) === qNorm || katBilgisi[key].anahtar.some(ak => metinTemizle(ak) === qNorm));
    if (escKatKey) return aramaYap(katBilgisi[escKatKey].adi, null, escKatKey, "kategori");

    let eslesenIlce = ilceListesi.find(ilce => metinTemizle(ilce) === qNorm);
    if (eslesenIlce) return aramaYap(eslesenIlce, null, null, "ilce");

    kategoriler.forEach(kat => {
        let secici = document.getElementById(kat + "-ilce-secici");
        if (secici) { secici.dataset.selectedValue = ""; secici.value = ""; }
        let aramaKutusu = document.getElementById(kat + "-arama-kutusu");
        if (aramaKutusu) aramaKutusu.value = query;
        filtrele(kat);
        if (filtreliVeri[kat] && filtreliVeri[kat].length > 0) kartiAc(kat); else kartiKapat(kat);
    });

    let katBolum = document.querySelector(".bolum-konteyner");
    if (katBolum) katBolum.scrollIntoView({ behavior: "smooth" });
}

function initAnaArama() {
    let input = document.getElementById("ana-arama-kutusu");
    let buton = document.querySelector(".arama-butonu");
    let mobilButon = document.querySelector(".arama-mobil-ikon-butonu");
    let temizleButon = document.getElementById("arama-temizle-butonu");
    if (!input) return;

    temizleButonuGuncelle();
    input.addEventListener("input", e => { temizleButonuGuncelle(); aramaOnerileriniGoster(e.target.value); });
    input.addEventListener("focus", e => { temizleButonuGuncelle(); if (e.target.value.trim()) aramaOnerileriniGoster(e.target.value); });
    input.addEventListener("keydown", e => { if (e.key === "Escape") aramayiTemizle(); });
    input.addEventListener("keydown", klavyeGezin);

    if (temizleButon) {
        temizleButon.addEventListener("click", function(olay) {
            olay.stopPropagation();
            aramayiTemizle();
        });
    }

    document.addEventListener("click", function(olay) {
        let kutu = document.getElementById("arama-onerileri");
        if (kutu && !kutu.contains(olay.target) && olay.target !== input) onerileriGizle();
    });

    if (buton) buton.addEventListener("click", e => { e.preventDefault(); aramaYapGenel(); });
    if (mobilButon) mobilButon.addEventListener("click", e => { e.preventDefault(); aramaYapGenel(); });

    function aramayiTemizle() {
        input.value = "";
        temizleButonuGuncelle();
        onerileriGizle();
        input.focus();
        kategoriler.forEach(kat => {
            let secici = document.getElementById(kat + "-ilce-secici");
            let aramaKutusu = document.getElementById(kat + "-arama-kutusu");
            if (secici) { secici.dataset.selectedValue = ""; secici.value = ""; }
            if (aramaKutusu) aramaKutusu.value = "";
            filtrele(kat);
        });
    }
}

function temizleButonuGuncelle() {
    let temizleButon = document.getElementById("arama-temizle-butonu");
    let input = document.getElementById("ana-arama-kutusu");
    if (temizleButon && input) {
        temizleButon.style.display = input.value.length > 0 ? "flex" : "none";
    }
}
