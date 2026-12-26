import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { Orb } from '../components/Orb';
import { Search, Wine, Award, Truck, Clock, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export const StorefrontView: React.FC = () => {
  const {
    products,
    categories,
    selectedCategorySlug,
    setSelectedCategorySlug,
    searchQuery,
    setSearchQuery,
    setActiveView,
  } = useStore();

  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [priceMax, setPriceMax] = useState<number>(200000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating' | 'name'>('featured');

  // Unique brands list
  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.isActive) return false;

      // Category filter
      if (selectedCategorySlug && p.categoryId !== selectedCategorySlug && p.spiritType !== selectedCategorySlug) {
        return false;
      }

      // Brand filter
      if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
        return false;
      }

      // On sale filter
      if (onlyOnSale && (!p.salePrice || p.salePrice >= p.price)) {
        return false;
      }

      // In stock filter
      if (onlyInStock && p.stock <= 0) {
        return false;
      }

      // Price filter
      const effectivePrice = p.salePrice ?? p.price;
      if (effectivePrice > priceMax) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(q);
        const matchesBrand = p.brand.toLowerCase().includes(q);
        const matchesCategory = p.categoryName.toLowerCase().includes(q);
        const matchesDescription = p.description.toLowerCase().includes(q);
        if (!matchesName && !matchesBrand && !matchesCategory && !matchesDescription) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.salePrice ?? a.price;
      const priceB = b.salePrice ?? b.price;

      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [products, categories, selectedCategorySlug, searchQuery, selectedBrand, onlyOnSale, onlyInStock, priceMax, sortBy]);

  const categoryGridSection = (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <h2 className="text-sm font-serif font-bold text-white tracking-wide uppercase text-[#e63946] flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#e63946] inline-block animate-pulse" />
          Explore Categories
        </h2>
        {selectedCategorySlug && (
          <button
            onClick={() => setSelectedCategorySlug(null)}
            className="text-[11px] text-[#e63946] hover:underline cursor-pointer font-semibold"
          >
            Show All ✕
          </button>
        )}
      </div>

      {/* Tasteful Maasai-inspired animated horizontal pills (Crimson red, deep royal blue, white borders, amber gold) */}
      <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-2 pt-0.5">
        <button
          onClick={() => {
            setSelectedCategorySlug(null);
            const catalogEl = document.getElementById('spirits-catalog');
            catalogEl?.scrollIntoView({ behavior: 'smooth' });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-1.5 shadow-md ${
            selectedCategorySlug === null
              ? 'bg-gradient-to-r from-[#e63946] to-[#b71c1c] text-white ring-2 ring-[#e63946]/70 shadow-[#e63946]/30 scale-105'
              : 'bg-[#151722] border border-[#e63946]/40 text-zinc-200 hover:border-[#e63946] hover:text-white hover:bg-[#1c1f2e]'
          }`}
        >
          <span>✨ All Spirits</span>
        </button>

        {categories.filter((c) => c.isActive).map((cat) => {
          const isSelected = selectedCategorySlug === cat.slug;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategorySlug(isSelected ? null : cat.slug);
                const catalogEl = document.getElementById('spirits-catalog');
                catalogEl?.scrollIntoView({ behavior: 'smooth' });
              }}
              className={`px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-300 cursor-pointer flex items-center gap-1.5 shadow-md active:scale-95 ${
                isSelected
                  ? 'bg-gradient-to-r from-[#e63946] to-[#b71c1c] text-white font-bold ring-2 ring-[#e63946]/70 shadow-[#e63946]/30 scale-105'
                  : 'bg-[#151722] border border-blue-900/60 text-zinc-300 hover:border-[#e63946]/80 hover:text-white hover:bg-[#1c1f2e]'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );

  const catalogSection = (
    <section id="spirits-catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Controls Bar */}
      <div className="bg-[#121318] border border-zinc-800/80 rounded-2xl p-4 sm:p-5 mb-8 shadow-xl">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Johnnie Walker, Singleton, Tanqueray, Don Julio, Tequila..."
              className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#d4af37] transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-zinc-500 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          {/* Filter Controls Row */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Brand Filter */}
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="bg-[#090a0d] border border-zinc-800 text-zinc-300 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#d4af37] cursor-pointer"
            >
              <option value="all">All Brands ({brands.length})</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            {/* Sort By */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#090a0d] border border-zinc-800 text-zinc-300 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-[#d4af37] cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Customer Rated</option>
              <option value="name">Brand Name (A-Z)</option>
            </select>

            {/* Toggle: On Sale */}
            <button
              onClick={() => setOnlyOnSale(!onlyOnSale)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                onlyOnSale
                  ? 'bg-[#d4af37] text-black border-[#d4af37]'
                  : 'bg-[#090a0d] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              On Sale
            </button>

            {/* Toggle: In Stock */}
            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                onlyInStock
                  ? 'bg-[#d4af37] text-black border-[#d4af37]'
                  : 'bg-[#090a0d] text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              In Stock Only
            </button>
          </div>
        </div>

        {/* Active Filter Tags */}
        {(selectedCategorySlug || selectedBrand !== 'all' || onlyOnSale || onlyInStock || searchQuery) && (
          <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between flex-wrap gap-2 text-xs text-zinc-400">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-zinc-500 font-medium">Active Filters:</span>
              {selectedCategorySlug && (
                <span className="bg-zinc-800 text-[#d4af37] px-2 py-0.5 rounded text-[11px]">
                  Category: {categories.find((c) => c.slug === selectedCategorySlug)?.name}
                </span>
              )}
              {selectedBrand !== 'all' && (
                <span className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[11px]">
                  Brand: {selectedBrand}
                </span>
              )}
              {onlyOnSale && (
                <span className="bg-zinc-800 text-[#d4af37] px-2 py-0.5 rounded text-[11px]">
                  On Sale Only
                </span>
              )}
              {onlyInStock && (
                <span className="bg-zinc-800 text-emerald-400 px-2 py-0.5 rounded text-[11px]">
                  In Stock Only
                </span>
              )}
              {searchQuery && (
                <span className="bg-zinc-800 text-zinc-200 px-2 py-0.5 rounded text-[11px]">
                  &quot;{searchQuery}&quot;
                </span>
              )}
            </div>

            <button
              onClick={() => {
                setSelectedCategorySlug(null);
                setSelectedBrand('all');
                setOnlyOnSale(false);
                setOnlyInStock(false);
                setSearchQuery('');
              }}
              className="text-xs text-[#d4af37] hover:underline font-semibold cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* Results Counter */}
      <div className="flex items-center justify-between mb-6 text-xs text-zinc-400">
        <span className="tabular-nums font-medium">
          Showing <strong className="text-white">{filteredProducts.length}</strong> spirits in stock
          {searchQuery && <span className="text-[#d4af37] ml-1.5">(Search results for &quot;{searchQuery}&quot;)</span>}
        </span>
        <span className="text-zinc-500 hidden sm:inline">
          Fixed KSh 100 Express Delivery on Every Order
        </span>
      </div>

      {/* Product Cards Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center bg-[#121318] border border-zinc-800 rounded-2xl p-8">
          <Wine className="w-16 h-16 stroke-1 text-zinc-600 mx-auto mb-4" />
          <h3 className="text-xl font-serif font-bold text-white mb-2">No Spirits Found</h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto mb-6">
            We couldn&apos;t find any bottles matching your exact filters. Try clearing your search or switching categories.
          </p>
          <button
            onClick={() => {
              setSelectedCategorySlug(null);
              setSelectedBrand('all');
              setOnlyOnSale(false);
              setOnlyInStock(false);
              setSearchQuery('');
            }}
            className="py-2.5 px-6 rounded-xl bg-[#d4af37] text-black text-xs font-semibold hover:brightness-110 transition-all cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, idx) => (
            <ProductCard key={`${product.id}-${idx}`} product={product} />
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="min-h-screen bg-[#090a0d] pb-24 pt-4">

      {/* When user is actively searching, show search results/catalog ABOVE category carousel images */}
      {searchQuery.trim() ? (
        <>
          <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-2">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-between mb-2">
              <span>⚡ Showing search results for &quot;{searchQuery}&quot; above categories</span>
              <button
                onClick={() => setSearchQuery('')}
                className="underline hover:text-white cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          </div>
          {catalogSection}
          {categoryGridSection}
        </>
      ) : (
        <>
          {categoryGridSection}
          {catalogSection}
        </>
      )}

      {/* 4. CURATED STORY & BRAND VALUES (DIAGEO CRAFTSMANSHIP) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-[#14161f] to-[#0c0d12] border border-zinc-800/80 rounded-2xl p-8 sm:p-12 relative overflow-hidden">
          <div className="max-w-xl">
            <span className="text-xs uppercase tracking-[0.2em] text-[#d4af37] font-semibold mb-2 block">
              The Art of Exceptional Drinking
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight mb-4">
              Directly Sourced. Masterfully Delivered.
            </h2>
            <p className="text-sm text-zinc-300 leading-relaxed mb-6 font-light">
              Every bottle in the BarKwetu vault is sourced directly through certified master distributors and official distilleries with full duty stamps. Our cold-chain delivery riders ensure your bottles arrive at proper cellar temperature across Nairobi.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800 text-xs">
              <div>
                <p className="font-bold text-[#d4af37] text-lg tabular-nums">100%</p>
                <p className="text-zinc-400">Authentic Sealed Stock</p>
              </div>
              <div>
                <p className="font-bold text-[#d4af37] text-lg tabular-nums">KSh 100</p>
                <p className="text-zinc-400">Guaranteed Flat Delivery</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
