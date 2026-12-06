import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  X,
  Send,
  Trash2,
  MessageSquare,
  Compass,
  ShoppingBag,
  AlertCircle,
} from 'lucide-react';
import api from '../services/api';
import useCart from '../hooks/useCart';
import FoodImage from './FoodImage';
import { formatCurrency } from '../utils/formatters';

const SUGGESTED_QUESTIONS = [
  'What should I eat today?',
  'Recommend something under $10',
  'Suggest a popular pizza',
  'Recommend vegetarian food',
  'Recommend something spicy',
  'Recommend food for a family',
];

const INITIAL_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! I'm SmartBite AI. Ask me about our live menu, prices, ingredients, delivery details, or tell me what flavors you're craving!",
};

const STORAGE_KEY = 'smartbite_ai_chat_history';

const SmartBiteAIWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('chat'); // 'chat' | 'recommend'
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [INITIAL_MESSAGE];
    } catch {
      return [INITIAL_MESSAGE];
    }
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Recommendation mode state
  const [recQuery, setRecQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [recResult, setRecResult] = useState(null);

  const messagesEndRef = useRef(null);
  const { addItem } = useCart();

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    if (isOpen && mode === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, mode]);

  const sendChatMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading) return;

    setError('');
    const nextUserMsg = { role: 'user', content: text };
    const updatedMessages = [...messages, nextUserMsg];
    setMessages(updatedMessages);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      const historyPayload = updatedMessages.slice(-8).map((m) => ({
        role: m.role,
        content: m.content,
      }));
      const { data } = await api.post('/ai/chat', {
        message: text,
        history: historyPayload,
      });

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply },
      ]);
    } catch (err) {
      setError(err.message || 'SmartBite AI could not respond right now.');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (e, presetQuery) => {
    if (e) e.preventDefault();
    const queryText = (presetQuery ?? recQuery).trim();
    if (!queryText || loading) return;

    setError('');
    setLoading(true);
    if (presetQuery) setRecQuery(presetQuery);

    try {
      const { data } = await api.post('/ai/recommendations', {
        query: queryText,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      });
      setRecResult(data);
    } catch (err) {
      setError(err.message || 'Could not fetch SmartBite AI recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    setMessages([INITIAL_MESSAGE]);
    setError('');
    sessionStorage.removeItem(STORAGE_KEY);
  };

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-charcoal-900 hover:bg-charcoal-800 text-white shadow-2xl ring-2 ring-brand-500/80 transition-all hover:scale-105"
          aria-label="Open SmartBite AI Assistant"
        >
          <span className="w-7 h-7 rounded-full bg-brand-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </span>
          <span className="font-semibold text-sm">Ask SmartBite AI</span>
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[420px] h-[600px] max-h-[85vh] bg-white rounded-2xl shadow-2xl border border-stone-200 flex flex-col overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="px-4 py-3.5 bg-charcoal-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">SmartBite AI</h3>
                <p className="text-[11px] text-stone-300">Powered by Groq API • Live Menu Grounded</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {mode === 'chat' && (
                <button
                  type="button"
                  onClick={clearHistory}
                  title="Clear conversation"
                  className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close SmartBite AI"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 bg-stone-100 p-1 border-b border-stone-200">
            <button
              type="button"
              onClick={() => {
                setMode('chat');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'chat'
                  ? 'bg-white text-charcoal-900 shadow-sm'
                  : 'text-stone-600 hover:text-charcoal-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-brand-500" />
              Chat Assistant
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('recommend');
                setError('');
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                mode === 'recommend'
                  ? 'bg-white text-charcoal-900 shadow-sm'
                  : 'text-stone-600 hover:text-charcoal-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-brand-500" />
              Dish Recommender
            </button>
          </div>

          {error && (
            <div className="mx-3 mt-3 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50/70">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-brand-500 text-white rounded-br-sm'
                          : 'bg-white text-charcoal-800 border border-stone-200 rounded-bl-sm shadow-xs'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-stone-500 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-500 animate-bounce" />
                      SmartBite AI is thinking...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Suggested prompts */}
              <div className="px-3 py-2 border-t border-stone-100 bg-white flex gap-1.5 overflow-x-auto">
                {SUGGESTED_QUESTIONS.slice(0, 4).map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => sendChatMessage(q)}
                    className="shrink-0 px-2.5 py-1 rounded-full bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-medium transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendChatMessage();
                }}
                className="p-3 border-t border-stone-200 bg-white flex items-center gap-2"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask SmartBite AI about our menu..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="p-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white transition-colors"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50/70">
              <form onSubmit={fetchRecommendations} className="space-y-2.5 bg-white p-3.5 rounded-xl border border-stone-200">
                <input
                  type="text"
                  value={recQuery}
                  onChange={(e) => setRecQuery(e.target.value)}
                  placeholder="e.g., Spicy pasta, vegan bowl, family pizza..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    step="0.5"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="Max $ (optional)"
                    className="w-36 px-3 py-2 rounded-lg border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={!recQuery.trim() || loading}
                    className="flex-1 px-4 py-2 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white text-sm font-semibold transition-colors"
                  >
                    {loading ? 'Finding...' : 'Get AI Picks'}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => fetchRecommendations(null, q)}
                    className="px-2.5 py-1 rounded-full bg-white border border-stone-200 hover:border-brand-400 text-xs font-medium text-charcoal-800 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {recResult && (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-charcoal-800 bg-brand-50 border border-brand-100 rounded-xl p-3">
                    {recResult.summary}
                  </p>

                  {recResult.recommendations?.map(({ food, reason }) => (
                    <div
                      key={food._id}
                      className="bg-white rounded-xl border border-stone-200 p-3 flex gap-3 shadow-xs"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-stone-100">
                        <FoodImage src={food.image} alt={food.name} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/menu/${food._id}`}
                            onClick={() => setIsOpen(false)}
                            className="font-bold text-xs text-charcoal-900 hover:text-brand-600 line-clamp-1"
                          >
                            {food.name}
                          </Link>
                          <span className="text-xs font-bold text-brand-600 shrink-0">
                            {formatCurrency(food.price)}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-1 line-clamp-2">{reason}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            onClick={() => addItem(food, 1)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-[11px] font-semibold"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            Add to Cart
                          </button>
                          <Link
                            to={`/menu/${food._id}`}
                            onClick={() => setIsOpen(false)}
                            className="text-[11px] font-semibold text-charcoal-700 hover:text-brand-600"
                          >
                            View Dish
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default SmartBiteAIWidget;
