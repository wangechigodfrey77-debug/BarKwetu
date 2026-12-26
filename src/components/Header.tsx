import React from 'react';
import { useStore } from '../context/StoreContext';
import { ShoppingBag, User as UserIcon, Shield, Search, PackageCheck, Bike, Coins, Phone, MessageCircle, X } from 'lucide-react';
import { TopNotificationBar } from './TopNotificationBar';

export const Header: React.FC = () => {
  const {
    activeView,
    setActiveView,
    cart,
    setIsCartOpen,
    currentUser,
    setIsAuthModalOpen,
    setSelectedCategorySlug,
    settings,
    openProfileModal,
    openAuthModal,
    searchQuery,
    setSearchQuery,
  } = useStore();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const userCoins = currentUser?.kwetuCoins ?? 0;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0d0e12]/95 backdrop-blur-md border-b border-zinc-800/80 shadow-md">
      {/* High-Visibility Persistent Top Notification Bar */}
      <TopNotificationBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-3 sm:gap-4">
        {/* Zone 1: Single text element Brand Zone with Hotline directly below */}
        <div className="flex flex-col items-start shrink-0">
          <button
            onClick={() => {
              setSelectedCategorySlug(null);
              setActiveView('store');
            }}
            className="group text-xl sm:text-2xl font-serif font-bold tracking-tight text-white hover:text-[#e63946] transition-all flex items-center gap-2 cursor-pointer leading-tight"
          >
            {/* Kickass Maasai Shield & Spear SVG Logo */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e63946] via-[#d4af37] to-[#1d3557] p-0.5 shadow-lg shadow-[#e63946]/40 group-hover:scale-105 transition-transform flex items-center justify-center shrink-0">
              <div className="w-full h-full bg-[#0b0c10] rounded-[10px] flex items-center justify-center relative overflow-hidden">
                <svg viewBox="0 0 36 36" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Crossed Spears */}
                  <line x1="6" y1="6" x2="30" y2="30" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" />
                  <line x1="30" y1="6" x2="6" y2="30" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" />
                  {/* Maasai Oval Shield */}
                  <ellipse cx="18" cy="18" rx="8" ry="11" fill="#e63946" stroke="#ffffff" strokeWidth="1.5" />
                  <path d="M10 18H26" stroke="#ffffff" strokeWidth="2" />
                  <path d="M12 12C15 15 21 15 24 12" stroke="#ffffff" strokeWidth="1.5" />
                  <path d="M12 24C15 21 21 21 24 24" stroke="#ffffff" strokeWidth="1.5" />
                  <circle cx="18" cy="18" r="2.5" fill="#1d3557" />
                </svg>
              </div>
            </div>
            <div className="flex flex-col text-left">
              <span className="tracking-wider flex items-center gap-1">
                <span>{settings.storeName}</span>
                <span className="text-[#e63946] text-xs font-mono font-bold px-1.5 py-0.2 rounded bg-[#e63946]/10 border border-[#e63946]/30">KE</span>
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#d4af37] font-sans font-semibold">
                Premium Spirits
              </span>
            </div>
          </button>

          {/* WhatsApp / Call Hotline Button below BarKwetu */}
          <div className="flex items-center gap-1.5 mt-0.5">
            <a
              href="https://wa.me/254112294835?text=Hello%20BarKwetu%20Karatina%2C%20I%20would%20like%20to%20place%20an%20order%20or%20make%20an%20inquiry."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#25D366] text-[10px] font-bold border border-[#25D366]/30 transition"
              title="Chat on WhatsApp (+254 112 294 835)"
            >
              <MessageCircle className="w-2.5 h-2.5 fill-[#25D366] stroke-none" />
              <span>WhatsApp</span>
            </a>

            <a
              href="tel:+254112294835"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#d4af37]/15 hover:bg-[#d4af37]/25 text-[#d4af37] text-[10px] font-bold border border-[#d4af37]/30 transition font-mono"
              title="Call BarKwetu Hotline (254112294835)"
            >
              <Phone className="w-2.5 h-2.5 text-[#d4af37]" />
              <span>0112 294 835</span>
            </a>
          </div>
        </div>

        {/* Zone 2: Floating Header Search Bar (Always accessible at top) */}
        <div className="flex-1 max-w-md mx-2 hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeView !== 'store') setActiveView('store');
              }}
              placeholder="Search whiskies, gins, tequila, wines..."
              className="w-full bg-white border border-amber-900/30 focus:border-[#8a7019] rounded-xl pl-10 pr-9 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:outline-none shadow-md transition-all font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-900 p-0.5"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Zone 3: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-medium text-zinc-300">
          <button
            onClick={() => {
              setSelectedCategorySlug('whisky');
              setActiveView('store');
            }}
            className="hover:text-[#d4af37] transition-colors py-1 cursor-pointer whitespace-nowrap"
          >
            Whisky
          </button>
          <button
            onClick={() => {
              setSelectedCategorySlug('gin');
              setActiveView('store');
            }}
            className="hover:text-[#d4af37] transition-colors py-1 cursor-pointer whitespace-nowrap"
          >
            Gin
          </button>
          <button
            onClick={() => {
              setSelectedCategorySlug('tequila');
              setActiveView('store');
            }}
            className="hover:text-[#d4af37] transition-colors py-1 cursor-pointer whitespace-nowrap"
          >
            Tequila
          </button>
          <button
            onClick={() => {
              setSelectedCategorySlug(null);
              setActiveView('store');
            }}
            className="hover:text-[#d4af37] transition-colors py-1 cursor-pointer whitespace-nowrap"
          >
            All Spirits
          </button>
          <button
            onClick={() => setActiveView('track-order')}
            className={`flex items-center gap-1.5 transition-colors py-1 cursor-pointer whitespace-nowrap ${
              activeView === 'track-order' ? 'text-[#d4af37]' : 'hover:text-[#d4af37]'
            }`}
          >
            <PackageCheck className="w-4 h-4 text-[#d4af37]" />
            <span>Track Delivery</span>
          </button>
        </nav>

        {/* Zone 4: Primary actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Track order mobile link */}
          <button
            onClick={() => setActiveView('track-order')}
            className="lg:hidden p-2 text-zinc-300 hover:text-[#d4af37] rounded-lg transition-colors cursor-pointer"
            title="Track Delivery"
          >
            <PackageCheck className="w-5 h-5" />
          </button>

          {/* User Account / Loyalty / Admin / Rider Button */}
          {currentUser ? (
            currentUser.role === 'admin' || currentUser.role === 'superadmin' ? (
              <button
                onClick={() => setActiveView(activeView === 'admin' ? 'store' : 'admin')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#d4af37]/10 text-[#d4af37] border border-[#d4af37]/30 hover:bg-[#d4af37]/20 transition-all cursor-pointer whitespace-nowrap"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Panel</span>
                <span className="sm:hidden">Admin</span>
              </button>
            ) : currentUser.role === 'rider' ? (
              <button
                onClick={() => setActiveView('rider')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all cursor-pointer whitespace-nowrap"
              >
                <Bike className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Rider Portal</span>
                <span className="sm:hidden">Rider</span>
              </button>
            ) : (
              <button
                onClick={() => openProfileModal('coins')}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700/80 hover:border-[#d4af37]/50 transition-all cursor-pointer group"
                title="View Kwetu Coins Wallet"
              >
                <div className="w-6 h-6 rounded-md bg-[#d4af37]/20 flex items-center justify-center text-[#d4af37] group-hover:scale-105 transition-transform">
                  <Coins className="w-3.5 h-3.5" />
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-[10px] text-zinc-400 leading-none">Kwetu Coins</p>
                  <p className="text-xs font-bold text-[#d4af37] font-mono">{userCoins}</p>
                </div>
              </button>
            )
          ) : (
            <button
              onClick={() => openAuthModal('signin', 'header')}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 transition-all cursor-pointer whitespace-nowrap"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Cart Drawer Trigger Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2.5 sm:px-3.5 sm:py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-xs hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 shadow-md shadow-[#d4af37]/20 cursor-pointer"
            aria-label="Shopping Basket"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden md:inline">Basket</span>
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-zinc-900 text-[#d4af37] border border-[#d4af37]/50 text-[10px] font-mono font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Floating Search Bar Sub-Row */}
      <div className="sm:hidden px-4 pb-2.5 pt-1 border-t border-zinc-800/60 bg-[#0d0e12]">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeView !== 'store') setActiveView('store');
            }}
            placeholder="Search whiskies, gins, tequila, wines..."
            className="w-full bg-white border border-amber-900/30 focus:border-[#8a7019] rounded-xl pl-9 pr-8 py-2 text-xs text-zinc-900 placeholder-zinc-500 focus:outline-none shadow-md font-medium"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-2 text-zinc-500 hover:text-zinc-900 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
