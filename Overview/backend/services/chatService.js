const knowledgeEntries = [
  {
    id: 1,
    keywords: ["phillips", "eğrisi", "uzun dönem", "dikey"],
    reply: "Uzun dönemde Philips Eğrisi dikey olur çünkü beklentiler gerçekleşen enflasyona uyum sağlar ve ekonomi doğal işsizlik oranına geri döner. Bu dönemde para politikası reel üretimi değil, sadece enflasyonu etkiler."
  },
  {
    id: 2,
    keywords: ["nairu", "doğal işsizlik", "nairü", "doğal işsizlik oranı"],
    reply: "NAIRU, doğal işsizlik oranı, enflasyonun sabit kaldığı işsizlik oranını ifade eder. Genellikle işgücü piyasası verileri ve enflasyon trendlerine göre tahmin edilir."
  },
  {
    id: 3,
    keywords: ["stagflasyon", "ilişki", "stagflasyon"],
    reply: "Stagflasyon, yüksek enflasyon ve yüksek işsizlik aynı anda görüldüğünde ortaya çıkar. Kısa dönem Phillips Eğrisi sağa kayarak bu durumu açıklarken, uzun dönemde beklentilerin uyum sağlamasıyla ilişki zayıflar."
  },
  {
    id: 4,
    keywords: ["friedman", "phelps", "hipotez"],
    reply: "Friedman-Phelps hipotezi, kısa dönemde enflasyon ile işsizlik arasında negatif bir ilişki olabileceğini, ancak uzun dönemde enflasyon beklentilerinin yerleşmesiyle bu ilişkinin ortadan kalkacağını söyler."
  }
];

function findBestReply(message) {
  const normalized = message.toLowerCase();
  return knowledgeEntries.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword))
  );
}

function getChatResponse(message) {
  const entry = findBestReply(message);
  if (entry) {
    return {
      reply: entry.reply,
      source: "knowledge-base"
    };
  }

  return {
    reply: "Bu konuda doğrudan yanıt bulamadım. Lütfen soruyu biraz daha spesifik hale getirir misiniz?",
    source: "fallback"
  };
}

module.exports = {
  getChatResponse
};
