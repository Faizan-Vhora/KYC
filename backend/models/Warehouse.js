const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const KYCDetails = require('./KYCDetails');

const Warehouse = sequelize.define('Warehouse', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  kycId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'kyc_details',
      key: 'id'
    },
    field: 'kyc_id'
  },
  gstInfoId: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'gst_info_id',
    comment: 'GST InfoId from previous step'
  },
  warehouseName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'warehouse_name'
  },
  contactPersonName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'contact_person_name'
  },
  contactPersonMobile: {
    type: DataTypes.STRING(20),
    allowNull: false,
    field: 'contact_person_mobile'
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  pincode: {
    type: DataTypes.STRING(10),
    allowNull: false
  },
  country: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: false
  }
}, {
  tableName: 'warehouses',
  timestamps: true,
  underscored: true
});

// Define associations
Warehouse.belongsTo(KYCDetails, { foreignKey: 'kyc_id', as: 'kycDetails' });
KYCDetails.hasMany(Warehouse, { foreignKey: 'kyc_id', as: 'warehouses' });

module.exports = Warehouse;
