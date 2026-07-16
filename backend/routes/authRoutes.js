const express = require('express');
const { registerAdmin, loginAdmin, getMe } = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators/authValidators');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerValidator, validate, registerAdmin);
router.post('/login', loginValidator, validate, loginAdmin);
router.get('/me', protect, getMe);

module.exports = router;
