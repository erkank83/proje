const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const port = 4000;
const htmlFile = path.join(__dirname, '..', 'code.html');
const testFile = path.join(__dirname, 'test.html');

const server = http.createServer((req, res) => {
  const pathname = url.parse(req.url).pathname;

  if (pathname === '/test') {
    fs.readFile(testFile, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Test dosyası okunamadı: ' + err.message);
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  let requestedPath = pathname === '/' || pathname === '' ? '/code.html' : pathname;
  const safePath = path.normalize(requestedPath).replace(/^\/+/, '');
  const filePath = path.join(__dirname, '..', safePath);

  if (!filePath.startsWith(path.join(__dirname, '..'))) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Geçersiz dosya yolu');
    return;
  }

  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Sayfa bulunamadı: ' + err.message);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log(`Frontend sunucusu çalışıyor: http://localhost:${port}`);
  console.log(`Test sayfası: http://localhost:${port}/test`);
  console.log(`Backend API: http://localhost:4001/api`);
});
