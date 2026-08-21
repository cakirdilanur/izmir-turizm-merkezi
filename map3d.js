// MapLibre GL JS + OpenFreeMap 3D Harita Modülü
let map3DObjesi = null;
let is3DActive = false;

// 3D Kategori Görselleri
const threedImages = {
    plajlar: 'threed.js/img/plaj_3d.png',
    meydanlar: 'threed.js/img/meydanlar_3d.png',
    hamamlar: 'threed.js/img/tarihi_hamamlar_3d.png',
    kaplicalar: 'threed.js/img/kaplicalar_3d.png',
    fuar: 'threed.js/img/fuar_alanlari_3d.png',
    antikkentler: 'threed.js/img/antik_kentler_3d.png',
    kuleanitveheykeller: 'threed.js/img/KuleAnitveHeykeller_3d.png',
    tarihiyapilar: 'threed.js/img/tarihi_yapilar_3d.png',
    tarihisuyapilari: 'threed.js/img/tarihi_su_yapilari_3d.png',
    tarihicarsivehanlar: 'threed.js/img/TarihiCarsiveHanlar._3d.png',
    muzeler: 'threed.js/img/mu%CC%88zeler_3d.png'
};

// Fallback SVG İkonları
const fallbackImages = {
    plajlar: 'img/plajlar.svg',
    meydanlar: 'img/meydanlar.svg',
    hamamlar: 'img/hamamlar.svg',
    kaplicalar: 'img/kaplicalar.svg',
    fuar: 'img/fuar.svg',
    antikkentler: 'img/antikkentler.svg',
    kuleanitveheykeller: 'img/kuleanitveheykeller.svg',
    tarihiyapilar: 'img/tarihiyapilar.svg',
    tarihisuyapilari: 'img/tarihisuyapilari.svg',
    tarihicarsivehanlar: 'img/tarihicarsivehanlar.svg',
    muzeler: 'img/muzeler.svg'
};

// Harita Modu Değiştirme (2 Boyutlu / 3 Boyutlu)
function haritaModuDegistir() {
    const harita2D = document.getElementById('harita-alani');
    const harita3D = document.getElementById('harita-alani-3d');
    const buton = document.getElementById('buton-modu-3d');
    const btnText = buton.querySelector('.btn-metin');

    if (!is3DActive) {
        harita2D.style.display = 'none';
        harita3D.style.display = 'block';
        btnText.textContent = '2 Boyutlu Göster';
        is3DActive = true;

        if (!map3DObjesi) {
            init3DMap();
        } else {
            map3DObjesi.resize();
            map3DObjesi.easeTo({ zoom: 14.5, pitch: 55, bearing: -10, duration: 1000 });
            guncelle3DHarita(document.getElementById("harita-kategori-secici").value, document.getElementById("harita-ilce-secici").value);
        }
    } else {
        harita2D.style.display = 'block';
        harita3D.style.display = 'none';
        btnText.textContent = '3 Boyutlu Göster';
        is3DActive = false;
        
        if (typeof haritaObjesi !== 'undefined' && haritaObjesi) {
            haritaObjesi.invalidateSize();
        }
    }
}

// 3D Haritayı İlklendirme
function init3DMap() {
    if (typeof maplibregl === 'undefined') return;

    map3DObjesi = new maplibregl.Map({
        container: 'harita-alani-3d',
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [27.1287, 38.4192],
        zoom: 14.5,
        minZoom: 9,
        maxZoom: 18,
        pitch: 55,
        bearing: -10,
        maxBounds: [[25.8, 37.4], [28.9, 39.8]]
    });

    map3DObjesi.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: true }), 'top-right');

    map3DObjesi.on('load', () => {
        let sourceId = 'openfreemap';
        if (map3DObjesi.getSource('openmaptiles')) sourceId = 'openmaptiles';
        else if (map3DObjesi.getSource('planet')) sourceId = 'planet';

        if (map3DObjesi.getLayer('building-3d')) {
            map3DObjesi.setLayerZoomRange('building-3d', 13, 24);
            map3DObjesi.setPaintProperty('building-3d', 'fill-extrusion-color', '#cbd5e1');
            map3DObjesi.setPaintProperty('building-3d', 'fill-extrusion-opacity', 0.85);
        } else {
            map3DObjesi.addLayer({
                'id': 'building-3d',
                'source': sourceId,
                'source-layer': 'building',
                'type': 'fill-extrusion',
                'minzoom': 13,
                'paint': {
                    'fill-extrusion-color': '#cbd5e1',
                    'fill-extrusion-height': ['get', 'render_height'],
                    'fill-extrusion-base': ['get', 'render_min_height'],
                    'fill-extrusion-opacity': 0.85
                }
            });
        }

        map3DObjesi.addSource('terrain-source', {
            type: 'raster-dem',
            url: 'https://demotiles.maplibre.org/terrain-tiles/tiles.json',
            tileSize: 256
        });

        map3DObjesi.setTerrain({ source: 'terrain-source', exaggeration: 1.8 });

        // GeoJSON Noktaları Kaynağı
        map3DObjesi.addSource('tourism-points', {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] }
        });

        // 3D Harita Daire Katmanı
        map3DObjesi.addLayer({
            id: 'markers-dots',
            type: 'circle',
            source: 'tourism-points',
            paint: {
                'circle-radius': 6.5,
                'circle-color': ['get', 'color'],
                'circle-stroke-width': 1.5,
                'circle-stroke-color': '#ffffff',
                'circle-pitch-alignment': 'viewport'
            }
        });

        // Tıklama ile Detay Baloncuğu (Popup) Açma
        map3DObjesi.on('click', 'markers-dots', (e) => {
            const coordinates = e.features[0].geometry.coordinates.slice();
            map3DObjesi.easeTo({ center: coordinates, essential: true });
            
            const props = e.features[0].properties;
            const kat = props.category;
            const info = katBilgisi[kat];
            const base64Data = (typeof categoryBase64 !== 'undefined' && categoryBase64[kat]) ? categoryBase64[kat] : threedImages[kat];

            const popHTML = `<div class="popup-kapsayici">
                <div class="popup-ust-bilgi" style="background-color:${info.renk};">${info.ad}</div>
                <div class="popup-gorsel-konteyner" style="width:100%; text-align:center; padding:10px 0; background:#f8fafc; border-bottom:1px solid #e2e8f0; display: flex; align-items: center; justify-content: center;">
                    <img src="${base64Data}" onerror="this.src='${fallbackImages[kat]}'; this.onerror=null;" style="height:90px; width:auto; filter:drop-shadow(0 4px 8px rgba(0,0,0,0.15)); object-fit: contain;" />
                </div>
                <div class="popup-govde">
                    <h3>${props.ADI || "-"}</h3>
                    <div class="popup-satir"><span class="popup-etiket">İlçe:</span><span class="popup-deger" style="font-weight:600;color:#1e293b;">${props.ILCE || "-"}</span></div>
                    <div class="popup-satir"><span class="popup-etiket">Mahalle:</span><span class="popup-deger">${props.MAHALLE || "-"}</span></div>
                    ${props.YOL && props.YOL !== "-" ? `<div class="popup-satir"><span class="popup-etiket">Yol:</span><span class="popup-deger">${props.YOL}</span></div>` : ""}
                    ${props.ACIKLAMA && props.ACIKLAMA !== "-" ? `<div class="popup-satir"><span class="popup-etiket">Açıklama:</span><span class="popup-deger" style="font-weight:500;">${haritaTekSatir(props.ACIKLAMA)}</span></div>` : ""}
                    <a href="https://www.google.com/maps/dir/?api=1&destination=${coordinates[1]},${coordinates[0]}" target="_blank" class="popup-yol-tarifi-butonu" style="background-color:${info.renk};color:#ffffff;display:flex;align-items:center;justify-content:center;gap:6px;text-decoration:none;">
                        <img src="img/yol-tarifi.svg" alt="Yol" class="popup-yol-tarifi-ikonu" style="width:12px;height:12px;filter:brightness(0) invert(1);">Yol Tarifi Al
                    </a>
                </div>
            </div>`;

            new maplibregl.Popup({ offset: [0, -5] })
                .setLngLat(coordinates)
                .setHTML(popHTML)
                .addTo(map3DObjesi);
        });

        // İşaretçiye gelindiğinde imleç değiştirme
        map3DObjesi.on('mouseenter', 'markers-dots', () => { map3DObjesi.getCanvas().style.cursor = 'pointer'; });
        map3DObjesi.on('mouseleave', 'markers-dots', () => { map3DObjesi.getCanvas().style.cursor = ''; });

        guncelle3DHarita(document.getElementById("harita-kategori-secici").value, document.getElementById("harita-ilce-secici").value);
    });
}

// 3D Haritadaki Noktaları Güncelleme
function guncelle3DHarita(secilenKat, secilenIlce) {
    if (!map3DObjesi) return;
    const source = map3DObjesi.getSource('tourism-points');
    if (!source) return;

    const kats = secilenKat ? [secilenKat] : kategoriler;
    const features = [];

    kats.forEach(kat => {
        (veriHavuzu[kat] || []).forEach(row => {
            if (secilenIlce && (row.ILCE || "").trim().toUpperCase() !== secilenIlce) return;

            const lat = koordinatTemizle(row.ENLEM);
            const lon = koordinatTemizle(row.BOYLAM);
            if (lat === null || lon === null) return;

            const info = katBilgisi[kat];

            features.push({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: [lon, lat] },
                properties: {
                    category: kat,
                    color: info.renk,
                    ADI: row.ADI || "-",
                    ILCE: row.ILCE || "-",
                    MAHALLE: row.MAHALLE || "-",
                    YOL: row.YOL || "-",
                    ACIKLAMA: row.ACIKLAMA || "-"
                }
            });
        });
    });

    source.setData({ type: 'FeatureCollection', features: features });
}
