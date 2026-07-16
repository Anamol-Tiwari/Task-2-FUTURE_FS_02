const express = require('express');
const { deleteNote } = require('../controllers/leadController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.delete('/:id', protect, deleteNote);

module.exports = router;
