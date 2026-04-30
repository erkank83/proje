# Edubot Backend

Bu proje, `stitch_edubot_rag_e_itim_analiz_aray_z` ana klasörü için basit bir Express API sağlar.

## Kurulum

1. `backend` klasörüne geçin:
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

4. Tarayıcınızda `http://localhost:4000/` adresini açın.

## Sorun Giderme

- Eğer `MODULE_NOT_FOUND` hatası alırsanız, `backend` klasöründe `npm install` komutunu tekrar çalıştırın.
- `node_modules` klasörü yoksa veya bağımlılıklar eksikse bu hata oluşur.

## API Endpoints

- `GET /api/status`
- `POST /api/chat`
- `GET /api/materials`
- `GET /api/quick-questions`
- `POST /api/auth/register` - `email`, `password`
- `POST /api/auth/verify` - `email`, `code`
- `POST /api/auth/login` - `email`, `password`
- `POST /api/auth/resend-code` - `email`
- `GET /api/auth/me` - `Authorization: Bearer <token>`
