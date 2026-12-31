const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/regexUtils');

/**
 * @route   POST /api/deployments
 * @access  Private
 */
const createDeployment = asyncHandler(async (req, res) => {
  const { projectName, environment, version, status, description, deploymentDate } = req.body;

  const deployment = await Deployment.create({
    projectName,
    environment,
    version,
    status: status || 'Pending',
    description: description || '',
    deploymentDate: deploymentDate || Date.now(),
    user: req.user._id, // Always derive ownership from the authenticated session
  });

  res.status(201).json({
    success: true,
    message: 'Deployment created successfully.',
    data: { deployment },
  });
});

/**
 * @route   GET /api/deployments
 * @access  Private
 * @query   search, status, environment
 */
const getDeployments = asyncHandler(async (req, res) => {
  const { search, status, environment } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    filter.status = status;
  }

  if (environment) {
    filter.environment = environment;
  }

  if (search && search.trim()) {
    const safePattern = escapeRegex(search.trim());
    filter.$or = [
      { projectName: { $regex: safePattern, $options: 'i' } },
      { version: { $regex: safePattern, $options: 'i' } },
      { description: { $regex: safePattern, $options: 'i' } },
    ];
  }

  const deployments = await Deployment.find(filter).sort({ deploymentDate: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: deployments.length,
    data: { deployments },
  });
});

/**
 * @route   GET /api/deployments/:id
 * @access  Private
 */
const getDeploymentById = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findOne({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deployment) {
    throw new ApiError(404, 'Deployment not found.');
  }

  res.status(200).json({
    success: true,
    data: { deployment },
  });
});

/**
 * @route   PUT /api/deployments/:id
 * @access  Private
 */
const updateDeployment = asyncHandler(async (req, res) => {
  const allowedFields = [
    'projectName',
    'environment',
    'version',
    'status',
    'description',
    'deploymentDate',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Please provide at least one field to update.');
  }

  const deployment = await Deployment.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!deployment) {
    throw new ApiError(404, 'Deployment not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Deployment updated successfully.',
    data: { deployment },
  });
});

/**
 * @route   DELETE /api/deployments/:id
 * @access  Private
 */
const deleteDeployment = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!deployment) {
    throw new ApiError(404, 'Deployment not found.');
  }

  // Clear references on any incidents belonging to this user that pointed to the deleted deployment
  await Incident.updateMany(
    { user: req.user._id, relatedDeployment: deployment._id },
    { $set: { relatedDeployment: null } }
  );

  res.status(200).json({
    success: true,
    message: 'Deployment deleted successfully.',
    data: { id: deployment._id.toString() },
  });
});

module.exports = {
  createDeployment,
  getDeployments,
  getDeploymentById,
  updateDeployment,
  deleteDeployment,
};
