const mongoose = require('mongoose');

const ENVIRONMENTS = ['Development', 'Staging', 'Production'];
const DEPLOYMENT_STATUSES = ['Pending', 'In Progress', 'Success', 'Failed'];

const deploymentSchema = new mongoose.Schema(
  {
    projectName: {
      type: String,
      required: [true, 'Project name is required.'],
      trim: true,
      minlength: [2, 'Project name must be at least 2 characters long.'],
      maxlength: [100, 'Project name cannot exceed 100 characters.'],
    },
    environment: {
      type: String,
      required: [true, 'Environment is required.'],
      enum: {
        values: ENVIRONMENTS,
        message: 'Environment must be Development, Staging, or Production.',
      },
    },
    version: {
      type: String,
      required: [true, 'Version is required.'],
      trim: true,
      maxlength: [40, 'Version cannot exceed 40 characters.'],
    },
    status: {
      type: String,
      required: [true, 'Status is required.'],
      enum: {
        values: DEPLOYMENT_STATUSES,
        message: 'Status must be Pending, In Progress, Success, or Failed.',
      },
      default: 'Pending',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters.'],
      default: '',
    },
    deploymentDate: {
      type: Date,
      required: [true, 'Deployment date is required.'],
      default: Date.now,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required.'],
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Compound indexes to speed up user-scoped filtering and sorting
deploymentSchema.index({ user: 1, deploymentDate: -1 });
deploymentSchema.index({ user: 1, status: 1 });
deploymentSchema.index({ user: 1, environment: 1 });

const Deployment = mongoose.model('Deployment', deploymentSchema);

module.exports = Deployment;
module.exports.ENVIRONMENTS = ENVIRONMENTS;
module.exports.DEPLOYMENT_STATUSES = DEPLOYMENT_STATUSES;
