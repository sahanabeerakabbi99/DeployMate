const mongoose = require('mongoose');

const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
const INCIDENT_STATUSES = ['Open', 'In Progress', 'Resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required.'],
      trim: true,
      minlength: [3, 'Incident title must be at least 3 characters long.'],
      maxlength: [150, 'Incident title cannot exceed 150 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Incident description is required.'],
      trim: true,
      minlength: [5, 'Incident description must be at least 5 characters long.'],
      maxlength: [2000, 'Incident description cannot exceed 2000 characters.'],
    },
    severity: {
      type: String,
      required: [true, 'Severity is required.'],
      enum: {
        values: SEVERITIES,
        message: 'Severity must be Low, Medium, High, or Critical.',
      },
      default: 'Medium',
    },
    status: {
      type: String,
      required: [true, 'Status is required.'],
      enum: {
        values: INCIDENT_STATUSES,
        message: 'Status must be Open, In Progress, or Resolved.',
      },
      default: 'Open',
    },
    relatedDeployment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deployment',
      default: null,
    },
    assignedPerson: {
      type: String,
      trim: true,
      maxlength: [100, 'Assigned person cannot exceed 100 characters.'],
      default: '',
    },
    createdDate: {
      type: Date,
      required: [true, 'Created date is required.'],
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
incidentSchema.index({ user: 1, createdDate: -1 });
incidentSchema.index({ user: 1, status: 1 });
incidentSchema.index({ user: 1, severity: 1 });
incidentSchema.index({ user: 1, relatedDeployment: 1 });

const Incident = mongoose.model('Incident', incidentSchema);

module.exports = Incident;
module.exports.SEVERITIES = SEVERITIES;
module.exports.INCIDENT_STATUSES = INCIDENT_STATUSES;
