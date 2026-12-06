# SmartBite — AI-Powered Restaurant Management System

SmartBite is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) restaurant management platform featuring a **Customer Ordering Website**, a dedicated **SmartBite Admin Dashboard**, and **SmartBite AI** powered exclusively by the **Groq API**.

---

## Key Features

### Customer Website
- **Home Page**: Hero showcase, popular categories, featured dishes, best-selling items, SmartBite AI introduction, testimonials, and restaurant details.
- **Interactive Menu**: Search by name/ingredients, filter by category and maximum price, and sort by popularity, price, or newest arrivals. Only available dishes are shown to customers.
- **Dish Details**: Full description, ingredient breakdown, dietary tags, availability indicator, quantity selector, and related dishes.
- **Persistent Shopping Cart**: Add/remove items, adjust quantities, automatic 8% tax and delivery fee calculation ($3.99 standard, free on $40+ subtotals), persisted in `localStorage`.
- **Secure Checkout & Order Tracking**: Cash on Delivery checkout with strict server-side price and availability validation, plus real-time order progress tracking (`Pending` → `Confirmed` → `Preparing` → `Ready` → `Delivered`).
- **Customer Account**: Registration, JWT login, profile editing, password change, and full order history.

### SmartBite AI (Powered by Groq API)
- **AI Restaurant Assistant (`POST /api/ai/chat`)**: Floating chat drawer and dedicated assistant page grounded in live MongoDB menu availability, real prices, and restaurant policies.
- **AI Dish Recommender (`POST /api/ai/recommendations`)**: Understands budget, spice/dietary preferences, and group size, returning clickable menu cards matched strictly to available MongoDB dishes.
- **AI Menu Description Generator (`POST /api/ai/generate-description`)**: Admin tool generating professional, menu-card, and short descriptions for review and approval before saving.
- **AI Sales Insights (`POST /api/ai/sales-insights`)**: Sends real MongoDB aggregated revenue, product, and order-status metrics to Groq API while distinguishing verified database facts from AI-generated recommendations.

### SmartBite Admin Dashboard
- **Dashboard Overview**: Real-time KPIs (Revenue, Orders, Customers, Food Products, Pending Orders, Completed Orders), Recharts revenue trend charts, popular products, and recent orders.
- **Food Management**: Full CRUD, image upload (`multer`) or URL support, availability toggle, featured toggle, and integrated SmartBite AI Description Generator.
- **Category Management**: Create, edit, and safely delete categories (blocks deletion if food items depend on the category).
- **Order Management**: Search, filter by status, inspect full order details, and progress statuses with backend-enforced transition rules.
- **Customer Management**: Searchable customer directory with order counts, lifetime spend, registration dates, and order history (passwords never exposed).
- **Sales Analytics**: Daily, weekly, and monthly revenue charts, category performance, popular dishes, order status distribution, and SmartBite AI Sales Insights.
- **Admin Profile**: Profile and password management plus Groq API connection status (without ever exposing the API key).

---

## Project Structure

```text
ResturantGroq/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, User, Food, Category, Order, Analytics, AI
│   ├── middleware/      # JWT auth, RBAC, validation, upload, error handling
│   ├── models/          # Mongoose schemas (User, Category, Food, Order)
│   ├── routes/          # Express REST API routers
│   ├── services/        # Groq API service & MongoDB analytics aggregations
│   ├── tests/           # Node + Supertest integration tests
│   ├── uploads/         # Uploaded food & category images
│   ├── utils/           # Seed script, pricing/status helpers, error helpers
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/          # Favicon & HTML shell
│   ├── src/
│   │   ├── components/  # Logo, FoodCard, CartDrawer, SmartBiteAIWidget, etc.
│   │   ├── context/     # AuthContext, CartContext
│   │   ├── hooks/       # useAuth, useCart
│   │   ├── layouts/     # CustomerLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── customer/# Home, Menu, Details, Cart, Checkout, Orders, Profile, AI, Auth
│   │   │   └── admin/   # Overview, Foods, Categories, Orders, Customers, Analytics, Profile
│   │   ├── services/    # Axios API client
│   │   ├── utils/       # Formatting & client pricing helpers
│   │   ├── App.js
│   │   └── index.js
│   ├── .env.example
│   ├── tailwind.config.js
│   └── package.json
├── .gitignore
└── README.md
```

---

## Installation & Setup Guide

### Prerequisites
- **Node.js** v18+ (tested with Node v24.21.0)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI
- **Groq API Key** from [console.groq.com](https://console.groq.com)

### 1. Configure Backend Environment
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and set your secrets:
- `MONGO_URI=mongodb://127.0.0.1:27017/smartbite_db`
- `JWT_SECRET=<your_long_random_secret>`
- `GROQ_API_KEY=<your_groq_api_key>`
- `GROQ_API_URL=https://api.groq.com/openai/v1/chat/completions`
- `GROQ_MODEL=openai/gpt-oss-120b` (or another active production model supported by Groq)

### 2. Install Dependencies & Seed Database
```bash
# Backend
cd backend
npm install
npm run seed

# Frontend
cd ../frontend
cp .env.example .env
npm install --legacy-peer-deps
```

Default seeded accounts (override via `backend/.env` before seeding):
- **Admin**: `admin@smartbite.com` / `Admin@123456`
- **Customer**: `customer@smartbite.com` / `Customer@123`

### 3. Run the Application
Open two terminals:

Terminal 1 (Backend API on port `5000`):
```bash
cd backend
npm run dev
```

Terminal 2 (React Frontend on port `3000`):
```bash
cd frontend
npm start
```

- Customer Website: `http://localhost:3000`
- SmartBite Admin Login: `http://localhost:3000/admin/login`

---

## REST API Reference

| Group | Method & Endpoint | Access | Description |
|---|---|---|---|
| **Health** | `GET /api/health` | Public | API health status |
| **Auth** | `POST /api/auth/register` | Public | Register customer account |
| **Auth** | `POST /api/auth/login` | Public | Login customer or admin |
| **Auth** | `GET /api/auth/me` | Protected | Current authenticated user |
| **Users** | `GET /api/users` | Admin | List/search customers with stats |
| **Users** | `GET /api/users/:id` | Admin | Customer details & order history |
| **Users** | `PUT /api/users/profile` | Protected | Update own name, phone, address |
| **Users** | `PUT /api/users/change-password` | Protected | Update own password |
| **Food** | `GET /api/food` | Public / Admin | Browse/filter dishes (available only for public) |
| **Food** | `GET /api/food/:id` | Public | Dish details + related dishes |
| **Food** | `POST /api/food` | Admin | Create dish (JSON or multipart upload) |
| **Food** | `PUT /api/food/:id` | Admin | Update dish |
| **Food** | `DELETE /api/food/:id` | Admin | Delete dish |
| **Categories** | `GET /api/categories` | Public | List categories with item counts |
| **Categories** | `POST /api/categories` | Admin | Create category |
| **Categories** | `PUT /api/categories/:id` | Admin | Update category |
| **Categories** | `DELETE /api/categories/:id` | Admin | Delete category (blocked if products depend on it) |
| **Orders** | `POST /api/orders` | Protected | Place Cash on Delivery order (server-validated prices) |
| **Orders** | `GET /api/orders/my-orders` | Protected | Customer order history |
| **Orders** | `GET /api/orders/:id` | Owner / Admin | Order details |
| **Orders** | `GET /api/orders` | Admin | List/search/filter all orders |
| **Orders** | `PUT /api/orders/:id/status` | Admin | Update status with transition validation |
| **Analytics** | `GET /api/analytics/overview` | Admin | Revenue, orders, customers, product KPIs |
| **Analytics** | `GET /api/analytics/revenue` | Admin | Daily, weekly, monthly revenue series |
| **Analytics** | `GET /api/analytics/popular-products` | Admin | Best-selling products & category revenue |
| **Analytics** | `GET /api/analytics/order-status` | Admin | Order status distribution |
| **SmartBite AI** | `POST /api/ai/chat` | Public | Menu-grounded SmartBite AI assistant |
| **SmartBite AI** | `POST /api/ai/recommendations` | Public | Menu-grounded AI dish recommendations |
| **SmartBite AI** | `POST /api/ai/generate-description` | Admin | AI dish description generator |
| **SmartBite AI** | `POST /api/ai/sales-insights` | Admin | AI sales insights from MongoDB facts |
| **SmartBite AI** | `GET /api/ai/status` | Admin | Groq API configuration status (key hidden) |

---

## Running Tests

```bash
cd backend
npm test
```

Production frontend build check:
```bash
cd frontend
npm run build
```
