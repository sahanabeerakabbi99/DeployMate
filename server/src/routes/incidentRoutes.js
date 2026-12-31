const express = require('express');
const { body, param, query } = require('express-validator');
const { SEVERITIES, INCIDENT_STATUSES } = require('../models/Incident');
const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} = require('../controllers/incidentController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

// Every incident endpoint requires authentication
router.use(protect);

const idValidation = [
  param('id').isMongoId().withMessage('Invalid incident ID format.'),
];

const listIncidentsValidation = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status filter must be one of: ${INCIDENT_STATUSES.join(', ')}.`),
  query('severity')
    .optional({ values: 'falsy' })
    .isIn(SEVERITIES)
    .withMessage(`Severity filter must be one of: ${SEVERITIES.join(', ')}.`),
  query('relatedDeployment')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('relatedDeployment filter must be a valid deployment ID.'),
];

const createIncidentValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Incident title is required.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Incident title must be between 3 and 150 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Incident description is required.')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Incident description must be between 5 and 2000 characters.'),
  body('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}.`),
  body('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}.`),
  body('relatedDeployment')
    .optional({ values: 'null' })
    .custom((value) => value === '' || /^[a-f\d]{24}$/i.test(String(value)))
    .withMessage('relatedDeployment must be a valid deployment ID.'),
  body('assignedPerson')
    .optional()
    .isString()
    .withMessage('Assigned person must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Assigned person cannot exceed 100 characters.'),
  body('createdDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Created date must be a valid ISO date.')
    .toDate(),
];

const updateIncidentValidation = [
  ...idValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Incident title cannot be empty.')
    .isLength({ min: 3, max: 150 })
    .withMessage('Incident title must be between 3 and 150 characters.'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Incident description cannot be empty.')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Incident description must be between 5 and 2000 characters.'),
  body('severity')
    .optional()
    .isIn(SEVERITIES)
    .withMessage(`Severity must be one of: ${SEVERITIES.join(', ')}.`),
  body('status')
    .optional()
    .isIn(INCIDENT_STATUSES)
    .withMessage(`Status must be one of: ${INCIDENT_STATUSES.join(', ')}.`),
  body('relatedDeployment')
    .optional({ values: 'null' })
    .custom((value) => value === '' || /^[a-f\d]{24}$/i.test(String(value)))
    .withMessage('relatedDeployment must be a valid deployment ID.'),
  body('assignedPerson')
    .optional()
    .isString()
    .withMessage('Assigned person must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Assigned person cannot exceed 100 characters.'),
  body('createdDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Created date must be a valid ISO date.')
    .toDate(),
];

router.post('/', createIncidentValidation, validateRequest, createIncident);
router.get('/', listIncidentsValidation, validateRequest, getIncidents);
router.get('/:id', idValidation, validateRequest, getIncidentById);
router.put('/:id', updateIncidentValidation, validateRequest, updateIncident);
router.delete('/:id', idValidation, validateRequest, deleteIncident);

module.exports = router;
