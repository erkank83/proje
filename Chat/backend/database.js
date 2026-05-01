const sqlite3 = require('sqlite3').verbose();

// Veritabanı bağlantısı oluştur
const db = new sqlite3.Database('./chat.db', (err) => {
  if (err) {
    console.error('Veritabanı bağlantı hatası:', err.message);
  } else {
    console.log('SQLite veritabanına bağlandı.');
  }
});

// Tabloları oluştur
db.serialize(() => {
  // Kullanıcılar tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      verified BOOLEAN DEFAULT 0,
      verification_code TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Chat geçmişi tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS chat_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      message TEXT NOT NULL,
      response TEXT NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Materyaller tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS materials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      type TEXT,
      tag TEXT
    )
  `);

  // Hızlı sorular tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS quick_questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL
    )
  `);

  // Örnek veriler ekle
  insertSampleData(db);
});

function insertSampleData(db) {
  // Materyaller ekle
  const materials = [
    { title: "Clean Code: A Handbook of Agile Software Craftsmanship", description: "Kod kalitesi ve iyi yazılım geliştirme pratikleri (Sayfa 1-50).", type: "PDF", tag: "PDF" },
    { title: "Video: Design Patterns", description: "Gang of Four tasarım desenleri ve uygulamaları.", type: "VIDEO", tag: "VİDEO" }
  ];

  materials.forEach(material => {
    db.run(
      `INSERT OR IGNORE INTO materials (title, description, type, tag) VALUES (?, ?, ?, ?)`,
      [material.title, material.description, material.type, material.tag]
    );
  });

  // Hızlı sorular ekle
  const questions = [
    "Agile metodolojisi nedir?",
    "SOLID prensipleri nelerdir?",
    "Git ve GitHub arasındaki fark nedir?",
    "RESTful API nedir?",
    "Mikroservis mimarisi avantajları nelerdir?",
    "Test-driven development (TDD) nedir?",
    "Continuous Integration/Continuous Deployment (CI/CD) nedir?",
    "Design Patterns nedir? Örnek verin."
  ];

  questions.forEach(question => {
    db.run(
      `INSERT OR IGNORE INTO quick_questions (text) VALUES (?)`,
      [question]
    );
  });
}

module.exports = db;