const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const KYCDetails = sequelize.define('KYCDetails', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'user_id'
  },
  // KYC Details (Step 2)
  storeName: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'store_name'
  },
  panCardNumber: {
    type: DataTypes.STRING(10),
    allowNull: false,
    unique: true,
    field: 'pan_card_number',
    validate: {
      is: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/
    }
  },
  nameOnPanCard: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'name_on_pan_card'
  },
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'date_of_birth'
  },
  typeOfCompany: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'type_of_company'
  },
  businessType: {
    type: DataTypes.STRING(100),
    allowNull: false,
    field: 'business_type'
  },
  panCardDocument: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'pan_card_document'
  },
  // GST Info (Step 3)
  gstNumber: {
    type: DataTypes.STRING(15),
    allowNull: true,
    unique: true,
    field: 'gst_number',
    validate: {
      is: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/
    }
  },
  tradeName: {
    type: DataTypes.STRING(255),
    allowNull: true,
    field: 'trade_name'
  },
  gstType: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'gst_type'
  },
  gstDocument: {
    type: DataTypes.STRING(500),
    allowNull: true,
    field: 'gst_document'
  },
  gstAddress: {
    type: DataTypes.TEXT,
    allowNull: true,
    field: 'gst_address'
  },
  gstPincode: {
    type: DataTypes.STRING(10),
    allowNull: true,
    field: 'gst_pincode'
  },
  gstCountry: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'gst_country'
  },
  gstState: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'gst_state'
  },
  gstCity: {
    type: DataTypes.STRING(100),
    allowNull: true,
    field: 'gst_city'
  },
  // Status
  status: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
    defaultValue: 'Pending'
  },
  submissionDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'submission_date'
  }
}, {
  tableName: 'kyc_details',
  timestamps: true,
  underscored: true
});

// Define associations
KYCDetails.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
User.hasOne(KYCDetails, { foreignKey: 'user_id', as: 'kycDetails' });

module.exports = KYCDetails;
