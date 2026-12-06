require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Food = require('../models/Food');
const Order = require('../models/Order');
const { calculateOrderTotals } = require('./orderPricing');

const categoriesData = [
  {
    name: 'Artisan Burgers',
    description: 'Hand-pressed patties, brioche buns, and house-crafted sauces grilled to order.',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Wood-Fired Pizza',
    description: '72-hour fermented sourdough crusts baked in high-heat stone ovens.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Fresh Bowls & Salads',
    description: 'Vibrant seasonal greens, roasted grains, and nutrient-packed dressings.',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pasta & Mains',
    description: 'Comforting chef-driven entrees, fresh pasta, and flame-seared proteins.',
    image: 'https://images.unsplash.com/photo-1621996346565-e3d8b6511b20?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Chef Sides & Starters',
    description: 'Crispy shareables, loaded fries, and warm artisanal starters.',
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Drinks & Desserts',
    description: 'House-brewed craft sodas, cold-pressed juices, and indulgent desserts.',
    image: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80',
  },
];

const buildFoodsData = (catMap) => [
  {
    name: 'Smoky Ember Smash Burger',
    description: 'Double seared beef patties layered with aged sharp cheddar, caramelized onions, crisp pickles, and smoky chipotle aioli on a toasted butter brioche bun.',
    price: 13.99,
    category: catMap['Artisan Burgers'],
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Beef Patty', 'Aged Cheddar', 'Caramelized Onions', 'Chipotle Aioli', 'Brioche Bun', 'Pickles'],
    dietaryTags: ['Popular', 'High Protein'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.9,
    orderCount: 48,
  },
  {
    name: 'Crispy Nashville Hot Chicken Burger',
    description: 'Buttermilk-brined crispy chicken breast glazed with fiery Nashville chili oil, cooling dill ranch slaw, and bread-and-butter pickles on warm brioche.',
    price: 12.49,
    category: catMap['Artisan Burgers'],
    image: 'https://images.unsplash.com/photo-1610440042657-612c34d95e9f?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Crispy Chicken', 'Nashville Chili Glaze', 'Dill Slaw', 'Ranch', 'Brioche Bun'],
    dietaryTags: ['Spicy', 'Popular'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.8,
    orderCount: 39,
  },
  {
    name: 'Garden Truffle Mushroom Burger',
    description: 'Roasted portobello and black bean patty topped with melted Swiss cheese, wild arugula, and roasted garlic truffle mayo.',
    price: 11.49,
    category: catMap['Artisan Burgers'],
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Portobello Mushroom', 'Black Beans', 'Swiss Cheese', 'Arugula', 'Truffle Mayo'],
    dietaryTags: ['Vegetarian'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.7,
    orderCount: 21,
  },
  {
    name: 'Margherita Classica Wood-Fired Pizza',
    description: 'San Marzano crushed tomatoes, fresh fior di latte mozzarella, hand-torn sweet basil, and extra virgin olive oil on blistered sourdough.',
    price: 14.50,
    category: catMap['Wood-Fired Pizza'],
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Sourdough Crust', 'San Marzano Tomatoes', 'Fresh Mozzarella', 'Basil', 'Olive Oil'],
    dietaryTags: ['Vegetarian', 'Popular'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.9,
    orderCount: 54,
  },
  {
    name: 'Spicy Diavola Pepperoni Pizza',
    description: 'Crispy cupped pepperoni, fiery Calabrian chili honey, mozzarella, oregano, and rich tomato sauce on hand-stretched stone-baked dough.',
    price: 16.99,
    category: catMap['Wood-Fired Pizza'],
    image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Pepperoni', 'Calabrian Chili Honey', 'Mozzarella', 'Tomato Sauce', 'Oregano'],
    dietaryTags: ['Spicy', 'Popular'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.9,
    orderCount: 62,
  },
  {
    name: 'SmartBite Family Feast Pizza Box',
    description: 'Two large 14-inch wood-fired pizzas (Margherita & Pepperoni) paired with garlic herb breadsticks and four signature dipping sauces.',
    price: 34.99,
    category: catMap['Wood-Fired Pizza'],
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
    ingredients: ['2 Large Pizzas', 'Garlic Breadsticks', 'Marinara', 'Garlic Herb Dip'],
    dietaryTags: ['Family Size', 'Best Value'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.8,
    orderCount: 28,
  },
  {
    name: 'Mediterranean Harvest Quinoa Bowl',
    description: 'Warm tri-color quinoa, roasted chickpeas, heirloom cherry tomatoes, cucumber, Kalamata olives, creamy feta, and lemon-oregano vinaigrette.',
    price: 9.75,
    category: catMap['Fresh Bowls & Salads'],
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Quinoa', 'Chickpeas', 'Cherry Tomatoes', 'Cucumber', 'Feta Cheese', 'Lemon Vinaigrette'],
    dietaryTags: ['Vegetarian', 'Under $10', 'Healthy'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.8,
    orderCount: 33,
  },
  {
    name: 'Chargrilled Teriyaki Salmon Bowl',
    description: 'Glazed Atlantic salmon fillet over steamed jasmine rice with edamame, avocado slices, pickled ginger, and toasted sesame drizzle.',
    price: 17.50,
    category: catMap['Fresh Bowls & Salads'],
    image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Atlantic Salmon', 'Jasmine Rice', 'Avocado', 'Edamame', 'Teriyaki Glaze', 'Sesame'],
    dietaryTags: ['High Protein', 'Chef Choice'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.9,
    orderCount: 26,
  },
  {
    name: 'Creamy Tuscan Rigatoni Pasta',
    description: 'Bronze-die rigatoni tossed in a velvety sun-dried tomato parmesan cream sauce with baby spinach, roasted garlic, and grilled herb chicken.',
    price: 15.99,
    category: catMap['Pasta & Mains'],
    image: 'https://images.unsplash.com/photo-1621996346565-e3d8b6511b20?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Rigatoni', 'Parmesan Cream', 'Sun-Dried Tomatoes', 'Spinach', 'Herb Chicken'],
    dietaryTags: ['Popular'],
    isAvailable: true,
    isFeatured: true,
    rating: 4.8,
    orderCount: 41,
  },
  {
    name: 'Spicy Arrabbiata Penne',
    description: 'Al dente penne pasta simmered in roasted garlic and crushed red chili tomato sauce, finished with fresh basil and aged pecorino.',
    price: 9.95,
    category: catMap['Pasta & Mains'],
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Penne Pasta', 'Crushed Chili', 'Roasted Garlic', 'Tomato Sauce', 'Pecorino'],
    dietaryTags: ['Vegetarian', 'Spicy', 'Under $10'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.6,
    orderCount: 19,
  },
  {
    name: 'Herb-Crusted Steak & Garlic Mash',
    description: 'Pan-seared flat iron steak sliced over silky roasted garlic mashed potatoes with charred broccolini and peppercorn jus.',
    price: 22.99,
    category: catMap['Pasta & Mains'],
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Flat Iron Steak', 'Garlic Mash', 'Broccolini', 'Peppercorn Jus'],
    dietaryTags: ['Chef Special', 'High Protein'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.9,
    orderCount: 24,
  },
  {
    name: 'Truffle Parmesan Crispy Fries',
    description: 'Twice-cooked golden shoestring potatoes tossed in white truffle oil, grated aged parmesan, fresh parsley, and roasted garlic dip.',
    price: 6.99,
    category: catMap['Chef Sides & Starters'],
    image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Potatoes', 'Truffle Oil', 'Parmesan', 'Parsley', 'Garlic Aioli'],
    dietaryTags: ['Vegetarian', 'Under $10', 'Popular'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.8,
    orderCount: 44,
  },
  {
    name: 'Fiery Buffalo Cauliflower Bites',
    description: 'Tempura-crisped cauliflower florets glazed in tangy spicy buffalo sauce and served with cool herb ranch dip.',
    price: 8.49,
    category: catMap['Chef Sides & Starters'],
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Cauliflower', 'Buffalo Sauce', 'Crispy Batter', 'Herb Ranch'],
    dietaryTags: ['Vegetarian', 'Spicy', 'Under $10'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.7,
    orderCount: 16,
  },
  {
    name: 'Artisan Garlic Knots (6 pcs)',
    description: 'Warm oven-baked sourdough knots brushed with roasted garlic herb butter and served with house marinara sauce.',
    price: 5.99,
    category: catMap['Chef Sides & Starters'],
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Sourdough', 'Garlic Butter', 'Parsley', 'Marinara Sauce'],
    dietaryTags: ['Vegetarian', 'Under $10'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.7,
    orderCount: 29,
  },
  {
    name: 'Warm Molten Chocolate Lava Cake',
    description: 'Rich dark Belgian chocolate cake with a warm flowing fudge center, dusted with cocoa and paired with vanilla bean cream.',
    price: 7.99,
    category: catMap['Drinks & Desserts'],
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Dark Chocolate', 'Butter', 'Cocoa', 'Vanilla Cream'],
    dietaryTags: ['Vegetarian', 'Under $10', 'Sweet'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.9,
    orderCount: 37,
  },
  {
    name: 'Blood Orange & Mint Sparkling Cooler',
    description: 'Cold-pressed Sicilian blood orange juice shaken with crushed garden mint, sparkling spring water, and a hint of agave.',
    price: 4.99,
    category: catMap['Drinks & Desserts'],
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Blood Orange', 'Fresh Mint', 'Sparkling Water', 'Agave'],
    dietaryTags: ['Vegan', 'Under $10', 'Refreshing'],
    isAvailable: true,
    isFeatured: false,
    rating: 4.8,
    orderCount: 31,
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    console.log('Clearing existing SmartBite collections...');
    await Promise.all([
      Order.deleteMany({}),
      Food.deleteMany({}),
      Category.deleteMany({}),
      User.deleteMany({}),
    ]);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@smartbite.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const adminName = process.env.ADMIN_NAME || 'SmartBite Administrator';

    await User.create({
      fullName: adminName,
      email: adminEmail,
      password: adminPassword,
      phone: '+1 (555) 234-5678',
      address: '100 Culinary Plaza, Suite 400, New York, NY',
      role: 'admin',
    });

    const customers = await User.create([
      {
        fullName: 'Maya Lin',
        email: 'customer@smartbite.com',
        password: 'Customer@123',
        phone: '+1 (555) 891-2345',
        address: '42 Mercer Street, Apt 4B, New York, NY 10013',
        role: 'customer',
      },
      {
        fullName: 'Daniel Brooks',
        email: 'daniel@example.com',
        password: 'Customer@123',
        phone: '+1 (555) 456-7890',
        address: '215 Bedford Avenue, Brooklyn, NY 11211',
        role: 'customer',
      },
      {
        fullName: 'Sofia Alvarez',
        email: 'sofia@example.com',
        password: 'Customer@123',
        phone: '+1 (555) 334-9981',
        address: '78 Lexington Avenue, Apt 9C, New York, NY 10016',
        role: 'customer',
      },
    ]);

    const createdCategories = await Category.create(categoriesData);
    const catMap = {};
    createdCategories.forEach((cat) => {
      catMap[cat.name] = cat._id;
    });

    const foods = await Food.create(buildFoodsData(catMap));
    const foodByName = new Map(foods.map((f) => [f.name, f]));

    const buildSampleOrder = ({
      customer,
      itemSpecs,
      status,
      daysAgo,
      notes = '',
    }) => {
      const items = itemSpecs.map(([name, quantity]) => {
        const doc = foodByName.get(name);
        return {
          food: doc._id,
          name: doc.name,
          price: doc.price,
          quantity,
          image: doc.image,
        };
      });
      const totals = calculateOrderTotals(items);
      const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      return {
        user: customer._id,
        customerName: customer.fullName,
        items,
        subtotal: totals.subtotal,
        tax: totals.tax,
        deliveryFee: totals.deliveryFee,
        totalAmount: totals.totalAmount,
        deliveryAddress: customer.address,
        phone: customer.phone,
        paymentMethod: 'Cash on Delivery',
        paymentStatus: status === 'Delivered' ? 'Paid' : 'Pending',
        orderStatus: status,
        notes,
        createdAt,
        updatedAt: createdAt,
      };
    };

    const sampleOrders = [
      buildSampleOrder({
        customer: customers[0],
        itemSpecs: [
          ['Smoky Ember Smash Burger', 2],
          ['Truffle Parmesan Crispy Fries', 1],
          ['Blood Orange & Mint Sparkling Cooler', 2],
        ],
        status: 'Delivered',
        daysAgo: 6,
        notes: 'Extra chipotle aioli on the side please.',
      }),
      buildSampleOrder({
        customer: customers[1],
        itemSpecs: [
          ['Spicy Diavola Pepperoni Pizza', 1],
          ['Artisan Garlic Knots (6 pcs)', 1],
        ],
        status: 'Delivered',
        daysAgo: 5,
      }),
      buildSampleOrder({
        customer: customers[2],
        itemSpecs: [
          ['SmartBite Family Feast Pizza Box', 1],
          ['Warm Molten Chocolate Lava Cake', 2],
        ],
        status: 'Delivered',
        daysAgo: 4,
        notes: 'Ring apartment 9C doorbell.',
      }),
      buildSampleOrder({
        customer: customers[0],
        itemSpecs: [
          ['Creamy Tuscan Rigatoni Pasta', 1],
          ['Mediterranean Harvest Quinoa Bowl', 1],
        ],
        status: 'Delivered',
        daysAgo: 3,
      }),
      buildSampleOrder({
        customer: customers[1],
        itemSpecs: [
          ['Crispy Nashville Hot Chicken Burger', 2],
          ['Truffle Parmesan Crispy Fries', 2],
        ],
        status: 'Delivered',
        daysAgo: 2,
      }),
      buildSampleOrder({
        customer: customers[2],
        itemSpecs: [
          ['Margherita Classica Wood-Fired Pizza', 1],
          ['Chargrilled Teriyaki Salmon Bowl', 1],
        ],
        status: 'Ready',
        daysAgo: 1,
      }),
      buildSampleOrder({
        customer: customers[0],
        itemSpecs: [
          ['Smoky Ember Smash Burger', 1],
          ['Spicy Arrabbiata Penne', 1],
        ],
        status: 'Preparing',
        daysAgo: 0.2,
      }),
      buildSampleOrder({
        customer: customers[1],
        itemSpecs: [
          ['Herb-Crusted Steak & Garlic Mash', 1],
          ['Blood Orange & Mint Sparkling Cooler', 1],
        ],
        status: 'Pending',
        daysAgo: 0.05,
        notes: 'Medium rare steak please.',
      }),
    ];

    for (const orderData of sampleOrders) {
      await Order.create(orderData);
    }

    console.log('SmartBite seed completed successfully!');
    console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
    console.log('Sample Customer login: customer@smartbite.com / Customer@123');
    console.log(`Seeded ${createdCategories.length} categories, ${foods.length} dishes, ${customers.length} customers, and ${sampleOrders.length} orders.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
