import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  LayoutDashboard,
  Layers,
  Disc3,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  ChevronRight,
  Store,
  Globe,
  Sparkles,
  Palette,
  MessageSquareText,
} from 'lucide-react';
import { cn } from '../lib/utils';

export const AdminLayout: React.FC = () => {
  const { user, signOut } = useAuth();
  const { info } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    info('Logged Out', 'You have been successfully logged out.');
    navigate('/login');
  };

  const catalogLinks = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/brands',
      label: 'Brands',
      icon: Layers,
    },
    {
      to: '/products',
      label: 'Products',
      icon: Disc3,
    },
    {
      to: '/enquiries',
      label: 'Enquiries',
      icon: MessageSquareText,
    },
  ];

  const cmsLinks = [
    {
      to: '/banners',
      label: 'Banners & Hero',
      icon: Sparkles,
      badge: 'Live',
    },
    {
      to: '/shops',
      label: 'Store Locations',
      icon: Store,
    },
    {
      to: '/footer-settings',
      label: 'Footer Settings',
      icon: Globe,
    },
    {
      to: '/card-designs',
      label: 'Card & Section Designs',
      icon: Palette,
      badge: 'New',
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row antialiased text-slate-900">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-white text-slate-900 px-4 py-3.5 flex items-center justify-between border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 p-0.5 flex items-center justify-center shadow-sm">
            <img src="/logo.jpg" alt="Vishnu Enterprises" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-wider uppercase text-slate-900 font-sans">
              Vishnu <span className="text-red-600">Enterprises</span>
            </span>
            <span className="block text-[10px] tracking-widest text-slate-500 font-semibold uppercase -mt-0.5">
              Admin Portal
            </span>
          </div>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 focus:outline-none"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6 text-slate-700" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Desktop & Mobile Drawer */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-white text-slate-700 flex flex-col border-r border-slate-200/90 transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen md:sticky md:top-0 shadow-sm',
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 p-1 flex items-center justify-center shadow-sm shrink-0">
              <img src="/logo.jpg" alt="Vishnu Enterprises" className="w-full h-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-sm tracking-wide text-slate-900 leading-tight">
                VISHNU <span className="text-red-600">ENTERPRISES</span>
              </div>
              <span className="text-[10px] tracking-wider text-slate-500 font-semibold uppercase block mt-0.5">
                Executive Tyre Portal
              </span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">
          {/* Section 1: Core Catalog */}
          <div>
            <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Core Catalog
            </div>
            <div className="space-y-1">
              {catalogLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group relative',
                        isActive
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'w-5 h-5 transition-transform group-hover:scale-110',
                            isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-800'
                          )}
                        />
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm shadow-white" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* Section 2: Website CMS */}
          <div>
            <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              <span>Website CMS</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-red-50 text-red-600 border border-red-200 font-bold uppercase">
                Storefront
              </span>
            </div>
            <div className="space-y-1">
              {cmsLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group relative',
                        isActive
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'w-5 h-5 transition-transform group-hover:scale-110',
                            isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-800'
                          )}
                        />
                        <span>{item.label}</span>
                        {item.badge && !isActive && (
                          <span className="ml-auto text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-50 text-red-600 border border-red-200">
                            {item.badge}
                          </span>
                        )}
                        {isActive && (
                          <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm shadow-white" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>

        {/* User Profile & Logout Area */}
        <div className="p-4 border-t border-slate-200/80 bg-slate-50/80">
          <div className="flex items-center gap-3 px-2 py-2 mb-3">
            <div className="w-9 h-9 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-sm font-bold text-red-600 uppercase">
              {user?.email?.charAt(0) || 'V'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {user?.email?.split('@')[0] || 'Administrator'}
                </span>
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              </div>
              <span className="text-[11px] text-slate-500 truncate block">
                {user?.email || 'admin@vishnuenterprises.com'}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-700 bg-white hover:bg-red-50 hover:text-red-600 hover:border-red-200 border border-slate-200 shadow-sm transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Navbar */}
        <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/90 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="font-semibold text-slate-900 tracking-tight">Vishnu Enterprises</span>
            <ChevronRight className="w-4 h-4 text-slate-400" />
            <span className="text-xs uppercase font-bold tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-200">
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Storage & DB Connected</span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
