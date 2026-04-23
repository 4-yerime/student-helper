const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require("fs");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeImageAndGenerateCards(imagePath) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const imageData = fs.readFileSync(imagePath);
  const base64 = imageData.toString("base64");
  const ext = imagePath.split(".").pop().toLowerCase();
  const mimeType = ext === "png" ? "image/png" : "image/jpeg";

  const prompt = `Bu görüntü bir ders notu veya slayttır. Lütfen:
1. Görseldeki tüm konu başlıklarını ve içerikleri analiz et
2. Bu içerikten öğrencilerin tekrar yapabileceği soru-cevap kartları oluştur
3. Her kart için bir konu başlığı belirle

Yanıtı SADECE şu JSON formatında ver, başka hiçbir şey yazma:
{
  "topics": ["konu1", "konu2"],
  "flashcards": [
    {
      "topic": "konu başlığı",
      "question": "soru",
      "answer": "cevap"
    }
  ]
}`;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: base64, mimeType } },
  ]);

  const text = result.response.text().trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Gemini geçersiz yanıt döndürdü");

  return JSON.parse(jsonMatch[0]);
}

module.exports = { analyzeImageAndGenerateCards };
