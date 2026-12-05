const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Your name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 25,
      default: '',
    },
    serviceSlug: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true,
    },
    serviceTitle: {
      type: String,
      required: true,
      trim: true,
    },
    subService: {
      type: String,
      trim: true,
      default: '',
      maxlength: 120,
    },
    projectDetails: {
      type: String,
      required: [true, 'Please describe your project requirements'],
      trim: true,
      minlength: [10, 'Project details must be at least 10 characters'],
      maxlength: [2000, 'Project details cannot exceed 2000 characters'],
    },
    timeline: {
      type: String,
      trim: true,
      default: 'Standard (3-5 days)',
    },
    status: {
      type: String,
      enum: ['new', 'in_review', 'contacted', 'completed'],
      default: 'new',
      index: true,
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
    collection: 'service_requests',
  }
);

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
