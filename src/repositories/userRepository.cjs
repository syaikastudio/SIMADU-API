const bcrypt = require('bcryptjs');

const users = [
    { id: '2024001', nama: 'Arif Mahasiswa', username: 'mhs1', role: 'mahasiswa', passwordHash: bcrypt.hashSync('Mhs1@2024', 10) },
    { id: '2024002', nama: 'Jasmine Mahasiswa', username: 'mhs2', role: 'mahasiswa', passwordHash: bcrypt.hashSync('Mhs2@2024', 10) },
    { id: 'ADM001', nama: 'Admin SIMADU', username: 'admin', role: 'admin', passwordHash: bcrypt.hashSync('Admin@2024', 10) },
];

exports.findByUsername = (username) => users.find((u) => u.username === username);