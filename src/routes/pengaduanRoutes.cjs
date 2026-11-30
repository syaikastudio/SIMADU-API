const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth.cjs');
const { validateId, validatePengaduan, validateStatus } = require('../middleware/validate.cjs');
const ctrl = require('../controllers/pengaduanController.cjs');

router.use(authenticate);
router.get('/', ctrl.list);
router.get('/:id', validateId, ctrl.detail);
router.post('/', authorize('mahasiswa'), validatePengaduan, ctrl.create);
router.put('/:id', authorize('mahasiswa'), validateId, validatePengaduan, ctrl.update);
router.patch('/:id/status', authorize('admin'), validateId, validateStatus, ctrl.updateStatus);
router.delete('/:id', authorize('mahasiswa'), validateId, ctrl.remove);
module.exports = router;