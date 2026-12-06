import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Tags,
  ClipboardList,
  Users,
  BarChart3,
  UserCog,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import Logo from '../components/Logo';
import useAuth from '../hooks/useAuth';

const navItems = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/foods', label: 'Food Menu', icon: UtensilsCrossed },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/analytics', label: 'Analytics & AI', icon: BarChart3 },
  { to: '/admin/profile', label: 'Admin Profile', icon: UserCog },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-brand-500 text-white shadow-sm'
        : 'text-stone-300 hover:bg-charcoal-800 hover:text-white'
    }`;

  const SidebarContent = () => (
    <div className="flex flex-col h-full w-64 bg-charcoal-900 text-white">
      <div className="px-6 py-5 border-b border-charcoal-800 flex items-center justify-between">
        <Logo dark admin />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-stone-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {navItems.map(({ to, end, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setSidebarOpen(false)}
            className={linkClass}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-charcoal-800 space-y-2">
        <Link
          to="/"
          className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-charcoal-800 hover:bg-charcoal-700 text-xs font-semibold text-stone-200 transition-colors"
        >
          <span>Customer Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-brand-400" />
        </Link>

        <div className="px-4 py-2.5 rounded-xl bg-charcoal-950/60 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{user?.fullName || 'Admin'}</p>
            <p className="text-[11px] text-stone-400 truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="p-2 rounded-lg text-stone-400 hover:text-rose-400 hover:bg-charcoal-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-charcoal-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 h-full shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full lg:pl-64">
        <header className="sticky top-0 z-20 bg-white border-b border-stone-200 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-stone-200 text-charcoal-800"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-charcoal-900">
                SmartBite Admin
              </h1>
              <p className="text-xs text-stone-500 hidden sm:block">
                Restaurant Operations, Menu, Orders &amp; SmartBite AI Analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
              Admin Portal
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold text-charcoal-800 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
