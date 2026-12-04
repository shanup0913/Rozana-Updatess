const mongoose = require('mongoose');
const { SUPPORTED_LANG_CODES } = require('../config/languages');

const translationEntrySchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 260, default: '' },
    shortDescription: { type: String, trim: true, maxlength: 600, default: '' },
    content: { type: String, default: '' },
    seoTitle: { type: String, trim: true, maxlength: 160, default: '' },
    seoDescription: { type: String, trim: true, maxlength: 340, default: '' },
    translationMethod: {
      type: String,
      enum: ['manual', 'ai'],
      default: 'manual',
    },
    translatedAt: { type: Date },
  },
  { _id: false }
);

const translationsMapFields = {};
for (const code of SUPPORTED_LANG_CODES) {
  translationsMapFields[code] = { type: translationEntrySchema, default: undefined };
}

const newsArticleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'News title is required'],
      trim: true,
      maxlength: [260, 'Title cannot exceed 260 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
      maxlength: [600, 'Short description cannot exceed 600 characters'],
    },
    content: {
      type: String,
      required: [true, 'Article content is required'],
    },
    originalLanguage: {
      type: String,
      enum: SUPPORTED_LANG_CODES,
      default: 'en',
      index: true,
    },
    translations: {
      type: new mongoose.Schema(translationsMapFields, { _id: false }),
      default: () => ({}),
    },
    featuredImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
      caption: { type: String, default: '' },
      alt: { type: String, default: '' },
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
      index: true,
    },
    authorName: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: 100,
    },
    createdByAdmin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminAccount',
    },
    originalSource: {
      type: String,
      trim: true,
      default: 'Rozana Update Bureau',
      maxlength: 120,
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
      index: true,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 340,
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'scheduled', 'published', 'unpublished', 'archived'],
      default: 'draft',
      index: true,
    },
    isBreaking: {
      type: Boolean,
      default: false,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isEditorsPick: {
      type: Boolean,
      default: false,
      index: true,
    },
    publishedAt: {
      type: Date,
      index: true,
    },
    scheduledFor: {
      type: Date,
      index: true,
    },
    readingTimeMinutes: {
      type: Number,
      default: 1,
      min: 1,
    },
    views: {
      type: Number,
      default: 0,
      index: true,
    },
    bookmarksCount: {
      type: Number,
      default: 0,
    },
    sharesCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    collection: 'news_articles',
  }
);

newsArticleSchema.index({ status: 1, publishedAt: -1 });
newsArticleSchema.index({ status: 1, category: 1, publishedAt: -1 });
newsArticleSchema.index({ status: 1, scheduledFor: 1 });
newsArticleSchema.index({
  title: 'text',
  shortDescription: 'text',
  tags: 'text',
  content: 'text',
  authorName: 'text',
  'translations.hi.title': 'text',
  'translations.bn.title': 'text',
  'translations.ur.title': 'text',
  'translations.mr.title': 'text',
  'translations.ta.title': 'text',
  'translations.te.title': 'text',
});

newsArticleSchema.pre('save', function computeDerivedFields(next) {
  if (this.content) {
    const plainText = this.content.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const wordCount = plainText ? plainText.split(' ').length : 0;
    this.readingTimeMinutes = Math.max(1, Math.ceil(wordCount / 200));
  }
  if (!this.seoTitle) {
    this.seoTitle = this.title ? this.title.slice(0, 140) : '';
  }
  if (!this.seoDescription) {
    this.seoDescription = this.shortDescription ? this.shortDescription.slice(0, 320) : '';
  }
  next();
});

module.exports = mongoose.model('NewsArticle', newsArticleSchema);
