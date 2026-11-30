const AppError = require('../utils/AppError.cjs');

exports.notFound = (req, res) =>
    res.status(404).json({ status: 'error', message: 'Endpoint tidak ditemukan' });

exports.errorHandler = (err, req, res, next) => {
    if (err instanceof AppError)
        return res.status(err.status).json({
            status: 'error', message: err.message, ...(err.details && { errors: err.details }),
        });
    if (err.type === 'entity.parse.failed')
        return res.status(400).json({ status: 'error', message: 'Format JSON tidak valid' });
    console.error('[ERROR]', err.message); // jangan log token/password/header Authorization
    res.status(500).json({ status: 'error', message: 'Terjadi kesalahan pada server' });
};