const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex } = require('../utils/regexUtils');

const RELATED_DEPLOYMENT_FIELDS = 'projectName version environment status';

/**
 * Ensures a referenced deployment exists and belongs to the authenticated user.
 * Prevents users from linking incidents to another user's deployment ID.
 */
const verifyDeploymentOwnership = async (deploymentId, userId) => {
  const deployment = await Deployment.findOne({ _id: deploymentId, user: userId }).select('_id');
  if (!deployment) {
    throw new ApiError(404, 'Related deployment not found.');
  }
  return deployment._id;
};

/**
 * @route   POST /api/incidents
 * @access  Private
 */
const createIncident = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    severity,
    status,
    relatedDeployment,
    assignedPerson,
    createdDate,
  } = req.body;

  let validatedDeploymentId = null;
  if (relatedDeployment) {
    validatedDeploymentId = await verifyDeploymentOwnership(relatedDeployment, req.user._id);
  }

  const incident = await Incident.create({
    title,
    description,
    severity: severity || 'Medium',
    status: status || 'Open',
    relatedDeployment: validatedDeploymentId,
    assignedPerson: assignedPerson || '',
    createdDate: createdDate || Date.now(),
    user: req.user._id,
  });

  await incident.populate('relatedDeployment', RELATED_DEPLOYMENT_FIELDS);

  res.status(201).json({
    success: true,
    message: 'Incident created successfully.',
    data: { incident },
  });
});

/**
 * @route   GET /api/incidents
 * @access  Private
 * @query   search, status, severity, relatedDeployment
 */
const getIncidents = asyncHandler(async (req, res) => {
  const { search, status, severity, relatedDeployment } = req.query;
  const filter = { user: req.user._id };

  if (status) {
    filter.status = status;
  }

  if (severity) {
    filter.severity = severity;
  }

  if (relatedDeployment) {
    filter.relatedDeployment = relatedDeployment;
  }

  if (search && search.trim()) {
    const safePattern = escapeRegex(search.trim());
    filter.$or = [
      { title: { $regex: safePattern, $options: 'i' } },
      { description: { $regex: safePattern, $options: 'i' } },
      { assignedPerson: { $regex: safePattern, $options: 'i' } },
    ];
  }

  const incidents = await Incident.find(filter)
    .populate('relatedDeployment', RELATED_DEPLOYMENT_FIELDS)
    .sort({ createdDate: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: incidents.length,
    data: { incidents },
  });
});

/**
 * @route   GET /api/incidents/:id
 * @access  Private
 */
const getIncidentById = asyncHandler(async (req, res) => {
  const incident = await Incident.findOne({
    _id: req.params.id,
    user: req.user._id,
  }).populate('relatedDeployment', RELATED_DEPLOYMENT_FIELDS);

  if (!incident) {
    throw new ApiError(404, 'Incident not found.');
  }

  res.status(200).json({
    success: true,
    data: { incident },
  });
});

/**
 * @route   PUT /api/incidents/:id
 * @access  Private
 */
const updateIncident = asyncHandler(async (req, res) => {
  const allowedFields = [
    'title',
    'description',
    'severity',
    'status',
    'assignedPerson',
    'createdDate',
  ];

  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (req.body.relatedDeployment !== undefined) {
    if (req.body.relatedDeployment === null || req.body.relatedDeployment === '') {
      updates.relatedDeployment = null;
    } else {
      updates.relatedDeployment = await verifyDeploymentOwnership(
        req.body.relatedDeployment,
        req.user._id
      );
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, 'Please provide at least one field to update.');
  }

  const incident = await Incident.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { $set: updates },
    { new: true, runValidators: true }
  ).populate('relatedDeployment', RELATED_DEPLOYMENT_FIELDS);

  if (!incident) {
    throw new ApiError(404, 'Incident not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Incident updated successfully.',
    data: { incident },
  });
});

/**
 * @route   DELETE /api/incidents/:id
 * @access  Private
 */
const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });

  if (!incident) {
    throw new ApiError(404, 'Incident not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Incident deleted successfully.',
    data: { id: incident._id.toString() },
  });
});

module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
};
