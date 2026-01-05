import Joi from 'joi';

export function validate(schema) {
  return (req, res, next) => {
    const data = { body: req.body, params: req.params, query: req.query };
    const { error } = schema.validate(data, { allowUnknown: true });
    if (error) return res.status(400).json({ error: error.message });
    next();
  };
}
