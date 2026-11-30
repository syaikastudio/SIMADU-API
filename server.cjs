require('dotenv').config();
const fs = require('fs');
const https = require('https');
const app = require('./app.cjs');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET wajib diisi di .env (minimal 32 karakter)');
  process.exit(1);
}
const port = process.env.PORT || 3000;

if (process.env.HTTPS === 'true') {
  const opts = { key: fs.readFileSync(process.env.TLS_KEY), cert: fs.readFileSync(process.env.TLS_CERT) };
  https.createServer(opts, app).listen(port, () => console.log(`SIMADU API berjalan di https://localhost:${port}`));
} else {
  app.listen(port, () => console.log(`SIMADU API berjalan di http://localhost:${port}`));
}