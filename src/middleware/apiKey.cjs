const crypto = require('crypto');
const AppError = require('../utils/AppError.cjs');

module.exports = (req, res, next) => {
    const expected = process.env.API_KEY;
    if (!expected) return next(); 
    const a = Buffer.from(String(req.get('x-api-key') || ''));
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b))
        throw new AppError(401, 'API Key tidak ada atau tidak valid');
    next();
};