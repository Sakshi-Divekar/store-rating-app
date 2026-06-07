const { body, validationResult } = require('express-validator');

// Collect validation errors and return 400 if any
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
}

const nameRule = body('name')
  .isLength({ min: 20, max: 60 })
  .withMessage('Name must be 20–60 characters');

const emailRule = body('email')
  .isEmail()
  .withMessage('Invalid email address');

const addressRule = body('address')
  .isLength({ max: 400 })
  .withMessage('Address must be at most 400 characters');

const passwordRule = body('password')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8–16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
  .withMessage('Password must contain at least one special character');

const newPasswordRule = body('newPassword')
  .isLength({ min: 8, max: 16 })
  .withMessage('Password must be 8–16 characters')
  .matches(/[A-Z]/)
  .withMessage('Password must contain at least one uppercase letter')
  .matches(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/)
  .withMessage('Password must contain at least one special character');

module.exports = {
  validate,
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  newPasswordRule,
};
