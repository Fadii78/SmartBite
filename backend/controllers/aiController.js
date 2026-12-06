const Food = require('../models/Food');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');
const { getAISalesFacts } = require('../services/analyticsService');
const {
  getAIStatus,
  chatWithSmartBiteAI,
  recommendFoodWithAI,
  generateFoodDescriptionWithAI,
  generateSalesInsightsWithAI,
} = require('../services/groqService');

const chat = asyncHandler(async (req, res) => {
  const { message, history } = req.body;

  const availableFoods = await Food.find({ isAvailable: true })
    .populate('category', 'name')
    .sort({ orderCount: -1 })
    .lean();

  const result = await chatWithSmartBiteAI({
    message,
    history,
    menuItems: availableFoods,
  });

  res.status(200).json({
    success: true,
    ...result,
  });
});

const recommendations = asyncHandler(async (req, res) => {
  const { query, maxPrice, dietaryPreference } = req.body;

  const availableFoods = await Food.find({ isAvailable: true })
    .populate('category', 'name')
    .sort({ orderCount: -1 })
    .lean();

  const result = await recommendFoodWithAI({
    query,
    maxPrice,
    dietaryPreference,
    menuItems: availableFoods,
  });

  res.status(200).json({
    success: true,
    ...result,
  });
});

const generateDescription = asyncHandler(async (req, res) => {
  const { name, ingredients, category, categoryName, additionalDetails } = req.body;

  let resolvedCategoryName = categoryName || '';
  if (!resolvedCategoryName && category) {
    const catDoc = await Category.findById(category).lean();
    if (catDoc) resolvedCategoryName = catDoc.name;
  }

  const result = await generateFoodDescriptionWithAI({
    name,
    ingredients,
    categoryName: resolvedCategoryName,
    additionalDetails,
  });

  res.status(200).json({
    success: true,
    ...result,
  });
});

const salesInsights = asyncHandler(async (req, res) => {
  const facts = await getAISalesFacts();
  const result = await generateSalesInsightsWithAI({ facts });

  res.status(200).json({
    success: true,
    ...result,
  });
});

const status = asyncHandler(async (req, res) => {
  const aiStatus = getAIStatus();
  res.status(200).json({
    success: true,
    ...aiStatus,
  });
});

module.exports = {
  chat,
  recommendations,
  generateDescription,
  salesInsights,
  status,
};
