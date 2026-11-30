const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepo = require('../repositories/userRepository.cjs');
const AppError = require('../utils/AppError.cjs');

const DUMMY_HASH = bcrypt.hashSync('dummy-password', 10); // menyamakan waktu respons

exports.login = async ({ username, password }) => {
    const user = userRepo.findByUsername(username);
    const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !valid) throw new AppError(401, 'Username atau password salah');

    const expiresIn = process.env.JWT_EXPIRES_IN || '15m';
    const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, {
        subject: user.id, expiresIn, algorithm: 'HS256',
    });
    return { token, tokenType: 'Bearer', expiresIn, user: { id: user.id, nama: user.nama, role: user.role } };
};