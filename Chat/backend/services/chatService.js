const knowledgeEntries = [
  {
    id: 1,
    keywords: ["phillips", "eğrisi", "uzun dönem", "dikey"],
    reply: "Uzun dönemde Philips Eğrisi dikey olur çünkü beklentiler gerçekleşen enflasyona uyum sağlar ve ekonomi doğal işsizlik oranına geri döner. Bu dönemde para politikası reel üretimi değil, sadece enflasyonu etkiler."
  },
  {
    id: 2,
    keywords: ["nairu", "doğal işsizlik", "nairü", "doğal işsizlik oranı"],
    reply: "NAIRU, yani doğal işsizlik oranı, enflasyonun sabit kaldığı işsizlik oranıdır. Hesaplama genellikle işgücü piyasası verileri ve enflasyon eğilimlerine bakarak yapılır; bununla birlikte, makro modellerde yapısal faktörler ve arz şokları dikkate alınır."
  },
  {
    id: 3,
    keywords: ["stagflasyon", "stagflasyon", "ilişki"],
    reply: "Stagflasyon, yüksek enflasyon ile yüksek işsizlik arasında eşzamanlı bir durumdur. Kısa dönem Phillips Eğrisi sağa kayarken enflasyon artar ve aynı zamanda işsizlik sabit kalmaz; bu yüzden stagflasyon Phillips Eğrisi'nin klasik negatif eğiminden sapmasını açıklar."
  },
  {
    id: 4,
    keywords: ["friedman", "phelps", "hipotez"],
    reply: "Friedman-Phelps hipotezi, kısa dönemde enflasyon ile işsizlik arasında negatif bir ilişki olabileceğini, ancak uzun dönemde enflasyon beklentilerinin uyum sağlamasıyla bu ilişkinin ortadan kalkacağını savunur. Böylece uzun dönem Phillips Eğrisi dikey hale gelir."
  }
];

function findBestReply(message) {
  const normalized = message.toLowerCase();
  const candidate = knowledgeEntries.find((entry) =>
    entry.keywords.some((keyword) => normalized.includes(keyword))
  );

  return candidate ? candidate.reply : null;
}

function getChatResponse(message) {
  const reply = findBestReply(message);
  if (reply) {
    return {
      reply,
      source: "knowledge-base"
    };
  }

  return {
    reply: "Bu konuda doğrudan bir yanıt bulamadım, ancak notlarınızdaki ilgili başlıklara göre Philips Eğrisi, doğal işsizlik ve enflasyon beklentileri temel konulardır. Lütfen soruyu biraz daha spesifik hale getirir misiniz?",
    source: "fallback"
  };
}

module.exports = {
  getChatResponse
};
