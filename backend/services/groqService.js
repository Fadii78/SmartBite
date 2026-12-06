const axios = require('axios');
const ApiError = require('../utils/ApiError');

const DEFAULT_GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

const getGroqConfig = () => {
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  const apiUrl = (process.env.GROQ_API_URL || DEFAULT_GROQ_URL).trim();
  const model = (process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL).trim();

  const isConfigured = Boolean(
    apiKey &&
      apiKey !== 'your_groq_api_key_here' &&
      !apiKey.startsWith('replace_with')
  );

  return {
    apiKey,
    apiUrl,
    model,
    isConfigured,
  };
};

const getAIStatus = () => {
  const { apiUrl, model, isConfigured } = getGroqConfig();
  return {
    assistantName: 'SmartBite AI',
    provider: 'Groq API',
    endpoint: apiUrl,
    model,
    configured: isConfigured,
    status: isConfigured ? 'connected' : 'not_configured',
    message: isConfigured
      ? 'SmartBite AI is configured and ready via Groq API.'
      : 'Groq API key is not configured in backend/.env.',
  };
};

const extractJSON = (text) => {
  if (!text || typeof text !== 'string') return null;
  const trimmed = text.trim();

  try {
    return JSON.parse(trimmed);
  } catch (e) {
    // Try extracting JSON block from markdown fences or braces
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch (e) {
      // Fall through
    }
  }

  const objectMatch = trimmed.match(/\{[\s\S]*\}/);
  if (objectMatch) {
    try {
      return JSON.parse(objectMatch[0]);
    } catch (e) {
      return null;
    }
  }

  return null;
};

const callGroqChat = async ({
  messages,
  temperature = 0.4,
  maxTokens = 900,
  jsonMode = false,
}) => {
  const { apiKey, apiUrl, model, isConfigured } = getGroqConfig();

  if (!isConfigured) {
    throw new ApiError(
      503,
      'SmartBite AI is currently unavailable because GROQ_API_KEY is not configured on the server.'
    );
  }

  const payload = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
  };

  if (jsonMode) {
    payload.response_format = { type: 'json_object' };
  }

  try {
    const response = await axios.post(apiUrl, payload, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    const content = response.data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new ApiError(502, 'SmartBite AI received an empty response from Groq API.');
    }

    return {
      content: content.trim(),
      model: response.data?.model || model,
      usage: response.data?.usage || null,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Retry once without jsonMode if a specific model rejects response_format
    if (
      jsonMode &&
      error.response?.status === 400 &&
      JSON.stringify(error.response?.data || '').toLowerCase().includes('response_format')
    ) {
      return callGroqChat({ messages, temperature, maxTokens, jsonMode: false });
    }

    const upstreamStatus = error.response?.status;
    if (upstreamStatus === 401 || upstreamStatus === 403) {
      throw new ApiError(502, 'SmartBite AI authentication with Groq API failed. Please verify the server API key.');
    }
    if (upstreamStatus === 429) {
      throw new ApiError(429, 'SmartBite AI is receiving high traffic right now. Please try again in a moment.');
    }
    if (upstreamStatus === 404 || upstreamStatus === 400) {
      const upstreamMsg = error.response?.data?.error?.message || 'Invalid Groq API request or unsupported model.';
      throw new ApiError(502, `SmartBite AI provider error: ${upstreamMsg}`);
    }

    throw new ApiError(502, 'Unable to reach SmartBite AI service right now. Please try again shortly.');
  }
};

const formatMenuForPrompt = (menuItems) => {
  if (!menuItems || menuItems.length === 0) {
    return 'No dishes are currently available on the menu.';
  }

  return menuItems
    .map((item) => {
      const categoryName = item.category?.name || 'Uncategorized';
      const ingredients = Array.isArray(item.ingredients) && item.ingredients.length > 0
        ? item.ingredients.join(', ')
        : 'Not specified';
      const tags = Array.isArray(item.dietaryTags) && item.dietaryTags.length > 0
        ? item.dietaryTags.join(', ')
        : 'None';
      return `- ID: ${item._id} | Name: ${item.name} | Category: ${categoryName} | Price: $${Number(item.price).toFixed(2)} | PopularityOrders: ${item.orderCount || 0} | Rating: ${item.rating || 4.8} | Tags: ${tags} | Ingredients: ${ingredients} | Description: ${item.description}`;
    })
    .join('\n');
};

const chatWithSmartBiteAI = async ({ message, history = [], menuItems = [] }) => {
  const menuContext = formatMenuForPrompt(menuItems);

  const systemPrompt = `You are SmartBite AI, the intelligent, warm, and helpful culinary assistant for the SmartBite restaurant.

STRICT GROUNDING RULES:
1. You must ONLY recommend, describe, or quote prices for dishes listed in the LIVE AVAILABLE MENU below.
2. NEVER invent menu items, prices, ingredients, discounts, or restaurant policies.
3. All dishes listed below are currently available. If a user asks for something not on the list, politely explain that it is not currently on SmartBite's available menu and suggest real alternatives from the list.
4. Keep responses concise, friendly, structured, and practical.

RESTAURANT ORDERING FACTS:
- Restaurant Name: SmartBite
- Ordering: Customers can browse the Menu, add dishes to their Shopping Cart, and place orders at Checkout.
- Payment Method: Cash on Delivery is currently supported.
- Pricing Policy: 8% applicable tax; $3.99 delivery fee on orders under $40.00 subtotal, and FREE delivery on orders of $40.00 or more.
- Order Tracking: Customers can track orders through Pending, Confirmed, Preparing, Ready, and Delivered stages in My Orders.

LIVE AVAILABLE MENU (FROM MONGODB):
${menuContext}`;

  const sanitizedHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .filter((msg) => msg && (msg.role === 'user' || msg.role === 'assistant') && typeof msg.content === 'string')
        .map((msg) => ({
          role: msg.role,
          content: msg.content.slice(0, 1000),
        }))
    : [];

  const result = await callGroqChat({
    messages: [
      { role: 'system', content: systemPrompt },
      ...sanitizedHistory,
      { role: 'user', content: message },
    ],
    temperature: 0.4,
    maxTokens: 700,
  });

  return {
    reply: result.content,
    assistantName: 'SmartBite AI',
    model: result.model,
  };
};

const recommendFoodWithAI = async ({ query, maxPrice, dietaryPreference, menuItems = [] }) => {
  if (!menuItems || menuItems.length === 0) {
    return {
      summary: 'There are currently no available dishes on the SmartBite menu to recommend.',
      recommendations: [],
      assistantName: 'SmartBite AI',
    };
  }

  let candidateItems = menuItems;
  if (maxPrice !== undefined && maxPrice !== null && !Number.isNaN(Number(maxPrice))) {
    candidateItems = candidateItems.filter((item) => Number(item.price) <= Number(maxPrice));
  }

  if (candidateItems.length === 0) {
    return {
      summary: `We could not find any available dishes priced at or under $${Number(maxPrice).toFixed(2)}. Try increasing your budget or exploring our full menu.`,
      recommendations: [],
      assistantName: 'SmartBite AI',
    };
  }

  const menuContext = formatMenuForPrompt(candidateItems);

  const systemPrompt = `You are SmartBite AI, the food recommendation engine for SmartBite restaurant.
Analyze the customer's request and select up to 4 best matching dishes STRICTLY from the LIVE AVAILABLE MENU below.
NEVER invent dish IDs, names, or prices.
Respond ONLY with valid JSON matching this exact structure:
{
  "summary": "A brief friendly 1-2 sentence recommendation overview referencing only real dishes and prices.",
  "recommendations": [
    {
      "foodId": "exact MongoDB _id from the menu list",
      "reason": "1 short sentence explaining why this dish fits the request"
    }
  ]
}`;

  const userPrompt = `Customer request: "${query}"
${maxPrice ? `Maximum budget: $${Number(maxPrice).toFixed(2)}` : ''}
${dietaryPreference ? `Preference: ${dietaryPreference}` : ''}

LIVE AVAILABLE MENU:
${menuContext}`;

  const result = await callGroqChat({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    maxTokens: 650,
    jsonMode: true,
  });

  const parsed = extractJSON(result.content);
  const menuMap = new Map(candidateItems.map((item) => [String(item._id), item]));

  const validatedRecommendations = [];
  if (parsed && Array.isArray(parsed.recommendations)) {
    for (const rec of parsed.recommendations) {
      const matchedFood = menuMap.get(String(rec.foodId));
      if (matchedFood && !validatedRecommendations.some((v) => String(v.food._id) === String(matchedFood._id))) {
        validatedRecommendations.push({
          food: matchedFood,
          reason: typeof rec.reason === 'string' && rec.reason.trim()
            ? rec.reason.trim()
            : `Recommended from our ${matchedFood.category?.name || 'menu'} selection.`,
        });
      }
    }
  }

  return {
    summary:
      (parsed && typeof parsed.summary === 'string' && parsed.summary.trim()) ||
      'Here are our top available SmartBite AI picks based on your preferences:',
    recommendations: validatedRecommendations,
    assistantName: 'SmartBite AI',
    model: result.model,
  };
};

const generateFoodDescriptionWithAI = async ({
  name,
  ingredients = [],
  categoryName = '',
  additionalDetails = '',
}) => {
  const ingredientsText = Array.isArray(ingredients)
    ? ingredients.join(', ')
    : String(ingredients || '');

  const systemPrompt = `You are SmartBite AI, an expert culinary copywriter for SmartBite restaurant.
Generate appetizing, honest, accurate food descriptions strictly from the provided dish name, ingredients, category, and details. Do not invent allergens or cooking methods not implied or stated.
Respond ONLY with valid JSON matching this exact structure:
{
  "professionalDescription": "2-3 polished sentences highlighting flavor, texture, and key ingredients for the product details page.",
  "menuDescription": "1-2 vivid, appetizing sentences tailored for the restaurant menu card.",
  "shortDescription": "1 crisp tagline under 15 words."
}`;

  const userPrompt = `Dish Name: ${name}
Category: ${categoryName || 'Chef Special'}
Ingredients: ${ingredientsText || 'Fresh kitchen ingredients'}
Additional Details: ${additionalDetails || 'Prepared fresh to order'}`;

  const result = await callGroqChat({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.6,
    maxTokens: 500,
    jsonMode: true,
  });

  const parsed = extractJSON(result.content);
  if (!parsed || !parsed.professionalDescription) {
    throw new ApiError(502, 'SmartBite AI could not format the generated descriptions. Please try again.');
  }

  return {
    professionalDescription: String(parsed.professionalDescription || '').trim(),
    menuDescription: String(parsed.menuDescription || parsed.professionalDescription || '').trim(),
    shortDescription: String(parsed.shortDescription || '').trim(),
    assistantName: 'SmartBite AI',
    model: result.model,
  };
};

const generateSalesInsightsWithAI = async ({ facts }) => {
  if (!facts || facts.totalOrders === 0) {
    return {
      insufficientData: true,
      facts,
      insights: {
        executiveSummary:
          'Insufficient order data is available in MongoDB to generate AI sales trend insights. Once customers place orders, SmartBite AI will analyze revenue, top sellers, and actionable growth opportunities.',
        popularHighlights: [],
        weakProductObservations: [],
        orderPatternSummary: 'No completed or active orders recorded yet.',
        recommendations: [
          'Encourage initial customer orders by featuring flagship dishes on the home page.',
          'Ensure menu categories and dish availability are fully populated.',
        ],
      },
      assistantName: 'SmartBite AI',
    };
  }

  const systemPrompt = `You are SmartBite AI, a restaurant business analyst for SmartBite Admin.
You will receive EXACT aggregated sales facts computed from MongoDB.

CRITICAL RULES:
1. NEVER invent, estimate, or alter any sales numbers, percentages, order counts, or revenue figures.
2. Only cite exact numbers provided in the DATABASE FACTS JSON.
3. Clearly distinguish observed database facts from your strategic AI suggestions.
4. If the sample size is small (e.g., fewer than 5 orders), explicitly note that the sample size is limited.
5. Respond ONLY with valid JSON matching this exact structure:
{
  "executiveSummary": "2-3 sentences summarizing actual performance using only exact database numbers.",
  "popularHighlights": ["1-2 factual observations about best-selling items"],
  "weakProductObservations": ["1-2 factual observations about low-performing or zero-order items"],
  "orderPatternSummary": "1-2 sentences summarizing order statuses, average order value, and daily trend facts.",
  "recommendations": ["3 concrete, practical restaurant business suggestions clearly framed as AI recommendations"]
}`;

  const userPrompt = `DATABASE FACTS (COMPUTED FROM MONGODB):
${JSON.stringify(facts, null, 2)}`;

  const result = await callGroqChat({
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
    maxTokens: 900,
    jsonMode: true,
  });

  const parsed = extractJSON(result.content);
  if (!parsed || !parsed.executiveSummary) {
    throw new ApiError(502, 'SmartBite AI could not format the sales insights response. Please try again.');
  }

  return {
    insufficientData: facts.totalOrders < 3,
    facts,
    insights: {
      executiveSummary: String(parsed.executiveSummary || '').trim(),
      popularHighlights: Array.isArray(parsed.popularHighlights) ? parsed.popularHighlights : [],
      weakProductObservations: Array.isArray(parsed.weakProductObservations) ? parsed.weakProductObservations : [],
      orderPatternSummary: String(parsed.orderPatternSummary || '').trim(),
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
    },
    assistantName: 'SmartBite AI',
    model: result.model,
  };
};

module.exports = {
  getGroqConfig,
  getAIStatus,
  callGroqChat,
  chatWithSmartBiteAI,
  recommendFoodWithAI,
  generateFoodDescriptionWithAI,
  generateSalesInsightsWithAI,
};
