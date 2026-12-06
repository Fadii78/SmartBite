import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuth from '../../hooks/useAuth';
import Logo from '../../components/Logo';

const LoginPage = ({ isAdminPortal = false }) => {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || (isAdminPortal ? '/admin' : '/');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedInUser = await login({ email, password });

      if (isAdminPortal && loggedInUser.role !== 'admin') {
        logout();
        toast.error('Access denied. Administrator credentials are required.');
        setSubmitting(false);
        return;
      }

      toast.success(`Welcome back, ${loggedInUser.fullName}!`);
      if (loggedInUser.role === 'admin' && isAdminPortal) {
        navigate('/admin', { replace: true });
      } else {
        navigate(from === '/admin/login' ? '/' : from, { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 p-8 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-3">
            <Logo admin={isAdminPortal} size="lg" />
          </div>
          <h1 className="text-2xl font-extrabold text-charcoal-900">
            {isAdminPortal ? 'SmartBite Admin Sign In' : 'Welcome Back to SmartBite'}
          </h1>
          <p className="text-sm text-stone-500">
            {isAdminPortal
              ? 'Sign in with your administrator credentials to manage the restaurant.'
              : 'Sign in to place orders, track deliveries, and manage your account.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAdminPortal ? 'admin@smartbite.com' : 'you@example.com'}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-stone-500 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:bg-stone-300 text-white font-bold text-sm shadow-sm transition-colors"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="text-center text-sm text-stone-600 space-y-2 pt-2 border-t border-stone-100">
          {!isAdminPortal ? (
            <>
              <p>
                New to SmartBite?{' '}
                <Link to="/register" className="font-bold text-brand-600 hover:text-brand-700">
                  Create an account
                </Link>
              </p>
              <p className="text-xs">
                Restaurant Staff?{' '}
                <Link to="/admin/login" className="font-semibold text-charcoal-800 hover:text-brand-600">
                  SmartBite Admin Login
                </Link>
              </p>
            </>
          ) : (
            <p>
              <Link to="/" className="font-semibold text-brand-600 hover:text-brand-700">
                ← Return to SmartBite Customer Website
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
