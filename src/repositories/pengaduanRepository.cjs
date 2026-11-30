const now = () => new Date().toISOString();
const pengaduan = [
    { id: 1, mahasiswaId: '2024001', judul: 'AC ruang kuliah rusak', kategori: 'Fasilitas', deskripsi: 'AC di ruang A.201 tidak dingin.', status: 'diajukan', createdAt: now() },
    { id: 2, mahasiswaId: '2024001', judul: 'KRS tidak dapat diakses', kategori: 'Akademik', deskripsi: 'Halaman KRS error saat diakses.', status: 'diajukan', createdAt: now() },
    { id: 3, mahasiswaId: '2024002', judul: 'Wi-Fi laboratorium lambat', kategori: 'TI', deskripsi: 'Koneksi lab komputer sangat lambat.', status: 'diajukan', createdAt: now() },
];
let nextId = 4;
const copy = (p) => p && { ...p };

exports.findAll = () => pengaduan.map(copy);
exports.findByMahasiswa = (id) => pengaduan.filter((p) => p.mahasiswaId === id).map(copy);
exports.findById = (id) => copy(pengaduan.find((p) => p.id === id));
exports.create = (data) => {
    const p = { ...data, id: nextId++, createdAt: now() };
    pengaduan.push(p);
    return copy(p);
};
exports.update = (id, patch) => {
    const p = pengaduan.find((x) => x.id === id);
    Object.assign(p, patch);
    return copy(p);
};
exports.remove = (id) => {
    pengaduan.splice(pengaduan.findIndex((x) => x.id === id), 1);
};