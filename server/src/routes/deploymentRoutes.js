const express = require('express');
const { body, param, query } = require('express-validator');
const { ENVIRONMENTS, DEPLOYMENT_STATUSES } = require('../models/Deployment');
const {
  createDeployment,
  getDeployments,
  getDeploymentById,
  updateDeployment,
  deleteDeployment,
} = require('../controllers/deploymentController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

// Every deployment endpoint requires authentication
router.use(protect);

const idValidation = [
  param('id').isMongoId().withMessage('Invalid deployment ID format.'),
];

const listDeploymentsValidation = [
  query('search')
    .optional()
    .isString()
    .withMessage('Search query must be text.')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters.'),
  query('status')
    .optional({ values: 'falsy' })
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status filter must be one of: ${DEPLOYMENT_STATUSES.join(', ')}.`),
  query('environment')
    .optional({ values: 'falsy' })
    .isIn(ENVIRONMENTS)
    .withMessage(`Environment filter must be one of: ${ENVIRONMENTS.join(', ')}.`),
];

const createDeploymentValidation = [
  body('projectName')
    .trim()
    .notEmpty()
    .withMessage('Project name is required.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Project name must be between 2 and 100 characters.'),
  body('environment')
    .trim()
    .notEmpty()
    .withMessage('Environment is required.')
    .isIn(ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${ENVIRONMENTS.join(', ')}.`),
  body('version')
    .trim()
    .notEmpty()
    .withMessage('Version is required.')
    .isLength({ max: 40 })
    .withMessage('Version cannot exceed 40 characters.'),
  body('status')
    .optional()
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}.`),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text.')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters.'),
  body('deploymentDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deployment date must be a valid ISO date.')
    .toDate(),
];

const updateDeploymentValidation = [
  ...idValidation,
  body('projectName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Project name cannot be empty.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Project name must be between 2 and 100 characters.'),
  body('environment')
    .optional()
    .trim()
    .isIn(ENVIRONMENTS)
    .withMessage(`Environment must be one of: ${ENVIRONMENTS.join(', ')}.`),
  body('version')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Version cannot be empty.')
    .isLength({ max: 40 })
    .withMessage('Version cannot exceed 40 characters.'),
  body('status')
    .optional()
    .isIn(DEPLOYMENT_STATUSES)
    .withMessage(`Status must be one of: ${DEPLOYMENT_STATUSES.join(', ')}.`),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text.')
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters.'),
  body('deploymentDate')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('Deployment date must be a valid ISO date.')
    .toDate(),
];

router.post('/', createDeploymentValidation, validateRequest, createDeployment);
router.get('/', listDeploymentsValidation, validateRequest, getDeployments);
router.get('/:id', idValidation, validateRequest, getDeploymentById);
router.put('/:id', updateDeploymentValidation, validateRequest, updateDeployment);
router.delete('/:id', idValidation, validateRequest, deleteDeployment);

module.exports = router;
