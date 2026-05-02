require('dotenv').config();
const express = require("express");
const cors = require("cors");
const db = require("./database");
const { getChatResponse } = require("./services/chatService");
const {
  addUser,
  verifyEmailCode,
  authenticateUser,
  getUserFromToken,
  resendVerificationCode
} = require("./services/authService");

const app = express();
const port = process.env.PORT || 4001;

app.use(cors());
app.use(express.json());

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    app: "Edubot-RAG Backend",
    mode: "active-analysis"
  });
});

app.post("/api/chat", async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Geçerli bir 'message' alanı sağlayın." });
  }

  try {
    const response = await getChatResponse(message);
    return res.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    return res.status(500).json({ error: "Sohbet yanıtı alınırken hata oluştu." });
  }
});

app.get("/api/materials", (req, res) => {
  db.all("SELECT * FROM materials", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Veritabanı hatası" });
    }
    res.json({ materials: rows });
  });
});

app.get("/api/quick-questions", (req, res) => {
  db.all("SELECT * FROM quick_questions", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: "Veritabanı hatası" });
    }
    res.json({ quickQuestions: rows });
  });
});

app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body;
  addUser({ email, password })
    .then(result => {
      res.json({
        message: "Kayıt başarılı. Doğrulama kodu gönderildi.",
        user: result.user,
        verificationCode: result.verificationCode
      });
    })
    .catch(error => res.status(400).json({ error: error.message }));
});

app.post("/api/auth/verify", (req, res) => {
  const { email, code } = req.body;
  verifyEmailCode(email, code)
    .then(user => res.json({ message: "Hesap doğrulandı.", user }))
    .catch(error => res.status(400).json({ error: error.message }));
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  authenticateUser(email, password)
    .then(result => res.json(result))
    .catch(error => res.status(400).json({ error: error.message }));
});

app.post("/api/auth/resend-code", (req, res) => {
  const { email } = req.body;
  resendVerificationCode(email)
    .then(result => res.json({ message: "Yeni doğrulama kodu oluşturuldu.", verificationCode: result.verificationCode }))
    .catch(error => res.status(400).json({ error: error.message }));
});

app.get("/api/auth/me", (req, res) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: "Token gerekli." });
  }

  getUserFromToken(token)
    .then(user => {
      if (!user) {
        return res.status(401).json({ error: "Geçersiz veya süresi dolmuş token." });
      }
      res.json({ user });
    })
    .catch(error => res.status(500).json({ error: "Sunucu hatası" }));
});

app.listen(port, () => {
  console.log(`Edubot backend çalışıyor: http://localhost:${port}`);
});
