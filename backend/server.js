const express = require("express");
const cors = require("cors");
const path = require("path");
const { getChatResponse } = require("./services/chatService");
const { materials, quickQuestions } = require("./data/resources");
const {
  addUser,
  verifyEmailCode,
  authenticateUser,
  getUserFromToken,
  resendVerificationCode
} = require("./services/authService");

const app = express();
const port = process.env.PORT || 4000;
const frontendRoot = path.join(__dirname, "..");

app.use(cors());
app.use(express.json());
app.use(express.static(frontendRoot));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendRoot, "code.html"));
});

app.get("/api/status", (req, res) => {
  res.json({
    status: "online",
    application: "Edubot-RAG Backend",
    mode: "active-analysis"
  });
});

app.post("/api/chat", (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== "string") {
    return res.status(400).json({ error: "Geçerli bir 'message' alanı sağlayın." });
  }

  const response = getChatResponse(message);
  return res.json(response);
});

app.get("/api/materials", (req, res) => {
  res.json({ materials });
});

app.get("/api/quick-questions", (req, res) => {
  res.json({ quickQuestions });
});

app.post("/api/auth/register", (req, res) => {
  try {
    const { email, password } = req.body;
    const result = addUser({ email, password });
    res.json({ message: "Kayıt başarılı. Doğrulama kodu gönderildi.", user: result.user, verificationCode: result.verificationCode });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/auth/verify", (req, res) => {
  try {
    const { email, code } = req.body;
    const user = verifyEmailCode(email, code);
    res.json({ message: "Hesap doğrulandı.", user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body;
    const result = authenticateUser(email, password);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/auth/resend-code", (req, res) => {
  try {
    const { email } = req.body;
    const result = resendVerificationCode(email);
    res.json({ message: "Yeni doğrulama kodu oluşturuldu.", verificationCode: result.verificationCode });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get("/api/auth/me", (req, res) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const user = getUserFromToken(token);
    if (!user) {
      return res.status(401).json({ error: "Geçersiz veya süresi dolmuş token." });
    }
    res.json({ user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Edubot backend çalışıyor: http://localhost:${port}`);
});
