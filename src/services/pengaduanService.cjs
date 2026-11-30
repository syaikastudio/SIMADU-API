const repo = require('../repositories/pengaduanRepository.cjs');
const AppError = require('../utils/AppError.cjs');

const getAccessible = (user, id) => {
    const p = repo.findById(id);
    if (!p) throw new AppError(404, 'Pengaduan tidak ditemukan');
    if (user.role === 'mahasiswa' && p.mahasiswaId !== user.id)
        throw new AppError(403, 'Anda tidak berhak mengakses pengaduan ini');
    return p;
};

const assertEditable = (p) => {
    if (p.status !== 'diajukan')
        throw new AppError(403, 'Pengaduan hanya dapat diubah atau dihapus saat berstatus diajukan');
};

exports.list = (user) => (user.role === 'admin' ? repo.findAll() : repo.findByMahasiswa(user.id));
exports.detail = (user, id) => getAccessible(user, id);

exports.create = (user, input) =>
    repo.create({ mahasiswaId: user.id, ...input, status: 'diajukan' }); // pemilik dari token, bukan dari body

exports.update = (user, id, input) => {
    const p = getAccessible(user, id);
    assertEditable(p);
    return repo.update(id, input); // hanya judul, kategori, deskripsi
};

exports.updateStatus = (id, status) => {
    if (!repo.findById(id)) throw new AppError(404, 'Pengaduan tidak ditemukan');
    return repo.update(id, { status });
};

exports.remove = (user, id) => {
    const p = getAccessible(user, id);
    assertEditable(p);
    repo.remove(id);
};