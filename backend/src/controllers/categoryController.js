const Category = require('../models/Category');
const NewsArticle = require('../models/NewsArticle');
const { generateUniqueSlug } = require('../utils/slugGenerator');

async function getPublicCategories(_req, res, next) {
  try {
    const categories = await Category.find({ isActive: true }).sort({ order: 1, name: 1 }).lean();
    return res.json({ success: true, categories });
  } catch (error) {
    return next(error);
  }
}

async function getAdminCategories(_req, res, next) {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ order: 1, name: 1 }).lean(),
      NewsArticle.aggregate([
        { $group: { _id: '$category', articleCount: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [String(c._id), c.articleCount]));
    const enriched = categories.map((cat) => ({
      ...cat,
      articleCount: countMap.get(String(cat._id)) || 0,
    }));

    return res.json({ success: true, categories: enriched });
  } catch (error) {
    return next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const { name, description, color, order, showInNavbar, isActive } = req.body;
    const slug = await generateUniqueSlug(Category, name);

    const category = await Category.create({
      name: String(name || '').trim(),
      slug,
      description: description || '',
      color: color || '#C8102E',
      order: Number.isFinite(Number(order)) ? Number(order) : 99,
      showInNavbar: showInNavbar !== undefined ? Boolean(showInNavbar) : true,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, description, color, order, showInNavbar, isActive } = req.body;
    if (name && name.trim() !== category.name) {
      category.name = name.trim();
      category.slug = await generateUniqueSlug(Category, name, category._id);
    }
    if (description !== undefined) category.description = description;
    if (color !== undefined) category.color = color;
    if (order !== undefined) category.order = Number(order);
    if (showInNavbar !== undefined) category.showInNavbar = Boolean(showInNavbar);
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();
    return res.json({
      success: true,
      message: 'Category updated successfully',
      category,
    });
  } catch (error) {
    return next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const articleCount = await NewsArticle.countDocuments({ category: req.params.id });
    if (articleCount > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete category with ${articleCount} existing article(s). Reassign articles first.`,
      });
    }

    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    return res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getPublicCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
