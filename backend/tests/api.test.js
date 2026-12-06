const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');
const axios = require('axios');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'smartbite_test_secret_key_2026';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/smartbite_test_db';
process.env.GROQ_API_KEY = 'gsk_test_mock_key_never_exposed';
process.env.GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
process.env.GROQ_MODEL = 'openai/gpt-oss-120b';

const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Food = require('../models/Food');
const Order = require('../models/Order');

describe('SmartBite Backend API Integration Tests', () => {
  let customerToken = '';
  let secondCustomerToken = '';
  let adminToken = '';
  let categoryId = '';
  let foodId = '';
  let unavailableFoodId = '';
  let orderId = '';
  const originalAxiosPost = axios.post;

  before(async () => {
    await connectDB(process.env.MONGO_URI);
    await Promise.all([
      Order.deleteMany({}),
      Food.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);

    await User.create({
      fullName: 'Test Admin',
      email: 'admin@smartbite.test',
      password: 'AdminPassword123',
      role: 'admin',
    });
  });

  after(async () => {
    axios.post = originalAxiosPost;
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.service, 'SmartBite API');
  });

  it('POST /api/auth/register creates customer and ignores client-supplied admin role', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Alice Tester',
      email: 'alice@smartbite.test',
      password: 'Password123',
      phone: '555-111-2222',
      address: '10 Main St',
      role: 'admin',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.user.role, 'customer');
    assert.equal(res.body.user.password, undefined);
    assert.ok(res.body.token);
    customerToken = res.body.token;
  });

  it('POST /api/auth/register creates second customer for isolation tests', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Bob Tester',
      email: 'bob@smartbite.test',
      password: 'Password123',
    });
    assert.equal(res.status, 201);
    secondCustomerToken = res.body.token;
  });

  it('POST /api/auth/login authenticates admin and customer', async () => {
    const adminRes = await request(app).post('/api/auth/login').send({
      email: 'admin@smartbite.test',
      password: 'AdminPassword123',
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.user.role, 'admin');
    adminToken = adminRes.body.token;

    const custRes = await request(app).post('/api/auth/login').send({
      email: 'alice@smartbite.test',
      password: 'Password123',
    });
    assert.equal(custRes.status, 200);
    assert.equal(custRes.body.user.role, 'customer');
  });

  it('GET /api/auth/me requires valid JWT and returns user', async () => {
    const unauth = await request(app).get('/api/auth/me');
    assert.equal(unauth.status, 401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'alice@smartbite.test');
  });

  it('Rejects customer access to admin endpoints with 403', async () => {
    const res = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(res.status, 403);
  });

  it('Category & Food CRUD works and prevents deleting category with dependent food', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Test Burgers', description: 'Juicy burgers' });
    assert.equal(catRes.status, 201);
    categoryId = catRes.body.category._id;

    const foodRes = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Classic Smash Burger',
        description: 'Double beef patty with cheddar',
        price: 12.0,
        category: categoryId,
        ingredients: ['Beef', 'Cheddar', 'Brioche'],
        isAvailable: true,
        isFeatured: true,
      });
    assert.equal(foodRes.status, 201);
    foodId = foodRes.body.food._id;

    const unavailRes = await request(app)
      .post('/api/food')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Sold Out Truffle Burger',
        description: 'Limited edition',
        price: 18.0,
        category: categoryId,
        isAvailable: false,
      });
    assert.equal(unavailRes.status, 201);
    unavailableFoodId = unavailRes.body.food._id;

    // Public menu only returns available dishes
    const publicMenu = await request(app).get('/api/food');
    assert.equal(publicMenu.status, 200);
    assert.equal(publicMenu.body.foods.length, 1);
    assert.equal(publicMenu.body.foods[0]._id, foodId);

    // Prevent category deletion while foods depend on it
    const blockedDelete = await request(app)
      .delete(`/api/categories/${categoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(blockedDelete.status, 400);
  });

  it('Rejects invalid MongoDB ObjectId cleanly with 400', async () => {
    const res = await request(app).get('/api/food/not-a-valid-id');
    assert.equal(res.status, 400);
  });

  it('Order creation calculates server-side totals and rejects unavailable dishes', async () => {
    const failOrder = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ foodId: unavailableFoodId, quantity: 1 }],
        deliveryAddress: '10 Main St',
        phone: '555-111-2222',
      });
    assert.equal(failOrder.status, 400);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ foodId, quantity: 2, price: 0.01 }], // Client-tampered price ignored
        deliveryAddress: '10 Main St',
        phone: '555-111-2222',
        notes: 'Ring bell',
      });

    assert.equal(orderRes.status, 201);
    orderId = orderRes.body.order._id;
    // 2 * 12.00 = 24.00 subtotal, 8% tax = 1.92, delivery = 3.99 => total = 29.91
    assert.equal(orderRes.body.order.subtotal, 24);
    assert.equal(orderRes.body.order.tax, 1.92);
    assert.equal(orderRes.body.order.deliveryFee, 3.99);
    assert.equal(orderRes.body.order.totalAmount, 29.91);
    assert.equal(orderRes.body.order.orderStatus, 'Pending');
  });

  it('Prevents another customer from accessing order details', async () => {
    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${secondCustomerToken}`);
    assert.equal(res.status, 403);
  });

  it('Enforces valid order status transitions on backend (Pending -> Preparing -> Ready -> Delivered & Cancelled)', async () => {
    const invalidStatus = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'UnknownStatus' });
    assert.equal(invalidStatus.status, 400);

    for (const nextStatus of ['Preparing', 'Ready', 'Delivered']) {
      const stepRes = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: nextStatus });
      assert.equal(stepRes.status, 200);
      assert.equal(stepRes.body.order.orderStatus, nextStatus);
      if (nextStatus === 'Delivered') {
        assert.equal(stepRes.body.order.paymentStatus, 'Paid');
      }
    }

    // Delivered order cannot move backwards
    const reopenDelivered = await request(app)
      .put(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Pending' });
    assert.equal(reopenDelivered.status, 400);

    // Secondary order can transition Pending -> Cancelled and not reopen
    const cancelOrderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ foodId, quantity: 1 }],
        deliveryAddress: '10 Main St',
        phone: '555-111-2222',
      });
    assert.equal(cancelOrderRes.status, 201);
    const cancelOrderId = cancelOrderRes.body.order._id;

    const cancelledRes = await request(app)
      .put(`/api/orders/${cancelOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Cancelled' });
    assert.equal(cancelledRes.status, 200);
    assert.equal(cancelledRes.body.order.orderStatus, 'Cancelled');

    const reopenCancelled = await request(app)
      .put(`/api/orders/${cancelOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Preparing' });
    assert.equal(reopenCancelled.status, 400);
  });

  it('Analytics endpoints return real MongoDB aggregates', async () => {
    const ov = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(ov.status, 200);
    assert.equal(ov.body.overview.totalRevenue, 29.91);
    assert.equal(ov.body.overview.totalOrders, 2);
    assert.equal(ov.body.overview.completedOrders, 1);
    assert.equal(ov.body.overview.cancelledOrders, 1);

    const rev = await request(app)
      .get('/api/analytics/revenue?period=daily')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(rev.status, 200);
    assert.ok(rev.body.daily.length >= 1);
  });

  it('SmartBite AI endpoints integrate with Groq endpoint securely and never expose key', async () => {
    const statusRes = await request(app)
      .get('/api/ai/status')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.configured, true);
    assert.equal(statusRes.body.provider, 'Groq API');
    assert.equal(JSON.stringify(statusRes.body).includes('gsk_test_mock_key'), false);

    // Mock Groq API response
    axios.post = async (url, payload) => {
      assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
      const systemContent = payload.messages[0].content;

      if (systemContent.includes('recommendation engine')) {
        return {
          data: {
            model: 'openai/gpt-oss-120b',
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    summary: 'We recommend our Classic Smash Burger at $12.00.',
                    recommendations: [
                      { foodId, reason: 'Fresh double beef burger available now.' },
                      { foodId: unavailableFoodId, reason: 'Should be filtered out.' },
                    ],
                  }),
                },
              },
            ],
          },
        };
      }

      if (systemContent.includes('culinary copywriter')) {
        return {
          data: {
            model: 'openai/gpt-oss-120b',
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    professionalDescription: 'Seared double patties with sharp cheddar.',
                    menuDescription: 'Juicy double smash burger on toasted brioche.',
                    shortDescription: 'Double seared beef and cheddar perfection.',
                  }),
                },
              },
            ],
          },
        };
      }

      if (systemContent.includes('business analyst')) {
        return {
          data: {
            model: 'openai/gpt-oss-120b',
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    executiveSummary: 'Recorded 1 order totaling $29.91. Sample size is limited.',
                    popularHighlights: ['Classic Smash Burger sold 2 units.'],
                    weakProductObservations: ['Limited catalog data so far.'],
                    orderPatternSummary: '1 completed order.',
                    recommendations: ['Add side pairings to boost average order value.'],
                  }),
                },
              },
            ],
          },
        };
      }

      return {
        data: {
          model: 'openai/gpt-oss-120b',
          choices: [
            {
              message: {
                content: 'Try our Classic Smash Burger for $12.00!',
              },
            },
          ],
        },
      };
    };

    const chatRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'What burger do you recommend?' });
    assert.equal(chatRes.status, 200);
    assert.equal(chatRes.body.assistantName, 'SmartBite AI');
    assert.ok(chatRes.body.reply.includes('Classic Smash Burger'));

    const recRes = await request(app)
      .post('/api/ai/recommendations')
      .send({ query: 'burger' });
    assert.equal(recRes.status, 200);
    assert.equal(recRes.body.recommendations.length, 1);
    assert.equal(recRes.body.recommendations[0].food._id, foodId);

    const descRes = await request(app)
      .post('/api/ai/generate-description')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Classic Smash Burger', ingredients: ['Beef', 'Cheddar'] });
    assert.equal(descRes.status, 200);
    assert.ok(descRes.body.professionalDescription);

    const insightsRes = await request(app)
      .post('/api/ai/sales-insights')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(insightsRes.status, 200);
    assert.equal(insightsRes.body.facts.totalRevenue, 29.91);
    assert.ok(insightsRes.body.insights.executiveSummary);
  });
});
