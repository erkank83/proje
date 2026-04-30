const knowledgeEntries = [
  {
    id: 1,
    keywords: ["phillips", "eğrisi", "uzun dönem", "dikey"],
    reply: "Uzun dönemde Philips Eğrisi dikey hale gelir çünkü beklentiler enflasyonla uyum sağlar ve ekonomi doğal işsizlik oranına döner. Bu dönemde para politikası reel üretimi değil, enflasyonu etkiler."
  },
  {
    id: 2,
    keywords: ["nairu", "doğal işsizlik", "doğal işsizlik oranı"],
    reply: "NAIRU, enflasyonun sabit kaldığı doğal işsizlik oranıdır. Hesaplama genellikle işgücü piyasası verileri, üretim boşluğu ve enflasyon trendlerinin analiz edilmesiyle yapılır."
  },
  {
    id: 3,
    keywords: ["stagflasyon", "ilişki"],
    reply: "Stagflasyon, yüksek enflasyon ile yüksek işsizlik durumunun birleşmesidir. Kısa dönemde Phillips Eğrisi sağa kayar ve enflasyon ile işsizlik aynı anda yükselebilir."
  },
  {
    id: 4,
    keywords: ["friedman", "phelps", "hipotez"],
    reply: "Friedman-Phelps hipotezi, kısa dönemde enflasyon ile işsizlik arasında negatif bir ilişki olabileceğini, ancak uzun dönemde enflasyon beklentilerinin yerleşmesiyle bu ilişkinin kaybolacağını söyler."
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
    reply: "Sorunuza doğrudan bir yanıt bulamadım. Lütfen soru metnini biraz daha detaylandırır mısınız?",
    source: "fallback"
  };
}

module.exports = {
  getChatResponse
};
