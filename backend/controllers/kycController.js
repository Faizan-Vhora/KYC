const { KYCDetails, Warehouse, User } = require('../models');

// @desc    Submit complete KYC details
// @route   POST /api/kyc/submit
// @access  Private
exports.submitKYC = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      // Step 2: KYC Details
      storeName,
      panCardNumber,
      nameOnPanCard,
      dateOfBirth,
      typeOfCompany,
      businessType,
      // Step 3: GST Info
      gstNumber,
      tradeName,
      gstType,
      gstAddress,
      gstPincode,
      gstCountry,
      gstState,
      gstCity,
      // Step 4: Warehouse Info
      warehouses
    } = req.body;

    // Parse warehouses if it's a JSON string
    let parsedWarehouses = warehouses;
    if (typeof warehouses === 'string') {
      try {
        parsedWarehouses = JSON.parse(warehouses);
      } catch (error) {
        parsedWarehouses = [];
      }
    }

    // Check if user already has KYC details
    const existingKYC = await KYCDetails.findOne({ where: { userId } });
    if (existingKYC) {
      return res.status(400).json({
        success: false,
        message: 'KYC details already submitted for this user'
      });
    }

    // Handle file uploads
    const panCardDocument = req.files?.panCardDocument?.[0]?.filename || null;
    const gstDocument = req.files?.gstDocument?.[0]?.filename || null;

    // Create KYC Details
    const kycDetails = await KYCDetails.create({
      userId,
      storeName,
      panCardNumber,
      nameOnPanCard,
      dateOfBirth,
      typeOfCompany,
      businessType,
      panCardDocument,
      gstNumber: gstNumber || null,
      tradeName: tradeName || null,
      gstType: gstType || null,
      gstDocument,
      gstAddress: gstAddress || null,
      gstPincode: gstPincode || null,
      gstCountry: gstCountry || null,
      gstState: gstState || null,
      gstCity: gstCity || null,
      status: 'Pending'
    });

    // Create Warehouse details if provided
    if (parsedWarehouses && Array.isArray(parsedWarehouses) && parsedWarehouses.length > 0) {
      const warehouseData = parsedWarehouses.map(warehouse => ({
        kycId: kycDetails.id,
        ...warehouse
      }));
      await Warehouse.bulkCreate(warehouseData);
    }

    res.status(201).json({
      success: true,
      message: 'KYC details submitted successfully',
      data: kycDetails
    });
  } catch (error) {
    console.error('Submit KYC error:', error);

    // Handle unique constraint violations
    if (error.name === 'SequelizeUniqueConstraintError') {
      const field = error.errors[0]?.path;
      let message = 'Duplicate entry detected';

      if (field === 'pan_card_number') {
        message = 'This PAN card number is already registered. Each PAN card can only be used once.';
      } else if (field === 'gst_number') {
        message = 'This GST number is already registered. Each GST number can only be used once.';
      }

      return res.status(400).json({
        success: false,
        message,
        field
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error submitting KYC details',
      error: error.message
    });
  }
};

// @desc    Get all KYC submissions (for dashboard)
// @route   GET /api/kyc/all
// @access  Private (Admin)
exports.getAllKYC = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', status = '' } = req.query;
    const offset = (page - 1) * limit;

    // Build where clause
    const where = {};
    if (status) {
      where.status = status;
    }

    const kycList = await KYCDetails.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'fullName', 'email', 'phoneNumber'],
          ...(search && {
            where: {
              [require('sequelize').Op.or]: [
                { fullName: { [require('sequelize').Op.like]: `%${search}%` } },
                { email: { [require('sequelize').Op.like]: `%${search}%` } }
              ]
            }
          })
        },
        {
          model: Warehouse,
          as: 'warehouses'
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: {
        kycSubmissions: kycList.rows,
        pagination: {
          total: kycList.count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(kycList.count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all KYC error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching KYC details',
      error: error.message
    });
  }
};

// @desc    Get KYC details by ID
// @route   GET /api/kyc/:id
// @access  Private
exports.getKYCById = async (req, res) => {
  try {
    const { id } = req.params;

    const kycDetails = await KYCDetails.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'fullName', 'email', 'phoneNumber', 'gender']
        },
        {
          model: Warehouse,
          as: 'warehouses'
        }
      ]
    });

    if (!kycDetails) {
      return res.status(404).json({
        success: false,
        message: 'KYC details not found'
      });
    }

    res.status(200).json({
      success: true,
      data: kycDetails
    });
  } catch (error) {
    console.error('Get KYC by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching KYC details',
      error: error.message
    });
  }
};

// @desc    Update KYC status
// @route   PUT /api/kyc/:id/status
// @access  Private (Admin)
exports.updateKYCStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status value'
      });
    }

    const kycDetails = await KYCDetails.findByPk(id);

    if (!kycDetails) {
      return res.status(404).json({
        success: false,
        message: 'KYC details not found'
      });
    }

    kycDetails.status = status;
    await kycDetails.save();

    res.status(200).json({
      success: true,
      message: 'KYC status updated successfully',
      data: kycDetails
    });
  } catch (error) {
    console.error('Update KYC status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating KYC status',
      error: error.message
    });
  }
};

// @desc    Get user's own KYC details
// @route   GET /api/kyc/my-kyc
// @access  Private
exports.getMyKYC = async (req, res) => {
  try {
    const userId = req.user.id;

    const kycDetails = await KYCDetails.findOne({
      where: { userId },
      include: [
        {
          model: Warehouse,
          as: 'warehouses'
        }
      ]
    });

    if (!kycDetails) {
      return res.status(404).json({
        success: false,
        message: 'No KYC details found for this user'
      });
    }

    res.status(200).json({
      success: true,
      data: kycDetails
    });
  } catch (error) {
    console.error('Get my KYC error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching KYC details',
      error: error.message
    });
  }
};
