import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Send, Trash2, Compass, ShoppingBag, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import useCart from '../../hooks/useCart';
import FoodImage from '../../components/FoodImage';
import { formatCurrency } from '../../utils/formatters';

const SUGGESTIONS = [
  'What should I eat today?',
  'Recommend something under $10',
  'Suggest a popular pizza',
  'Recommend food for a family',
  'Suggest vegetarian food',
  'Recommend something spicy',
];

const WELCOME_MSG = {
  role: 'assistant',
  content:
    "Welcome to SmartBite AI! I'm connected directly to SmartBite's live kitchen menu. Ask me for meal recommendations, prices, ingredients, or ordering info.",
};

const AIAssistantPage = () => {
  const { addItem } = useCart();
  const [messages, setMessages] = useState([WELCOME_MSG]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');

  const [recQuery, setRecQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [dietaryPreference, setDietaryPreference] = useState('');
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState('');
  const [recData, setRecData] = useState(null);

  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (overrideText) => {
    const text = (overrideText ?? chatInput).trim();
    if (!text || chatLoading) return;

    setChatError('');
    const nextHistory = [...messages, { role: 'user', content: text }];
    setMessages(nextHistory);
    if (!overrideText) setChatInput('');
    setChatLoading(true);

    try {
      const { data } = await api.post('/ai/chat', {
        message: text,
        history: nextHistory.slice(-8),
      });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setChatError(err.message || 'SmartBite AI could not respond right now.');
    } finally {
      setChatLoading(false);
    }
  };

  const runRecommendations = async (e, preset) => {
    if (e) e.preventDefault();
    const query = (preset ?? recQuery).trim();
    if (!query || recLoading) return;

    if (preset) setRecQuery(preset);
    setRecError('');
    setRecLoading(true);

    try {
      const { data } = await api.post('/ai/recommendations', {
        query,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        dietaryPreference: dietaryPreference.trim() || undefined,
      });
      setRecData(data);
    } catch (err) {
      setRecError(err.message || 'Failed to generate AI recommendations.');
    } finally {
      setRecLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-charcoal-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-brand-400">
            <Sparkles className="w-4 h-4" />
            Powered by Groq API • Grounded in Real Menu Data
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">SmartBite AI Culinary Assistant</h1>
          <p className="text-sm text-stone-300">
            Chat naturally or get tailored dish picks matched strictly to available dishes and real prices.
          </p>
        </div>
        <Link
          to="/menu"
          className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold self-start md:self-auto"
        >
          Browse Full Menu
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Chat Panel */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 shadow-card flex flex-col h-[600px] overflow-hidden">
          <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-brand-500" />
              <h2 className="font-bold text-charcoal-900">SmartBite AI Chat</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setMessages([WELCOME_MSG]);
                setChatError('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-rose-600"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-stone-50/70">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-brand-500 text-white rounded-br-sm'
                      : 'bg-white text-charcoal-800 border border-stone-200 rounded-bl-sm'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="text-xs text-stone-500 italic">SmartBite AI is composing a response...</div>
            )}
            <div ref={endRef} />
          </div>

          {chatError && (
            <div className="mx-4 mb-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {chatError}
            </div>
          )}

          <div className="px-4 py-2 border-t border-stone-100 flex gap-2 overflow-x-auto bg-white">
            {SUGGESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={chatLoading}
                onClick={() => sendMessage(q)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-semibold"
              >
                {q}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-stone-200 flex gap-2 bg-white"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask anything about dishes, ingredients, prices, or delivery..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || chatLoading}
              className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white font-semibold text-sm inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>

        {/* AI Recommender Panel */}
        <div className="lg:col-span-5 space-y-5">
          <form
            onSubmit={runRecommendations}
            className="bg-white rounded-2xl border border-stone-200 p-5 shadow-card space-y-4"
          >
            <div className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-brand-500" />
              <h2 className="font-bold text-charcoal-900">Smart Dish Recommender</h2>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                What are you in the mood for?
              </label>
              <input
                type="text"
                required
                value={recQuery}
                onChange={(e) => setRecQuery(e.target.value)}
                placeholder="e.g. Spicy comfort food, family dinner, light salad..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                  Max Budget ($)
                </label>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone-500 mb-1">
                  Dietary Preference
                </label>
                <input
                  type="text"
                  value={dietaryPreference}
                  onChange={(e) => setDietaryPreference(e.target.value)}
                  placeholder="e.g. Vegetarian, Spicy"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={recLoading}
              className="w-full py-3 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 disabled:bg-stone-300 text-white font-bold text-sm"
            >
              {recLoading ? 'Analyzing Live Menu...' : 'Find My Perfect Dishes'}
            </button>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={recLoading}
                  onClick={() => runRecommendations(null, s)}
                  className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-brand-50 hover:text-brand-700 text-xs font-medium text-stone-700 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </form>

          {recError && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {recError}
            </div>
          )}

          {recData && (
            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-brand-50 border border-brand-200 text-sm text-brand-900 font-medium">
                {recData.summary}
              </div>

              {recData.recommendations?.map(({ food, reason }) => (
                <div
                  key={food._id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 shadow-card flex gap-3.5"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-stone-100 shrink-0">
                    <FoodImage src={food.image} alt={food.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/menu/${food._id}`}
                        className="font-bold text-sm text-charcoal-900 hover:text-brand-600 line-clamp-1"
                      >
                        {food.name}
                      </Link>
                      <span className="font-extrabold text-sm text-brand-600 shrink-0">
                        {formatCurrency(food.price)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 mt-1">{reason}</p>
                    <div className="flex items-center gap-3 mt-2.5">
                      <button
                        type="button"
                        onClick={() => addItem(food, 1)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Add to Cart
                      </button>
                      <Link
                        to={`/menu/${food._id}`}
                        className="text-xs font-semibold text-charcoal-700 hover:text-brand-600"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
