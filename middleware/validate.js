function validate(schema) {
  return function (req, res, next) {
    const result = schema.validate(req.body, { abortEarly: true, stripUnknown: true });
    if (result.error) {
      return res.status(400).json({
        success: false,
        message: result.error.details[0].message
      });
    }
    req.body = result.value;
    next();
  };
}

module.exports = validate;
