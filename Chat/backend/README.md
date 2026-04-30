# Edubot Backend

Bu proje, Edubot-RAG kullanıcı arayüzü için basit bir Express tabanlı backend API sağlar.

## Kurulum

1. Backend dizinine gidin:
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

## Kullanım

Frontend tarafında `POST /api/chat` endpoint'ine aşağıdaki yapıda istek gönderilebilir:

```json
{
  "message": "Philips Eğrisi'nin uzun dönemde neden dikey olduğunu tam anlayamadım."
}
```

Sunucudan dönen cevap örneği:

```json
{
  "reply": "Uzun dönemde Philips Eğrisi...",
  "source": "knowledge-base"
}
```
