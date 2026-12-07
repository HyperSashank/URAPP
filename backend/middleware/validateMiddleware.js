
const validateMiddleware = (schema) => {
  return (req, res, next) => {
    try {
      const errors = [];

      for (const [field, rules] of Object.entries(schema)) {
        const value = req.body[field];

        // Required validation
        if (rules.required) {
          if (
            value === undefined ||
            value === null ||
            value === ''
          ) {
            errors.push(`${field} is required`);
            continue;
          }
        }

        if (value === undefined || value === null) {
          continue;
        }

        // String validation
        if (rules.type === 'string') {
          if (typeof value !== 'string') {
            errors.push(`${field} must be a string`);
            continue;
          }

          if (rules.minLength && value.trim().length < rules.minLength) {
            errors.push(
              `${field} must contain at least ${rules.minLength} characters`
            );
          }

          if (rules.maxLength && value.length > rules.maxLength) {
            errors.push(
              `${field} cannot exceed ${rules.maxLength} characters`
            );
          }

          if (rules.pattern && !rules.pattern.test(value)) {
            errors.push(`${field} has an invalid format`);
          }
        }

        // Number validation
        if (rules.type === 'number') {
          if (
            typeof value !== 'number' ||
            !Number.isFinite(value)
          ) {
            errors.push(`${field} must be a valid number`);
            continue;
          }

          if (rules.min !== undefined && value < rules.min) {
            errors.push(`${field} cannot be less than ${rules.min}`);
          }

          if (rules.max !== undefined && value > rules.max) {
            errors.push(`${field} cannot exceed ${rules.max}`);
          }
        }

        // Array validation
        if (rules.type === 'array') {
          if (!Array.isArray(value)) {
            errors.push(`${field} must be an array`);
          }
        }
      }

      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors
        });
      }

      next();

    } catch (error) {
      next(error);
    }
  };
};

module.exports = validateMiddleware;
