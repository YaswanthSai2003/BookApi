const Joi = require('joi');
const reviewSchema=Joi.object({
    bookId:Joi.number().integer().positive().required(),
    content:Joi.string().min(2).max(3000).required(),
    rating:Joi.number().integer().min(1).max(5).required()
})
const editSchema=Joi.object({
    content:Joi.string().min(2).max(3000).required(),
    rating:Joi.number().integer().min(1).max(5).required()
})
module.exports = {reviewSchema,  editSchema
};
