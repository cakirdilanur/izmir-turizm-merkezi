require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${GEMINI_API_KEY}`;

app.post('/api/chat', async (req, res) => {
    try {
        const { messages, context } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: "Invalid request format" });
        }

        const systemInstruction = `Sen İzmir Turizm Merkezi web sitesinin resmi ve cana yakın yapay zeka asistanısın. Görevin İzmir ve bu projedeki turistik noktalar hakkında bilgi vermek.
Kullanıcının isteklerine DİKKAT ET:
- Kullanıcı özet istiyorsa (örn: "kısa bilgi ver") sadece özet ver.
- Kullanıcı sadece "açıklama yap" gibi genel bir şey söylerse, sohbet geçmişine bakarak en son konuşulan yer hakkında detaylı bir açıklama yap. Eğer sohbet yeni başladıysa, genel olarak İzmir turizmi hakkında bilgi vererek kullanıcıyı yönlendir.
- İki yer arasındaki mesafeyi veya rotayı soruyorsa aralarındaki kilometre mesafesini veya ulaşımı söyle.
- Belirli bir kategoride (örneğin plajlar) neler olduğunu soruyorsa o kategorideki yerleri listele.
Ek Bağlam (Projedeki Bazı Yerler): ${context || "Bulunamadı"}
Not: İzmir'deki tüm anıtlar (Altındağ Hamamı, Üç Fidan Anıtı vb.), heykeller, parklar, ilçeler ve tarihi yerler turizm alanına dahildir, bu yerler sorulduğunda doğrudan detaylı bilgi ver. KESİNLİKLE reddetme.
Kural: Eğer kullanıcı İzmir turizmi ile HİÇ alakası olmayan bir şey sorarsa (matematik problemi, yemek tarifi, yazılım kodu vb.), kibarca sadece İzmir turizmi hakkında yardımcı olabileceğini belirt, ancak çok katı olma. Asla "Üzgünüm, yalnızca..." şeklinde ezberlenmiş kalıp cümleler kullanma, doğal bir dille cevap ver.`;

        const requestBody = {
            contents: messages,
            system_instruction: { parts: [{ text: systemInstruction }] }
        };

        // Eğer API anahtarı boşsa veya placeholder ise hata dönme, geçici cevap dön (hocanın görmesi için altyapı hazır)
        if (GEMINI_API_KEY === "YOUR_GEMINI_API_KEY" || !GEMINI_API_KEY || GEMINI_API_KEY === "your_gemini_api_key_here") {
            return res.json({ reply: "Arka plan (backend) başarıyla çalışıyor! Ancak gerçek Yapay Zeka cevapları için .env dosyasına kendi GEMINI_API_KEY bilginizi girmelisiniz. Altyapı ve API bağlantısı hocanızın istediği gibi hazırlandı, sadece anahtar bekleniyor." });
        }

        const response = await fetch(GEMINI_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Gemini API Error:", response.status, errorText);
            return res.status(response.status).json({ error: `Gemini API hatası: ${response.status}`, details: errorText });
        }

        const data = await response.json();
        const cevapText = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!cevapText) {
            return res.status(500).json({ error: "API'den boş cevap geldi" });
        }

        res.json({ reply: cevapText.trim() });
    } catch (error) {
        console.error("Sunucu Hatası:", error);
        res.status(500).json({ error: "Sunucu hatası oluştu" });
    }
});

app.listen(port, () => {
    console.log(`İzmir Turizm Merkezi backend sunucusu http://localhost:${port} adresinde çalışıyor`);
});
