# Edubot Backend

Bu proje, Edubot-RAG arayüzü için basit bir Express tabanlı backend sağlar.

## Kurulum

1. `backend` dizinine geçin:
   ```bash
   cd backend
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Sunucuyu başlatın:
   ```bash
   npm start
   ```

## API Endpoints

- `GET /api/status`
- `POST /api/chat`
- `GET /api/materials`
- `GET /api/quick-questions`

## Örnek `POST /api/chat` İsteği

```json
{
  "message": "Philips Eğrisi'nin uzun dönemde neden dikey olduğunu tam anlayamadım."
}
```

## Örnek cevap

```json
{
  "reply": "Uzun dönemde Philips Eğrisi dikey olur çünkü ...",
  "source": "knowledge-base"
}
```
