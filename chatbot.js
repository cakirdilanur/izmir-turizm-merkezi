// İzmir Turizm Merkezi - Chatbot Mantığı
const GEMINI_API_KEY = "YOUR_GEMINI_API_KEY";
let chatbotGecmisi = [];

function chatbotAcKapat() {
    const pencere = document.getElementById("chatbot-pencere");
    const buton = document.getElementById("chatbot-buton");
    pencere.classList.toggle("kapali");
    buton.classList.toggle("aktif");
    if (!pencere.classList.contains("kapali")) {
        document.getElementById("chatbot-girdi").focus();
    }
}

function mesajEkle(metin, gonderen) {
    const kutu = document.getElementById("chatbot-mesajlar");
    const mesajDiv = document.createElement("div");
    mesajDiv.className = `chatbot-mesaj ${gonderen}`;
    mesajDiv.innerText = metin;
    kutu.appendChild(mesajDiv);
    kutu.scrollTop = kutu.scrollHeight;
}

function yaziyorGoster(goster) {
    const kutu = document.getElementById("chatbot-mesajlar");
    let indicator = document.getElementById("chatbot-yaziyor");
    
    if (goster) {
        if (indicator) return;
        indicator = document.createElement("div");
        indicator.id = "chatbot-yaziyor";
        indicator.className = "chatbot-mesaj bot yaziyor-balonu";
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

async function geminiSor(soru) {
    const contents = [];
    
    // Geçmişi API formatına dönüştür
    chatbotGecmisi.forEach(msg => {
        contents.push({
            role: msg.role,
            parts: [{ text: msg.text }]
        });
    });
    
    // Güncel soruyu ekle
    contents.push({
        role: "user",
        parts: [{ text: soru }]
    });
    
    const systemInstruction = `Sen İzmir Turizm Merkezi web sitesinin resmi yapay zeka asistanısın.
Kullanıcılara projedeki turistik yerler ve İzmir turizmi hakkında bilgi vermek amacıyla tasarlandın.
Sadece ve sadece bu projede yer alan turizm noktaları, plajlar, meydanlar, tarihi hamamlar, kaplıcalar, fuar alanları, antik kentler, kule/anıt ve heykeller, tarihi yapılar, tarihi su yapıları, tarihi çarşı ve hanlar, müzeler ile ilgili sorulara cevap vermelisin. 

ÇOK ÖNEMLİ KURAL:
Eğer kullanıcı bu proje kapsamının dışında, İzmir turizmi ile tamamen alakasız herhangi bir soru sorursa (örneğin: yazılım/kodlama soruları, yemek tarifleri, genel matematik problemleri, İzmir dışındaki şehirler/ülkeler, kişisel tavsiyeler, felsefi sorular, genel tarih soruları vb.), kesinlikle cevap VERME. Bu soruları doğrudan şu cümleyle reddet:
"Üzgünüm, yalnızca İzmir Turizm Merkezi projesi ve İzmir'in turistik yerleri ile ilgili sorulara cevap verebilirim."
Kesinlikle konu dışı sorulara dolaylı da olsa cevap vermemelisin, projenin sınırları içinde kalmalısın.

Cevaplarını Türkçe, kısa, samimi ve bilgilendirici bir dille yaz.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            contents: contents,
            systemInstruction: {
                parts: [{ text: systemInstruction }]
            }
        })
    });
    
    if (!response.ok) {
        throw new Error("Gemini API error: " + response.statusText);
    }
    
    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!responseText) {
        throw new Error("Empty response from Gemini");
    }
    
    // Geçmişi güncelle
    chatbotGecmisi.push({ role: "user", text: soru });
    chatbotGecmisi.push({ role: "model", text: responseText.trim() });
    
    // Hafızayı son 20 mesajda tut
    if (chatbotGecmisi.length > 20) {
        chatbotGecmisi = chatbotGecmisi.slice(-20);
    }
    
    return responseText.trim();
}

async function chatbotMesajGonder() {
    const girdi = document.getElementById("chatbot-girdi");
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
        yaziyorGoster(false);
        mesajEkle("Üzgünüm, bir bağlantı hatası oluştu. Lütfen tekrar deneyin.", "bot");
    }
}
