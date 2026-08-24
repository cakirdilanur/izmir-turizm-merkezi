const fs = require('fs');
const code = fs.readFileSync('chatbot.js', 'utf8');
const fnCode = code.match(/function metniTemizle[\s\S]*?function yerelCevapBul[\s\S]*?return "İzmir turizmi.*?;[\s]*\n}/)[0];

eval(fnCode);

console.log("Q1:", yerelCevapBul("Üç Fidan Anıtı bilgi ver"));
console.log("Q2:", yerelCevapBul("Üç Fidan Anıtı hakkında bilgi ver"));
