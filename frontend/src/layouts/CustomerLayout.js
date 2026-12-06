import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  LogOut,
  Menu,
  X,
  Sparkles,
  Package,
  LayoutDashboard,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import Logo from '../components/Logo';
import CartDrawer from '../components/CartDrawer';
import SmartBiteAIWidget from '../components/SmartBiteAIWidget';
import useAuth from '../hooks/useAuth';
import useCart from '../hooks/useCart';

const CustomerLayout = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount, setIsCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-500' : 'text-charcoal-800 hover:text-brand-500'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3.5 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/menu" className={navLinkClass}>
              Menu
            </NavLink>
            <NavLink to="/ai-assistant" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-brand-500" />
                SmartBite AI
              </span>
            </NavLink>
            {isAuthenticated && (
              <NavLink to="/orders" className={navLinkClass}>
                My Orders
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-xs font-semibold transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-brand-400" />
                Admin
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 font-semibold text-sm transition-colors"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-4 h-4 text-brand-600" />
              <span className="hidden sm:inline">Cart</span>
              {itemCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-brand-500 text-white text-xs font-bold">
                  {itemCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-stone-200 hover:bg-stone-50 text-sm font-semibold text-charcoal-800 transition-colors"
                >
                  <User className="w-4 h-4 text-brand-500" />
                  <span className="max-w-[110px] truncate">{user?.fullName?.split(' ')[0]}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-xl border border-stone-200 hover:bg-rose-50 hover:border-rose-200 text-stone-600 hover:text-rose-600 transition-colors"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-charcoal-800 hover:bg-stone-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl bg-charcoal-900 hover:bg-charcoal-800 text-white text-sm font-semibold transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-xl border border-stone-200 text-charcoal-800"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-4 space-y-3 animate-fade-in">
            <div className="flex flex-col space-y-2">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-stone-50">
                Home
              </Link>
              <Link to="/menu" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-stone-50">
                Menu
              </Link>
              <Link to="/ai-assistant" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold text-brand-600 hover:bg-brand-50 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                SmartBite AI Assistant
              </Link>
              <Link to="/cart" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-stone-50">
                Cart ({itemCount})
              </Link>
              {isAuthenticated ? (
                <>
                  <Link to="/orders" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-stone-50 flex items-center gap-2">
                    <Package className="w-4 h-4" />
                    My Orders
                  </Link>
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold hover:bg-stone-50 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-lg text-sm font-semibold bg-charcoal-900 text-white">
                      SmartBite Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 rounded-xl border border-stone-200 text-sm font-semibold">
                    Sign In
                  </Link>
                  <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="text-center py-2.5 rounded-xl bg-brand-500 text-white text-sm font-semibold">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-charcoal-950 text-stone-300 border-t border-charcoal-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Logo dark />
            <p className="text-sm text-stone-400 leading-relaxed">
              Fresh, chef-driven culinary craft paired with SmartBite AI to help every guest discover their ideal meal effortlessly.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/" className="hover:text-brand-400 transition-colors">Home</Link></li>
              <li><Link to="/menu" className="hover:text-brand-400 transition-colors">Full Menu</Link></li>
              <li><Link to="/ai-assistant" className="hover:text-brand-400 transition-colors">SmartBite AI</Link></li>
              <li><Link to="/cart" className="hover:text-brand-400 transition-colors">Shopping Cart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Account & Portal</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/orders" className="hover:text-brand-400 transition-colors">Track Orders</Link></li>
              <li><Link to="/profile" className="hover:text-brand-400 transition-colors">Customer Profile</Link></li>
              <li><Link to="/login" className="hover:text-brand-400 transition-colors">Customer Sign In</Link></li>
              <li><Link to="/admin/login" className="hover:text-brand-400 transition-colors">SmartBite Admin</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Visit & Contact</h4>
            <ul className="space-y-3 text-sm text-stone-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span>100 Culinary Plaza, Kohat, Khyber Pakhtunkhwa, Pakistan</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                <span>0345 5133020</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                <span>fahadullah.dev@gmail.com</span>
              </li>
              <li className="text-xs text-stone-500 pt-1">
                Open Daily: 10:00 AM – 11:00 PM • Cash on Delivery
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-charcoal-800 py-5 text-center text-xs text-stone-500">
          © {new Date().getFullYear()} SmartBite Restaurant Platform. SmartBite AI powered by Groq API.
        </div>
      </footer>

      <CartDrawer />
      <SmartBiteAIWidget />
    </div>
  );
};

export default CustomerLayout;
