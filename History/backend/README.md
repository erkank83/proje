# Edubot Backend

Bu proje, Edubot-RAG arayüzü için basit bir Express API sağlar.

## Kurulum

1. `backend` dizinine geçin:
   ```bash
   cd backend
   ```
2. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
3. Sunucuyu çalıştırın:
   ```bash
   npm start
   ```

## API Endpoints

- `GET /api/status`
- `POST /api/chat`
- `GET /api/materials`
- `GET /api/quick-questions`

## Örnek `POST /api/chat` isteği

```json
{
  "message": "Philips Eğrisi'nin uzun dönemde neden dikey olduğunu anlamıyorum."
}
```

## Cevap yapısı

```json
{
  "reply": "...",
  "source": "knowledge-base"
}
```
