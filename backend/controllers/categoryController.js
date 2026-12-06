const Category = require('../models/Category');
const Food = require('../models/Food');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getCategories = asyncHandler(async (req, res) => {
  const [categories, foodCounts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Food.aggregate([
      {
        $group: {
          _id: '$category',
          totalCount: { $sum: 1 },
          availableCount: {
            $sum: { $cond: [{ $eq: ['$isAvailable', true] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const countMap = new Map(foodCounts.map((c) => [String(c._id), c]));

  const enriched = categories.map((cat) => {
    const counts = countMap.get(String(cat._id));
    return {
      ...cat,
      productCount: counts?.totalCount || 0,
      availableProductCount: counts?.availableCount || 0,
    };
  });

  res.status(200).json({
    success: true,
    categories: enriched,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;

  const existing = await Category.findOne({
    name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
  });
  if (existing) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';

  const category = await Category.create({
    name,
    description: description || '',
    image: imagePath,
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  if (name && name.trim().toLowerCase() !== category.name.toLowerCase()) {
    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: new RegExp(`^${name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });
    if (duplicate) {
      throw new ApiError(409, 'Another category with this name already exists.');
    }
    category.name = name;
  }

  if (description !== undefined) category.description = description;
  if (req.file) {
    category.image = `/uploads/${req.file.filename}`;
  } else if (image !== undefined) {
    category.image = image;
  }

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const dependentCount = await Food.countDocuments({ category: category._id });
  if (dependentCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete "${category.name}" because ${dependentCount} food product(s) depend on this category. Reassign or delete those products first.`
    );
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
