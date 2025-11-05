const { Configuration } = require('../models');

// @desc    Get all configurations
// @route   GET /api/config
// @access  Private
exports.getAllConfigs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (search) {
      where.configKey = {
        [require('sequelize').Op.like]: `%${search}%`
      };
    }

    const configs = await Configuration.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      data: {
        configurations: configs.rows,
        pagination: {
          total: configs.count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(configs.count / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get all configs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching configurations',
      error: error.message
    });
  }
};

// @desc    Get configuration by key
// @route   GET /api/config/:key
// @access  Private
exports.getConfigByKey = async (req, res) => {
  try {
    const { key } = req.params;

    const config = await Configuration.findOne({
      where: { configKey: key }
    });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found'
      });
    }

    res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Get config by key error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching configuration',
      error: error.message
    });
  }
};

// @desc    Create configuration
// @route   POST /api/config
// @access  Private (Admin)
exports.createConfig = async (req, res) => {
  try {
    const { configKey, configValue } = req.body;

    if (!configKey || !configValue) {
      return res.status(400).json({
        success: false,
        message: 'Please provide configKey and configValue'
      });
    }

    // Check if config already exists
    const existingConfig = await Configuration.findOne({
      where: { configKey }
    });

    if (existingConfig) {
      return res.status(400).json({
        success: false,
        message: 'Configuration with this key already exists'
      });
    }

    const config = await Configuration.create({
      configKey,
      configValue
    });

    res.status(201).json({
      success: true,
      message: 'Configuration created successfully',
      data: config
    });
  } catch (error) {
    console.error('Create config error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating configuration',
      error: error.message
    });
  }
};

// @desc    Update configuration
// @route   PUT /api/config/:id
// @access  Private (Admin)
exports.updateConfig = async (req, res) => {
  try {
    const { id } = req.params;
    const { configKey, configValue } = req.body;

    const config = await Configuration.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found'
      });
    }

    if (configKey) config.configKey = configKey;
    if (configValue) config.configValue = configValue;

    await config.save();

    res.status(200).json({
      success: true,
      message: 'Configuration updated successfully',
      data: config
    });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating configuration',
      error: error.message
    });
  }
};

// @desc    Delete configuration
// @route   DELETE /api/config/:id
// @access  Private (Admin)
exports.deleteConfig = async (req, res) => {
  try {
    const { id } = req.params;

    const config = await Configuration.findByPk(id);

    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Configuration not found'
      });
    }

    await config.destroy();

    res.status(200).json({
      success: true,
      message: 'Configuration deleted successfully'
    });
  } catch (error) {
    console.error('Delete config error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting configuration',
      error: error.message
    });
  }
};
