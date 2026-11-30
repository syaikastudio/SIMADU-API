const AppError = require('../utils/AppError.cjs');
const KATEGORI = ['Fasilitas', 'Akademik', 'TI'];
const STATUS = ['diajukan', 'diproses', 'selesai'];

const getBody = (req) => {
    const b = req.body;
    if (!b || typeof b !== 'object' || Array.isArray(b))
        throw new AppError(400, 'Body harus berupa objek JSON (Content-Type: application/json)');
    return b;
};
const noExtra = (b, allowed) => {
    const extra = Object.keys(b).filter((k) => !allowed.includes(k));
    if (extra.length)
        throw new AppError(400, 'Terdapat field yang tidak diperbolehkan',
            extra.map((f) => ({ field: f, message: 'field tidak diperbolehkan' })));
};
const text = (b, field, max, errors) => {
    const v = b[field];
    if (typeof v !== 'string' || !v.trim()) errors.push({ field, message: 'wajib diisi berupa teks' });
    else if (v.trim().length > max) errors.push({ field, message: `maksimal ${max} karakter` });
};

exports.validateId = (req, res, next) => {
    if (!/^[1-9]\d*$/.test(req.params.id)) throw new AppError(400, 'ID harus berupa bilangan bulat positif');
    req.params.id = Number(req.params.id);
    next();
};

exports.validateLogin = (req, res, next) => {
    const b = getBody(req);
    noExtra(b, ['username', 'password']);
    const errors = [];
    text(b, 'username', 50, errors);
    text(b, 'password', 100, errors);
    if (errors.length) throw new AppError(400, 'Validasi gagal', errors);
    next();
};

exports.validatePengaduan = (req, res, next) => {
    const b = getBody(req);
    noExtra(b, ['judul', 'kategori', 'deskripsi']);
    const errors = [];
    text(b, 'judul', 150, errors);
    text(b, 'deskripsi', 2000, errors);
    if (!KATEGORI.includes(b.kategori))
        errors.push({ field: 'kategori', message: `harus salah satu dari: ${KATEGORI.join(', ')}` });
    if (errors.length) throw new AppError(400, 'Validasi gagal', errors);
    req.body = { judul: b.judul.trim(), kategori: b.kategori, deskripsi: b.deskripsi.trim() }; // whitelist
    next();
};

exports.validateStatus = (req, res, next) => {
    const b = getBody(req);
    noExtra(b, ['status']);
    if (!STATUS.includes(b.status))
        throw new AppError(400, 'Validasi gagal', [{ field: 'status', message: `harus salah satu dari: ${STATUS.join(', ')}` }]);
    req.body = { status: b.status };
    next();
};