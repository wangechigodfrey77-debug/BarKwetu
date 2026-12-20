import React, { useState } from 'react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatKES } from '../utils/formatters';
import { getTierMultiplier } from '../utils/loyaltyUtils';
import { ShoppingBag, Eye, Wine, Star, Coins, PhoneCall, Zap } from 'lucide-react';
import { InstantOrderModal } from './InstantOrderModal';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    setSelectedProductId,
    getProductRatingStats,
    setActiveView,
    currentUser,
    openAuthModal,
    settings,
    showToast,
  } = useStore();
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isInstantModalOpen, setIsInstantModalOpen] = useState(false);

  const stats = getProductRatingStats(product.id);
  const ratingVal = stats.count > 0 ? stats.average : (product.rating || 5.0);
  const reviewsCountVal = stats.count > 0 ? stats.count : (product.reviewsCount || 0);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const hasSale = product.salePrice && product.salePrice < product.price;
  const effectivePrice = product.salePrice ?? product.price;
  const tierMultiplier = getTierMultiplier(currentUser?.loyaltyTier || 'Bronze');
  const coinsEarned = Math.max(1, Math.round((effectivePrice / 100) * tierMultiplier));

  const supportPhoneClean = (settings?.supportPhone || '+254700123456').replace(/\s+/g, '');

  const handleImageClick = () => {
    if (isOutOfStock) return;
    addToCart(product, 1);
    if (!currentUser) {
      openAuthModal('signin', 'checkout');
    } else {
      setActiveView('checkout');
    }
  };

  const handleCallToOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    const smsMessage = encodeURIComponent(`Hello BarKwetu, I would like to order ${product.name} (${product.volume}) for ${formatKES(effectivePrice)}. Please arrange express delivery.`);
    window.open(`https://wa.me/${supportPhoneClean.replace('+', '')}?text=${smsMessage}`, '_blank');
    showToast(`Opening WhatsApp / Call to order ${product.name}`, 'success');
  };

  return (
    <>
      <div className="group relative bg-[#faf8f5] border border-amber-900/20 hover:border-[#8a7019] rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10 flex flex-col justify-between text-zinc-900">
        {/* Sale or Feature badge */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
          {hasSale && (
            <span className="bg-[#d4af37] text-black text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm shadow-sm">
              Save {formatKES(product.price - (product.salePrice || 0))}
            </span>
          )}
          {product.isFeatured && !hasSale && (
            <span className="bg-amber-100 text-[#8a7019] text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm border border-amber-300 backdrop-blur-sm">
              Reserve Choice
            </span>
          )}
        </div>

        {/* Image Container with Skeleton / Fallback */}
        <div
          onClick={handleImageClick}
          title="Click to Order"
          className="relative w-full aspect-square bg-white overflow-hidden cursor-pointer flex items-center justify-center p-4 group/img border-b border-zinc-200"
        >
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-zinc-100 animate-pulse flex items-center justify-center">
              <Wine className="w-8 h-8 text-zinc-300 animate-bounce" />
            </div>
          )}

          {!imageError && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-contain group-hover:scale-105 transition-all duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 bg-amber-50/50">
              <div className="w-14 h-20 rounded-t-xl rounded-b-md bg-gradient-to-b from-amber-200 to-amber-700 p-1 flex items-center justify-center shadow-md mb-2">
                <Wine className="w-8 h-8 text-amber-900 stroke-1" />
              </div>
              <span className="text-xs text-zinc-700 font-serif font-bold">{product.brand}</span>
            </div>
          )}

          {/* Hover Quick Action Buttons */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedProductId(product.id);
              }}
              className="p-2.5 rounded-full bg-white text-zinc-900 hover:text-[#8a7019] border border-zinc-300 hover:border-[#8a7019] transition-all transform translate-y-2 group-hover:translate-y-0 cursor-pointer shadow-lg"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
            {!isOutOfStock && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsInstantModalOpen(true);
                }}
                className="p-2.5 rounded-full bg-[#d4af37] text-black hover:bg-[#e5b869] transition-all transform translate-y-2 group-hover:translate-y-0 cursor-pointer shadow-lg"
                title="1-Tap Instant Order"
              >
                <Zap className="w-4 h-4 fill-black" />
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Metadata: Brand, Volume, ABV */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-1.5 tracking-wide">
              <span className="font-bold text-[#8a7019] uppercase text-[11px]">{product.brand}</span>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span>{product.volume}</span>
              {product.abv && product.abv !== 'N/A' && (
                <>
                  <span aria-hidden="true" className="text-zinc-300">·</span>
                  <span>{product.abv} ABV</span>
                </>
              )}
            </div>

            {/* Product Title */}
            <h3
              onClick={() => setSelectedProductId(product.id)}
              className="text-sm sm:text-[15px] font-semibold text-zinc-900 line-clamp-2 hover:text-[#8a7019] transition-colors cursor-pointer leading-snug mb-1.5"
            >
              {product.name}
            </h3>

            {/* Rating Stars & Review Count */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 mb-2">
              <div className="flex items-center text-amber-500">
                <Star className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />
                <span className="ml-1 font-bold text-zinc-800 tabular-nums text-xs">
                  {ratingVal.toFixed(1)}
                </span>
              </div>
              <span aria-hidden="true" className="text-zinc-300">·</span>
              <span className="text-[11px] text-zinc-500 tabular-nums">
                ({reviewsCountVal} {reviewsCountVal === 1 ? 'review' : 'reviews'})
              </span>
            </div>

            {/* Stock Status & Kwetu Coins Earned text */}
            <div className="flex items-center justify-between text-[11px] mb-3">
              {isOutOfStock ? (
                <span className="text-rose-600 font-medium">Out of Stock</span>
              ) : isLowStock ? (
                <span className="text-amber-700 font-medium">Low Stock · Only {product.stock} left</span>
              ) : (
                <span className="text-emerald-700 font-medium">In Stock</span>
              )}

              {!isOutOfStock && (
                <span className="text-[10px] text-[#8a7019] font-semibold flex items-center gap-1 font-mono">
                  <Coins className="w-3 h-3" />
                  <span>+{coinsEarned} Coins</span>
                </span>
              )}
            </div>
          </div>

          {/* Price & Action Row */}
          <div className="pt-3 border-t border-zinc-200 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div>
                {hasSale ? (
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">
                      {formatKES(product.salePrice!)}
                    </span>
                    <span className="text-xs text-zinc-400 line-through tabular-nums">
                      {formatKES(product.price)}
                    </span>
                  </div>
                ) : (
                  <span className="text-base sm:text-lg font-bold text-zinc-900 tabular-nums">
                    {formatKES(product.price)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  disabled={isOutOfStock}
                  onClick={() => addToCart(product, 1)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                    isOutOfStock
                      ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                      : 'bg-zinc-200 hover:bg-zinc-300 text-zinc-800 active:scale-95'
                  }`}
                  title="Add to Basket"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                </button>

                <button
                  disabled={isOutOfStock}
                  onClick={() => setIsInstantModalOpen(true)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                    isOutOfStock
                      ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black hover:brightness-110 active:scale-95 shadow-sm'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 fill-black" />
                  <span>{isOutOfStock ? 'Sold Out' : '1-Tap Order'}</span>
                </button>
              </div>
            </div>

            {/* Call to Order Button with Phone Number */}
            <button
              type="button"
              onClick={handleCallToOrder}
              className="w-full py-1.5 px-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              title={`Call or WhatsApp ${settings?.supportPhone || '+254 700 123 456'}`}
            >
              <PhoneCall className="w-3 h-3 text-emerald-600 shrink-0" />
              <span className="truncate">Call / WhatsApp: {settings?.supportPhone || '+254 700 123 456'}</span>
            </button>
          </div>
        </div>
      </div>

      <InstantOrderModal
        product={product}
        isOpen={isInstantModalOpen}
        onClose={() => setIsInstantModalOpen(false)}
      />
    </>
  );
};
