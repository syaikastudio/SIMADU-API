const authService = require('../services/authService.cjs');

exports.login = async (req, res) => {
    const data = await authService.login(req.body);
    res.status(200).json({ status: 'success', message: 'Login berhasil', data });
};