import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  Flame,
  Clock,
  ShieldCheck,
  Utensils,
  Star,
  MapPin,
  Phone,
  Truck,
} from 'lucide-react';
import api from '../../services/api';
import FoodCard from '../../components/FoodCard';
import FoodImage from '../../components/FoodImage';
import LoadingSpinner from '../../components/LoadingSpinner';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1600&q=80';

const TESTIMONIALS = [
  {
    name: 'Elena Rodriguez',
    role: 'Regular Guest',
    quote:
      'SmartBite AI helped me pick the Creamy Tuscan Rigatoni and Garlic Knots under my budget in seconds. Everything arrived piping hot!',
    rating: 5,
  },
  {
    name: 'Marcus Vance',
    role: 'Food Enthusiast',
    quote:
      'The Smoky Ember Smash Burger and Diavola Pizza taste like an upscale neighborhood bistro. Ordering and tracking are effortless.',
    rating: 5,
  },
  {
    name: 'Priya Nair',
    role: 'Family Order',
    quote:
      'Ordered the Family Feast Pizza Box for game night. Crisp crust, generous toppings, and transparent Cash on Delivery checkout.',
    rating: 5,
  },
];

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [featuredFoods, setFeaturedFoods] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, featRes, popRes] = await Promise.all([
          api.get('/categories'),
          api.get('/food?featured=true&limit=4'),
          api.get('/food?sort=popular&limit=4'),
        ]);
        setCategories(catRes.data.categories || []);
        setFeaturedFoods(featRes.data.foods || []);
        setBestSellers(popRes.data.foods || []);
      } catch (error) {
        // Section renders cleanly even if API temporarily unavailable
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative bg-charcoal-950 text-white overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="SmartBite gourmet dining spread"
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/90 to-charcoal-950/50" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-300 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5 text-brand-400" />
              Powered by SmartBite AI &amp; Fresh Culinary Craft
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              Crafted Dishes,{' '}
              <span className="text-brand-400">Intelligent</span> Cravings.
            </h1>

            <p className="text-base sm:text-lg text-stone-300 leading-relaxed">
              Explore wood-fired sourdough pizzas, hand-smashed artisan burgers, and seasonal harvest bowls — guided by SmartBite AI to match your flavor and budget.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-500/25 transition-all"
              >
                Explore Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-charcoal-900 hover:bg-stone-100 font-bold text-sm transition-all"
              >
                Order Now
              </Link>
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 hover:bg-white/10 text-white font-semibold text-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-brand-400" />
                Ask SmartBite AI
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white">30 min</p>
                <p className="text-xs text-stone-400">Avg. fresh prep &amp; dispatch</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-brand-400">100%</p>
                <p className="text-xs text-stone-400">Live menu accuracy</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">$40+</p>
                <p className="text-xs text-stone-400">Free local delivery</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Browse by Craving
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
              Popular Categories
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            View Full Menu <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading categories..." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/menu?category=${cat._id}`}
                className="group bg-white rounded-2xl border border-stone-200 p-3 hover:border-brand-400 hover:shadow-soft transition-all text-center"
              >
                <div className="h-24 rounded-xl overflow-hidden bg-stone-100 mb-3">
                  <FoodImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="font-bold text-sm text-charcoal-900 group-hover:text-brand-600 line-clamp-1">
                  {cat.name}
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  {cat.availableProductCount ?? cat.productCount ?? 0} dishes
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Food Items */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              Chef Selection
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
              Featured Signature Dishes
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            See All Dishes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading featured dishes..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredFoods.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        )}
      </section>

      {/* SmartBite AI Introduction */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-charcoal-900 text-white p-8 sm:p-12 lg:p-14 grid lg:grid-cols-2 gap-10 items-center relative overflow-hidden">
          <div className="space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Meet SmartBite AI
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">
              Not sure what to order?{' '}
              <span className="text-brand-400">Ask SmartBite AI.</span>
            </h2>
            <p className="text-stone-300 text-base leading-relaxed">
              Powered by ultra-fast Groq API inference and connected directly to our live MongoDB kitchen menu, SmartBite AI recommends real available dishes tailored to your budget, spice level, and dietary style — with zero guesswork.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Launch SmartBite AI
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm transition-colors"
              >
                Browse Menu Manually
              </Link>
            </div>
          </div>

          <div className="bg-charcoal-800/90 border border-white/10 rounded-2xl p-6 space-y-3 relative z-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-400">
              Try asking SmartBite AI
            </p>
            {[
              '“Recommend something spicy under $15”',
              '“What vegetarian bowls or pastas are available right now?”',
              '“Suggest a family-friendly dinner combo”',
              '“Tell me the ingredients in the Smoky Ember Smash Burger”',
            ].map((prompt) => (
              <Link
                key={prompt}
                to="/ai-assistant"
                className="block p-3.5 rounded-xl bg-charcoal-900/80 hover:bg-charcoal-950 border border-white/10 text-sm text-stone-200 transition-colors"
              >
                {prompt}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Selling Dishes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600 inline-flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> Guest Favorites
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
              Best-Selling Dishes
            </h2>
          </div>
          <Link
            to="/menu?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-700"
          >
            Explore Top Picks <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestSellers.map((food) => (
              <FoodCard key={food._id} food={food} />
            ))}
          </div>
        )}
      </section>

      {/* Why Choose SmartBite */}
      <section className="bg-white border-y border-stone-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
              The SmartBite Standard
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
              Why Guests Choose SmartBite
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Utensils,
                title: 'Made Fresh to Order',
                desc: 'Every burger, wood-fired pizza, and harvest bowl is prepared when your order hits the kitchen.',
              },
              {
                icon: Sparkles,
                title: 'SmartBite AI Concierge',
                desc: 'Get instant dish recommendations grounded strictly in live menu availability and real prices.',
              },
              {
                icon: Clock,
                title: 'Live Order Tracking',
                desc: 'Follow your meal step-by-step from Pending to Confirmed, Preparing, Ready, and Delivered.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent Pricing',
                desc: 'Server-verified menu pricing, simple Cash on Delivery, and free delivery on orders $40+.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="p-6 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-3"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-charcoal-900 text-base">{title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Community Love
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-charcoal-900 mt-1">
            What Our Diners Say
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.name}
              className="bg-white rounded-2xl border border-stone-200 p-6 shadow-card flex flex-col justify-between space-y-4"
            >
              <div className="flex gap-1">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-brand-500 text-brand-500" />
                ))}
              </div>
              <p className="text-sm text-stone-700 leading-relaxed">“{item.quote}”</p>
              <div className="pt-3 border-t border-stone-100">
                <p className="font-bold text-sm text-charcoal-900">{item.name}</p>
                <p className="text-xs text-stone-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Restaurant Info Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-stone-200 p-8 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-card">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-charcoal-900">SmartBite Kitchen</h3>
              <p className="text-sm text-stone-600 mt-1">
                100 Culinary Plaza, Kohat, Khyber Pakhtunkhwa, Pakistan
              </p>
              <p className="text-xs text-stone-500 mt-1">Open Daily: 10:00 AM – 11:00 PM</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-charcoal-900">Delivery &amp; Payment</h3>
              <p className="text-sm text-stone-600 mt-1">
                $3.99 delivery fee • FREE on orders $40.00+
              </p>
              <p className="text-xs text-stone-500 mt-1">Cash on Delivery accepted at your door</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-charcoal-900">Guest Support</h3>
              <p className="text-sm text-stone-600 mt-1">0345 5133020</p>
              <p className="text-xs text-stone-500 mt-1">fahadullah.dev@gmail.com</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
