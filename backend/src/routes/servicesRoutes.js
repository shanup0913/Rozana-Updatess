const express = require('express');
const { body } = require('express-validator');
const {
  getPublicServices,
  getPublicServiceBySlug,
  submitServiceRequest,
} = require('../controllers/servicesController');
const { publicActionLimiter } = require('../middleware/rateLimiters');
const { handleValidation } = require('../middleware/validators');

const router = express.Router();

const serviceRequestValidation = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  body('email').trim().isEmail().withMessage('Valid email address is required'),
  body('serviceSlug').trim().notEmpty().withMessage('Please select a service category'),
  body('projectDetails')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Project description must be 10 to 2000 characters'),
  handleValidation,
];

router.get('/', getPublicServices);
router.get('/:slug', getPublicServiceBySlug);
router.post('/requests', publicActionLimiter, serviceRequestValidation, submitServiceRequest);

module.exports = router;
