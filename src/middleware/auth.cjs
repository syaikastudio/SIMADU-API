const jwt = require('jsonwebtoken');
const AppError = require('../utils/AppError.cjs');

exports.authenticate = (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Token autentikasi tidak ditemukan');
    try {
        const p = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
        req.user = { id: p.sub, role: p.role };
        next();
    } catch (e) {
        throw new AppError(401, e.name === 'TokenExpiredError' ? 'Token telah kedaluwarsa' : 'Token tidak valid');
    }
};

exports.authorize = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new AppError(403, 'Anda tidak memiliki hak akses untuk operasi ini');
    next();
};