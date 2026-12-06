const mongoose = require('mongoose');
const Food = require('../models/Food');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const parseStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch (e) {
        // Fall back to comma split
      }
    }
    return trimmed.split(',').map((item) => item.trim()).filter(Boolean);
  }
  return [];
};

const parseBoolean = (value, defaultValue = true) => {
  if (value === undefined || value === null || value === '') return defaultValue;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    return value.toLowerCase() === 'true' || value === '1';
  }
  return Boolean(value);
};

const getFoods = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    minPrice,
    maxPrice,
    sort = 'popular',
    featured,
    includeUnavailable,
    availability,
    page = 1,
    limit = 50,
  } = req.query;

  const isAdmin = req.user?.role === 'admin';
  const filter = {};

  if (isAdmin && includeUnavailable === 'true') {
    if (availability === 'available') filter.isAvailable = true;
    if (availability === 'unavailable') filter.isAvailable = false;
  } else {
    // Public / customer menu strictly shows available items only
    filter.isAvailable = true;
  }

  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = category;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      filter.price.$lte = Number(maxPrice);
    }
    if (Object.keys(filter.price).length === 0) {
      delete filter.price;
    }
  }

  if (search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { name: regex },
      { description: regex },
      { ingredients: regex },
      { dietaryTags: regex },
    ];
  }

  let sortOption = { orderCount: -1, createdAt: -1 };
  if (sort === 'price_asc') sortOption = { price: 1, name: 1 };
  else if (sort === 'price_desc') sortOption = { price: -1, name: 1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };
  else if (sort === 'rating') sortOption = { rating: -1, orderCount: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (pageNum - 1) * limitNum;

  const [foods, total] = await Promise.all([
    Food.find(filter)
      .populate('category', 'name')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Food.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    foods,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

const getFoodById = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id)
    .populate('category', 'name description')
    .lean();

  if (!food) {
    throw new ApiError(404, 'Food item not found.');
  }

  const relatedFoods = await Food.find({
    _id: { $ne: food._id },
    category: food.category?._id || food.category,
    isAvailable: true,
  })
    .populate('category', 'name')
    .sort({ orderCount: -1 })
    .limit(4)
    .lean();

  res.status(200).json({
    success: true,
    food,
    relatedFoods,
  });
});

const createFood = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    price,
    image,
    category,
    ingredients,
    dietaryTags,
    isAvailable,
    isFeatured,
  } = req.body;

  if (!mongoose.Types.ObjectId.isValid(category)) {
    throw new ApiError(400, 'Please select a valid category.');
  }

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    throw new ApiError(404, 'Selected category does not exist.');
  }

  const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';

  const food = await Food.create({
    name,
    description,
    price: Number(price),
    image: imagePath,
    category,
    ingredients: parseStringArray(ingredients),
    dietaryTags: parseStringArray(dietaryTags),
    isAvailable: parseBoolean(isAvailable, true),
    isFeatured: parseBoolean(isFeatured, false),
  });

  const populatedFood = await Food.findById(food._id).populate('category', 'name').lean();

  res.status(201).json({
    success: true,
    message: 'Food product created successfully.',
    food: populatedFood,
  });
});

const updateFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    throw new ApiError(404, 'Food item not found.');
  }

  const {
    name,
    description,
    price,
    image,
    category,
    ingredients,
    dietaryTags,
    isAvailable,
    isFeatured,
  } = req.body;

  if (category !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(category)) {
      throw new ApiError(400, 'Please select a valid category.');
    }
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      throw new ApiError(404, 'Selected category does not exist.');
    }
    food.category = category;
  }

  if (name !== undefined) food.name = name;
  if (description !== undefined) food.description = description;
  if (price !== undefined) food.price = Number(price);
  if (ingredients !== undefined) food.ingredients = parseStringArray(ingredients);
  if (dietaryTags !== undefined) food.dietaryTags = parseStringArray(dietaryTags);
  if (isAvailable !== undefined) food.isAvailable = parseBoolean(isAvailable, food.isAvailable);
  if (isFeatured !== undefined) food.isFeatured = parseBoolean(isFeatured, food.isFeatured);

  if (req.file) {
    food.image = `/uploads/${req.file.filename}`;
  } else if (image !== undefined) {
    food.image = image;
  }

  await food.save();

  const populatedFood = await Food.findById(food._id).populate('category', 'name').lean();

  res.status(200).json({
    success: true,
    message: 'Food product updated successfully.',
    food: populatedFood,
  });
});

const deleteFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) {
    throw new ApiError(404, 'Food item not found.');
  }

  await food.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Food product deleted successfully.',
  });
});

module.exports = {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
};
