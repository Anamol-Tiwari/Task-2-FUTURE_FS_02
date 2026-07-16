const express = require('express');
const {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  addNote,
  deleteNote,
  exportLeadsCsv,
} = require('../controllers/leadController');
const { leadValidator, noteValidator } = require('../validators/leadValidators');
const { validate } = require('../middleware/validate');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/export/csv', exportLeadsCsv);

router.route('/').get(getLeads).post(leadValidator, validate, createLead);

router
  .route('/:id')
  .get(getLeadById)
  .put(leadValidator, validate, updateLead)
  .delete(deleteLead);

router.post('/:id/notes', noteValidator, validate, addNote);

module.exports = router;
