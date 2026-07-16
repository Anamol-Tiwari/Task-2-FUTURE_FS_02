const { body } = require('express-validator');
const { LEAD_STATUSES, LEAD_SOURCES, LEAD_PRIORITIES } = require('../config/constants');

const leadValidator = [
  body('name').trim().notEmpty().withMessage('Lead name is required'),
  body('email').optional({ checkFalsy: true }).isEmail().withMessage('Email must be valid'),
  body('phone').optional({ checkFalsy: true }).trim(),
  body('company').optional({ checkFalsy: true }).trim(),
  body('source')
    .optional({ checkFalsy: true })
    .isIn(LEAD_SOURCES)
    .withMessage(`Source must be one of: ${LEAD_SOURCES.join(', ')}`),
  body('status')
    .optional({ checkFalsy: true })
    .isIn(LEAD_STATUSES)
    .withMessage(`Status must be one of: ${LEAD_STATUSES.join(', ')}`),
  body('priority')
    .optional({ checkFalsy: true })
    .isIn(LEAD_PRIORITIES)
    .withMessage(`Priority must be one of: ${LEAD_PRIORITIES.join(', ')}`),
];

const noteValidator = [
  body('text').trim().notEmpty().withMessage('Note text is required'),
];

module.exports = { leadValidator, noteValidator };
