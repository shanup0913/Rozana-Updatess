const mongoose = require('mongoose');

const serviceCatalogSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Service title is required'],
      trim: true,
      maxlength: 120,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: 360,
    },
    fullOverview: {
      type: String,
      required: true,
      default: '',
    },
    iconName: {
      type: String,
      default: 'Palette',
    },
    accentColor: {
      type: String,
      default: '#C8102E',
    },
    offerings: {
      type: [String],
      default: [],
    },
    deliverables: {
      type: [String],
      default: [],
    },
    turnaround: {
      type: String,
      default: '24–72 Hours',
    },
    guides: [
      {
        title: { type: String, trim: true },
        summary: { type: String, trim: true },
        steps: { type: [String], default: [] },
        examplePrompt: { type: String, default: '' },
      },
    ],
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'service_catalog',
  }
);

module.exports = mongoose.model('ServiceCatalog', serviceCatalogSchema);
