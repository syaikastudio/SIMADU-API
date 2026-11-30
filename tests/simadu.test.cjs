process.env.JWT_SECRET = 'test-secret-test-secret-test-secret-123';
process.env.API_KEY = '';
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
const app = require('../app.cjs');

let server, base, mhs1, mhs2, admin;
const call = async (method, path, { token, body, headers } = {}) => {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, json: await res.json() };
};
const login = async (username, password) => (await call('POST', '/api/auth/login', { body: { username, password } }));
const valid = { judul: 'Proyektor rusak', kategori: 'Fasilitas', deskripsi: 'Proyektor ruang B.101 mati.' };

before(async () => {
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
  mhs1 = (await login('mhs1', 'Mhs1@2026')).json.data.token;
  mhs2 = (await login('mhs2', 'Mhs2@2026')).json.data.token;
  admin = (await login('admin', 'Admin@2026')).json.data.token;
});
after(() => server.close());

test('1 login benar -> 200 + token', async () => {
  const r = await login('mhs1', 'Mhs1@2026');
  assert.strictEqual(r.status, 200); assert.ok(r.json.data.token);
});
test('2 password salah -> 401', async () => assert.strictEqual((await login('mhs1', 'salah')).status, 401));
test('3 tanpa token -> 401', async () => assert.strictEqual((await call('GET', '/api/pengaduan')).status, 401));
test('4 token tidak valid -> 401', async () => assert.strictEqual((await call('GET', '/api/pengaduan', { token: 'abc.def.ghi' })).status, 401));
test('5 mahasiswa membuat pengaduan valid -> 201', async () => {
  const r = await call('POST', '/api/pengaduan', { token: mhs1, body: valid });
  assert.strictEqual(r.status, 201);
  assert.strictEqual(r.json.data.mahasiswaId, '2024001');
  assert.strictEqual(r.json.data.status, 'diajukan');
});
test('6 mahasiswa baca milik sendiri -> 200', async () => assert.strictEqual((await call('GET', '/api/pengaduan/4', { token: mhs1 })).status, 200));
test('7 mahasiswa baca milik orang lain -> 403', async () => assert.strictEqual((await call('GET', '/api/pengaduan/3', { token: mhs1 })).status, 403));
test('8 mahasiswa ubah status -> 403', async () =>
  assert.strictEqual((await call('PATCH', '/api/pengaduan/4/status', { token: mhs1, body: { status: 'selesai' } })).status, 403));
test('9 admin lihat semua -> 200', async () => {
  const r = await call('GET', '/api/pengaduan', { token: admin });
  assert.strictEqual(r.status, 200); assert.ok(r.json.data.length >= 4);
});
test('10 admin ubah status -> 200', async () => {
  const r = await call('PATCH', '/api/pengaduan/4/status', { token: admin, body: { status: 'diproses' } });
  assert.strictEqual(r.status, 200); assert.strictEqual(r.json.data.status, 'diproses');
});
test('11 field wajib kosong -> 400', async () =>
  assert.strictEqual((await call('POST', '/api/pengaduan', { token: mhs1, body: { judul: '', kategori: 'TI', deskripsi: '' } })).status, 400));
test('12 ID tidak ditemukan -> 404', async () => assert.strictEqual((await call('GET', '/api/pengaduan/9999', { token: mhs1 })).status, 404));

// Tambahan
test('13 token kedaluwarsa -> 401', async () => {
  const expired = jwt.sign({ role: 'mahasiswa', exp: Math.floor(Date.now() / 1000) - 10 }, process.env.JWT_SECRET, { subject: '2024001' });
  assert.strictEqual((await call('GET', '/api/pengaduan', { token: expired })).status, 401);
});
test('14 field terlarang (mahasiswaId) -> 400 dan data tidak berubah', async () => {
  const before = await call('GET', '/api/pengaduan/1', { token: mhs1 });
  const r = await call('PUT', '/api/pengaduan/1', { token: mhs1, body: { ...valid, mahasiswaId: 'ADM001' } });
  const after = await call('GET', '/api/pengaduan/1', { token: mhs1 });
  assert.strictEqual(r.status, 400);
  assert.deepStrictEqual(after.json.data, before.json.data);
});
test('15 ubah saat status bukan diajukan -> 403', async () =>
  assert.strictEqual((await call('PUT', '/api/pengaduan/4', { token: mhs1, body: valid })).status, 403));
test('16 admin tidak boleh membuat pengaduan -> 403', async () =>
  assert.strictEqual((await call('POST', '/api/pengaduan', { token: admin, body: valid })).status, 403));
test('17 mahasiswa lain tidak boleh menghapus -> 403, pemilik boleh -> 200', async () => {
  assert.strictEqual((await call('DELETE', '/api/pengaduan/2', { token: mhs2 })).status, 403);
  assert.strictEqual((await call('DELETE', '/api/pengaduan/2', { token: mhs1 })).status, 200);
});
test('18 JSON rusak -> 400', async () => {
  const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{rusak' });
  assert.strictEqual(res.status, 400);
});
test('19 [pengayaan] API Key: tanpa -> 401, benar -> 200', async () => {
  process.env.API_KEY = 'kunci-rahasia-uji';
  try {
    assert.strictEqual((await call('GET', '/api/pengaduan', { token: mhs1 })).status, 401);
    assert.strictEqual((await call('GET', '/api/pengaduan', { token: mhs1, headers: { 'x-api-key': 'kunci-rahasia-uji' } })).status, 200);
  } finally { process.env.API_KEY = ''; }
});