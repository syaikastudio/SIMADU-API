# SIMADU API

**Sistem Layanan Informasi dan Pengaduan Mahasiswa** — REST API untuk UTS Web Service Engineering (Program Studi Teknologi Informasi, UIN Antasari Banjarmasin).

API ini menjadi penyedia layanan (provider) bagi aplikasi web dan mobile. Mahasiswa dapat mengelola pengaduannya sendiri, sedangkan administrator dapat melihat seluruh pengaduan dan memperbarui status penanganannya.

- **Penulis:** Ghini Righida Syaika (240104040153)
- **Dosen pengampu:** Muhayat, M.IT

## Teknologi

| Komponen | Keterangan |
|---|---|
| Runtime | Node.js (LTS) |
| Framework | Express 5 |
| Autentikasi | JWT (`jsonwebtoken`, HS256) dan hash password `bcryptjs` |
| Konfigurasi | `dotenv` |
| Dokumentasi | OpenAPI 3.0.3 dan `swagger-ui-express` |
| Pengujian | `node:test` bawaan Node.js, Swagger UI / Postman |

## Prasyarat

- [Node.js](https://nodejs.org) versi LTS (disarankan 20 atau lebih baru). Cek dengan `node -v` dan `npm -v`.
- Git (opsional, untuk clone repository).

## Instalasi

```bash
git clone <link-repository-anda>
cd simadu-api
npm install
```

## Konfigurasi

Salin `.env.example` menjadi `.env`, lalu isi nilainya.

```bash
# Windows (CMD)
copy .env.example .env
# macOS / Linux / Git Bash
cp .env.example .env
```

| Variabel | Wajib | Keterangan |
|---|---|---|
| `PORT` | Tidak | Port server. Bawaan `3000`. |
| `JWT_SECRET` | **Ya** | Kunci penandatangan token, **minimal 32 karakter**. Server menolak start jika kosong atau kurang. |
| `JWT_EXPIRES_IN` | Tidak | Masa berlaku token. Bawaan `15m`. |
| `API_KEY` | Tidak | Jika diisi, semua request ke `/api` wajib menyertakan header `x-api-key`. Kosong = nonaktif. |
| `HTTPS` | Tidak | `true` untuk menjalankan server dengan TLS lokal. Bawaan `false`. |
| `TLS_KEY`, `TLS_CERT` | Jika `HTTPS=true` | Path file private key dan sertifikat. |

Contoh `.env`:

```env
PORT=3000
JWT_SECRET=ganti_dengan_string_acak_minimal_32_karakter
JWT_EXPIRES_IN=15m
API_KEY=
HTTPS=false
```

> File `.env` berisi rahasia dan **tidak boleh** di-commit (sudah ada di `.gitignore`).

## Menjalankan Server

```bash
npm start       
npm run dev     
```

Jika berhasil, terminal menampilkan `SIMADU API berjalan di http://localhost:3000`.

- **API:** `http://localhost:3000/api`
- **Swagger UI:** `http://localhost:3000/docs`

Data disimpan dalam array di memori, sehingga **kembali ke data awal setiap server dimulai ulang**.

## Menjalankan Pengujian Otomatis

```bash
npm test
```

Terdapat 19 skenario (12 skenario wajib UTS, ditambah pengujian kedaluwarsa token, field terlarang, kepemilikan data, JSON rusak, dan API Key).

## Akun Uji

| Role | ID | Username | Password |
|---|---|---|---|
| Mahasiswa | 2024001 | `mhs1` | `Mhs1@2024` |
| Mahasiswa | 2024002 | `mhs2` | `Mhs2@2024` |
| Admin | ADM001 | `admin` | `Admin@2024` |

Data pengaduan awal: id 1 dan 2 milik `2024001`, id 3 milik `2024002`.

## Autentikasi

1. Panggil `POST /api/auth/login` dengan username dan password.
2. Simpan `data.token` dari respons.
3. Kirim token pada setiap request terlindungi:

```
Authorization: Bearer <token>
```

Token berbeda untuk setiap pengguna dan setiap login, ditandatangani dengan `JWT_SECRET`, dan kedaluwarsa sesuai `JWT_EXPIRES_IN` (bawaan 15 menit). Server memeriksa tanda tangan dan masa berlaku di setiap request. Jika `API_KEY` diaktifkan, tambahkan juga header `x-api-key: <nilai>`.

## Kontrak Endpoint

| Metode | Endpoint | Akses | Request body | Sukses | Gagal |
|---|---|---|---|---|---|
| POST | `/api/auth/login` | Publik | `username`, `password` | 200 | 400, 401 |
| GET | `/api/pengaduan` | Mahasiswa (miliknya), Admin (semua) | — | 200 | 401 |
| GET | `/api/pengaduan/:id` | Mahasiswa (pemilik), Admin | — | 200 | 400, 401, 403, 404 |
| POST | `/api/pengaduan` | Mahasiswa | `judul`, `kategori`, `deskripsi` | 201 | 400, 401, 403 |
| PUT | `/api/pengaduan/:id` | Mahasiswa (pemilik, status `diajukan`) | `judul`, `kategori`, `deskripsi` | 200 | 400, 401, 403, 404 |
| PATCH | `/api/pengaduan/:id/status` | Admin | `status` | 200 | 400, 401, 403, 404 |
| DELETE | `/api/pengaduan/:id` | Mahasiswa (pemilik, status `diajukan`) | — | 200 | 400, 401, 403, 404 |

Spesifikasi lengkap ada di [`docs/openapi.json`](docs/openapi.json) dan dapat dicoba di Swagger UI.

## Hak Akses

| Operasi | Mahasiswa | Admin |
|---|---|---|
| Melihat pengaduan sendiri | Ya | Ya |
| Melihat semua pengaduan | Tidak | Ya |
| Membuat pengaduan | Ya | Tidak |
| Mengubah pengaduan sendiri (status `diajukan`) | Ya | Tidak |
| Menghapus pengaduan sendiri (status `diajukan`) | Ya | Tidak |
| Mengubah status pengaduan | Tidak | Ya |

Identitas pemilik (`mahasiswaId`) selalu diambil dari token, bukan dari body request.

## Contoh Request dan Response

**Login**

```json
POST /api/auth/login
{ "username": "mhs1", "password": "Mhs1@2026" }
```

```json
200 OK
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "token": "eyJ...",
    "tokenType": "Bearer",
    "expiresIn": "15m",
    "user": { "id": "2024001", "nama": "Arif Mahasiswa", "role": "mahasiswa" }
  }
}
```

**Membuat pengaduan** (field `id`, `mahasiswaId`, `status`, `createdAt` tidak boleh dikirim client)

```json
POST /api/pengaduan
{ "judul": "Proyektor rusak", "kategori": "Fasilitas", "deskripsi": "Proyektor ruang B.101 mati." }
```

```json
201 Created
{
  "status": "success",
  "message": "Pengaduan berhasil dibuat",
  "data": {
    "id": 4,
    "mahasiswaId": "2024001",
    "judul": "Proyektor rusak",
    "kategori": "Fasilitas",
    "deskripsi": "Proyektor ruang B.101 mati.",
    "status": "diajukan",
    "createdAt": "2026-11-25T08:00:00.000Z"
  }
}
```

**Memperbarui status (admin)**

```json
PATCH /api/pengaduan/4/status
{ "status": "diproses" }
```

Nilai `kategori`: `Fasilitas`, `Akademik`, `TI`. Nilai `status`: `diajukan`, `diproses`, `selesai`.

## Format Respons Error

Semua error memakai format yang sama:

```json
{
  "status": "error",
  "message": "Validasi gagal",
  "errors": [ { "field": "judul", "message": "wajib diisi berupa teks" } ]
}
```

| Kode | Kondisi |
|---|---|
| 400 | Field kosong atau salah tipe, field terlarang, JSON rusak, ID bukan bilangan bulat positif, kategori atau status tidak valid |
| 401 | Kredensial salah; token atau API Key tidak ada, tidak valid, atau kedaluwarsa |
| 403 | Role tidak sesuai, bukan pemilik data, atau status pengaduan bukan `diajukan` |
| 404 | Endpoint atau pengaduan tidak ditemukan |
| 500 | Kesalahan tak terduga (pesan generik, tanpa stack trace) |

## Struktur Proyek

```
simadu-api/
├── src/
│   ├── controllers/    authController, pengaduanController
│   ├── services/       authService, pengaduanService
│   ├── repositories/   userRepository, pengaduanRepository
│   ├── routes/         authRoutes, pengaduanRoutes
│   ├── middleware/     apiKey, auth, validate, errorHandler
│   └── utils/          AppError
├── docs/openapi.json
├── tests/simadu.test.cjs
├── app.cjs
├── server.cjs
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Pembagian Tanggung Jawab Komponen

| Komponen | Tanggung jawab |
|---|---|
| **Router** | Memetakan URL dan metode HTTP ke rantai middleware dan controller. |
| **Middleware** | `apiKey` (API Key opsional), `auth` (autentikasi JWT dan otorisasi role), `validate` (validasi input dan whitelist field), `errorHandler` (respons error seragam). |
| **Controller** | Menerima request yang sudah lolos middleware, memanggil service, membentuk respons JSON. |
| **Service** | Aturan bisnis: kepemilikan data, syarat status `diajukan`, login dan penerbitan token. Tidak mengenal request/response HTTP. |
| **Repository** | Akses data (array di memori). Mudah diganti dengan database tanpa mengubah lapisan lain. |

Alur request: `Router → Middleware (API Key, autentikasi, otorisasi, validasi) → Controller → Service → Repository`. Kesalahan di lapisan mana pun diteruskan ke error handler.

## Keamanan yang Diterapkan

- Password disimpan sebagai hash bcrypt (cost 10), bukan plaintext.
- Pesan login seragam untuk username salah dan password salah (mencegah user enumeration).
- Bearer Token JWT berkedaluwarsa, hanya algoritma HS256 yang diterima.
- Otorisasi berdasarkan role dan kepemilikan data.
- Validasi input dengan whitelist field, batas panjang, dan batas ukuran body 10 KB.
- Error 500 tidak membocorkan stack trace; token, password, dan header Authorization tidak dicatat ke log.
- Header `x-powered-by` dinonaktifkan; server menolak start bila `JWT_SECRET` lemah.

## Batasan

Data disimpan di memori (hilang saat restart), tidak ada frontend, refresh token, logout, maupun pendaftaran pengguna. Untuk produksi diperlukan database persisten, HTTPS di belakang reverse proxy, rate limiting, dan manajemen secret.