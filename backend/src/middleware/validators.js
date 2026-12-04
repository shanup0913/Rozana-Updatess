const { body, validationResult } = require('express-validator');

function handleValidation(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  return next();
}

const registerValidation = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2 to 80 characters'),
  body('email').trim().isEmail().withMessage('Valid email address is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidation,
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Valid email address is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

const articleValidation = [
  body('title').trim().isLength({ min: 5, max: 220 }).withMessage('Title must be 5 to 220 characters'),
  body('shortDescription')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Short description must be 10 to 500 characters'),
  body('content').trim().isLength({ min: 20 }).withMessage('Full article content is required'),
  body('category').notEmpty().withMessage('News category is required'),
  handleValidation,
];

const commentValidation = [
  body('content')
    .trim()
    .isLength({ min: 2, max: 1000 })
    .withMessage('Comment must be between 2 and 1000 characters'),
  handleValidation,
];

const newsletterValidation = [
  body('email').trim().isEmail().withMessage('Valid email address is required'),
  handleValidation,
];

module.exports = {
  handleValidation,
  registerValidation,
  loginValidation,
  articleValidation,
  commentValidation,
  newsletterValidation,
};
