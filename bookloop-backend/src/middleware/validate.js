const ApiError = require('../utils/ApiError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const messages = result.error.issues.map((e) => e.message);
    return next(new ApiError(400, 'Validation failed', messages));
  }

  next();
};

module.exports = validate;
