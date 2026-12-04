const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      maxlength: 60,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      maxlength: 300,
    },
    color: {
      type: String,
      default: '#C8102E',
    },
    order: {
      type: Number,
      default: 0,
    },
    showInNavbar: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'categories',
  }
);

categorySchema.index({ order: 1, name: 1 });

module.exports = mongoose.model('Category', categorySchema);
