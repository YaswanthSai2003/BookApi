const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ReadingList = sequelize.define('ReadingList', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  type: {
    type: DataTypes.ENUM('CURRENTLY_READING', 'ALREADY_READ'),
    allowNull: false
  }
}, {
  timestamps: true,
  indexes: [
    {
      unique: true,
      fields: ['userId', 'bookId']
    }
  ]
});

module.exports =ReadingList;
