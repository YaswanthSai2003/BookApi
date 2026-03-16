const Joi = require('joi');

const bookSchema = Joi.object({
  title: Joi.string().min(2).max(200).required(),
  author: Joi.string().min(2).max(150).required(),
  description: Joi.string().min(2).max(2000).required()
});

module.exports = { bookSchema };