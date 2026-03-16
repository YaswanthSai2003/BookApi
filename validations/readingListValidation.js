const Joi = require('joi');
const addToListSchema = Joi.object({
  bookId: Joi.number().integer().positive().required(),
  type: Joi.string().valid('CURRENTLY_READING', 'ALREADY_READ').required()
});
module.exports = {addToListSchema
};
