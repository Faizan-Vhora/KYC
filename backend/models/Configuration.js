const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Configuration = sequelize.define('Configuration', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  configKey: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    field: 'config_key'
  },
  configValue: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'config_value',
    comment: 'Comma-separated values'
  }
}, {
  tableName: 'configurations',
  timestamps: true,
  underscored: true
});

module.exports = Configuration;
