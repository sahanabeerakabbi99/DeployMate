const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Helper to turn [{ _id: 'Success', count: 3 }] into a lookup object { Success: 3 }.
 */
const toCountMap = (groups) =>
  groups.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

/**
 * @route   GET /api/dashboard/stats
 * @access  Private
 */
const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [
    deploymentStatusGroups,
    incidentStatusGroups,
    criticalIncidents,
    recentDeployments,
    recentIncidents,
  ] = await Promise.all([
    Deployment.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Incident.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Incident.countDocuments({ user: userId, severity: 'Critical', status: { $ne: 'Resolved' } }),
    Deployment.find({ user: userId })
      .sort({ deploymentDate: -1, createdAt: -1 })
      .limit(5),
    Incident.find({ user: userId })
      .populate('relatedDeployment', 'projectName version environment status')
      .sort({ createdDate: -1, createdAt: -1 })
      .limit(5),
  ]);

  const deploymentCounts = toCountMap(deploymentStatusGroups);
  const incidentCounts = toCountMap(incidentStatusGroups);

  const pendingDeployments = deploymentCounts['Pending'] || 0;
  const inProgressDeployments = deploymentCounts['In Progress'] || 0;
  const successfulDeployments = deploymentCounts['Success'] || 0;
  const failedDeployments = deploymentCounts['Failed'] || 0;

  const openIncidents = incidentCounts['Open'] || 0;
  const inProgressIncidents = incidentCounts['In Progress'] || 0;
  const resolvedIncidents = incidentCounts['Resolved'] || 0;

  res.status(200).json({
    success: true,
    data: {
      deployments: {
        total:
          pendingDeployments +
          inProgressDeployments +
          successfulDeployments +
          failedDeployments,
        pending: pendingDeployments,
        inProgress: inProgressDeployments,
        success: successfulDeployments,
        failed: failedDeployments,
      },
      incidents: {
        total: openIncidents + inProgressIncidents + resolvedIncidents,
        open: openIncidents,
        inProgress: inProgressIncidents,
        resolved: resolvedIncidents,
        criticalActive: criticalIncidents,
      },
      recentDeployments,
      recentIncidents,
    },
  });
});

module.exports = { getDashboardStats };
