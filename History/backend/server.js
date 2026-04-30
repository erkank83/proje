const express = require("express");
const cors = require("cors");
const { getChatResponse } = require("./services/chatService");
const { materials, quickQuestions } = require("./data/resources");

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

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

app.listen(port, () => {
  console.log(`Edubot backend çalışıyor: http://localhost:${port}`);
});
