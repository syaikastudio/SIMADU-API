const router = require('express').Router();
const { validateLogin } = require('../middleware/validate.cjs');
const ctrl = require('../controllers/authController.cjs');

router.post('/login', validateLogin, ctrl.login);
module.exports = router;