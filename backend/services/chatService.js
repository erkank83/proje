const knowledgeBase = [
  {
    keywords: ["rag", "retrieval", "knowledge", "kaynak"],
    answer: "RAG (Retrieval-Augmented Generation), dış veri kaynaklarından bilgi alarak daha doğru ve bağlamsal cevaplar üretir. Bu yaklaşım, LLM tabanlı asistanların güncel içerikleri daha etkili kullanmasını sağlar."
  },
  {
    keywords: ["lineer cebir", "özdeğer", "özvektör", "matris"],
    answer: "Lineer cebir çalışmalarınız için matris çarpımları, özdeğer hesapları ve vektör uzayındaki dönüşümlere odaklanmak verimli olacaktır. Pratik sorularla kavramları pekiştirin."
  },
  {
    keywords: ["algoritma", "verim", "zaman karmaşıklığı", "big o"],
    answer: "Algoritma analizinde O(n), O(log n) ve O(n^2) gibi karmaşıklık sınıflarını öğrenmek önemlidir. Veri yapılarıyla beraber en uygun çözümü seçmek performansı artırır."
  },
  {
    keywords: ["veritabanı", "sql", "indeks"],
    answer: "Veritabanı performansı için doğru indeksleme, sorgu optimizasyonu ve normalizasyon uygulamaları önemlidir. Karmaşık sorguları parçalayarak inceleyin."
  }
];

function getChatResponse(message) {
  const normalized = message.toLowerCase();
  const match = knowledgeBase.find(entry =>
    entry.keywords.some(keyword => normalized.includes(keyword))
  );

  if (match) {
    return {
      reply: match.answer,
      source: "Edubot-RAG Bilgi Bankası"
    };
  }

  return {
    reply: "Bu konuda daha fazla yardımcı olabilmek için lütfen soruyu biraz daha spesifik hale getirin veya başka bir konuyu seçin.",
    source: "Edubot-RAG"
  };
}

module.exports = { getChatResponse };
