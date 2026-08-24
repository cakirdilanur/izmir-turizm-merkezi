const key = process.env.GEMINI_API_KEY;
if (!key) {
    throw new Error("GEMINI_API_KEY ortam değişkeni ayarlanmadı");
}
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${key}`;

async function test() {
    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: "İzmir Saat Kulesi hakkında bilgi ver" }] }],
            tools: [{ googleSearch: {} }]
        })
    });

    console.log("Status:", res.status);
    const data = await res.text();
    console.log("Response:", data.substring(0, 500));
}
test();
