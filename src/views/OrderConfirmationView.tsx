import React from 'react';
import { useStore } from '../context/StoreContext';
import { formatKES, formatDateTime, formatKenyanPhone } from '../utils/formatters';
import { getTierMultiplier } from '../utils/loyaltyUtils';
import {
  CheckCircle2,
  PackageCheck,
  Truck,
  Share2,
  MapPin,
  Clock,
  Coins,
  Gift,
} from 'lucide-react';

export const OrderConfirmationView: React.FC = () => {
  const { currentOrder, setActiveView, currentUser, openProfileModal } = useStore();

  if (!currentOrder) {
    return (
      <div className="min-h-screen bg-[#090a0d] py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-[#121318] border border-zinc-800 rounded-2xl p-8">
          <p className="text-zinc-400 mb-4">No recent order found.</p>
          <button
            onClick={() => setActiveView('store')}
            className="py-2.5 px-6 rounded-xl bg-[#d4af37] text-black font-semibold text-xs cursor-pointer"
          >
            Go to Store
          </button>
        </div>
      </div>
    );
  }

  const earnedCoins = Math.max(
    1,
    Math.round((currentOrder.subtotal / 100) * getTierMultiplier(currentUser?.loyaltyTier || 'Bronze'))
  );

  const handleShareWhatsApp = () => {
    const text = `Order confirmed on BarKwetu! Order #${currentOrder.orderNumber} for ${formatKES(currentOrder.total)}. Track: https://barkwetu.co.ke/track/${currentOrder.orderNumber}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#090a0d] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Success Banner */}
        <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden">
          <div className="w-12 h-12 rounded-full bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center mx-auto mb-3 text-emerald-400">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <span className="text-[11px] uppercase tracking-[0.2em] text-[#d4af37] font-bold">
            M-Pesa Payment Confirmed
          </span>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight mt-1 mb-1.5">
            Asante Sana for Your Order!
          </h1>

          <p className="text-xs text-zinc-300 max-w-md mx-auto leading-relaxed">
            Your order is being packed at our Karatina cellar for express dispatch.
          </p>

          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 p-2.5 bg-[#0d0e12] border border-zinc-800 rounded-xl text-xs">
            <div className="px-2.5 py-0.5">
              <span className="text-zinc-500 block text-[9px] uppercase">Order</span>
              <span className="font-mono font-bold text-white text-xs">{currentOrder.orderNumber}</span>
            </div>
            <div className="border-x border-zinc-800 px-2.5 py-0.5">
              <span className="text-zinc-500 block text-[9px] uppercase">M-Pesa Receipt</span>
              <span className="font-mono font-bold text-[#00A859] text-xs">
                {currentOrder.mpesaDetails?.receiptNumber || 'QGH82KL91M'}
              </span>
            </div>
            <div className="px-2.5 py-0.5">
              <span className="text-zinc-500 block text-[9px] uppercase">Window</span>
              <span className="font-semibold text-[#d4af37] text-xs">25–35 Mins</span>
            </div>
          </div>
        </div>

        {/* PRIMARY ACTION BUTTONS (Placed immediately at top so Track Delivery is 100% visible instantly) */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => setActiveView('track-order')}
            className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-xs sm:text-sm hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/25 cursor-pointer animate-pulse"
          >
            <PackageCheck className="w-4 h-4 stroke-[2.5]" />
            <span>Track Delivery Progress Live</span>
          </button>

          <button
            onClick={handleShareWhatsApp}
            className="py-3 px-5 rounded-xl bg-[#25D366]/20 border border-[#25D366]/40 text-[#25D366] hover:bg-[#25D366]/30 font-semibold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>WhatsApp</span>
          </button>
        </div>

        {/* Compact Loyalty Coins Earned Notice */}
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-[#181924] via-[#1f2030] to-[#181924] border border-[#d4af37]/40 flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#d4af37] shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>+{earnedCoins} Kwetu Coins Credited!</span>
                <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.2 rounded font-mono">
                  Wallet Updated
                </span>
              </p>
              <p className="text-[10.5px] text-zinc-400">
                {currentUser ? `Balance: ${currentUser.kwetuCoins ?? 0} Coins` : 'Redeemable for discounts'}
              </p>
            </div>
          </div>

          <button
            onClick={() => openProfileModal('coins')}
            className="py-1.5 px-3 rounded-lg bg-[#d4af37] text-black hover:brightness-110 font-bold text-[11px] transition-all flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Gift className="w-3 h-3" />
            <span>Wallet</span>
          </button>
        </div>

        {/* Receipt Details Card */}
        <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] pb-2 border-b border-zinc-800">
            Order Receipt Summary
          </h3>

          {/* Items */}
          <div className="space-y-2.5">
            {currentOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center justify-between text-xs pb-2.5 border-b border-zinc-800/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 bg-[#0b0c10] rounded-lg p-1 flex items-center justify-center shrink-0">
                    <img
                      src={item.image}
                      alt={item.productName}
                      loading="lazy"
                      decoding="async"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{item.productName}</p>
                    <p className="text-zinc-500 text-[10.5px]">{item.volume} · Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-white tabular-nums">
                  {formatKES(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Pricing Totals */}
          <div className="space-y-1.5 text-xs text-zinc-400 pt-1 border-t border-zinc-800">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-zinc-200 tabular-nums">{formatKES(currentOrder.subtotal)}</span>
            </div>
            {currentOrder.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount Applied</span>
                <span className="tabular-nums">-{formatKES(currentOrder.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Fixed Delivery Fee (Nairobi & Kenya)</span>
              <span className="text-zinc-200 tabular-nums">{formatKES(currentOrder.deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-zinc-800">
              <span>Total Paid via PalPluss</span>
              <span className="text-base text-[#d4af37] tabular-nums">{formatKES(currentOrder.total)}</span>
            </div>
          </div>

          {/* Destination */}
          <div className="p-3.5 bg-[#0d0e12] border border-zinc-800 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-300">
            <div>
              <p className="text-zinc-500 font-semibold mb-0.5 uppercase text-[9px]">Recipient</p>
              <p className="font-medium text-white">{currentOrder.shippingAddress.fullName}</p>
              <p>
                <a
                  href={`tel:${currentOrder.shippingAddress.phone.replace(/\s+/g, '')}`}
                  className="font-mono text-zinc-300 hover:text-[#d4af37] underline decoration-zinc-700 hover:decoration-[#d4af37] underline-offset-2 transition-colors cursor-pointer"
                >
                  {formatKenyanPhone(currentOrder.shippingAddress.phone)}
                </a>
              </p>
            </div>
            <div>
              <p className="text-zinc-500 font-semibold mb-0.5 uppercase text-[9px]">Delivery Address</p>
              <p>{currentOrder.shippingAddress.exactLocation}</p>
              <p className="text-zinc-400">
                {currentOrder.shippingAddress.town}, {currentOrder.shippingAddress.county}
              </p>
            </div>
          </div>
        </div>

        {/* Back to store */}
        <div className="text-center pb-4">
          <button
            onClick={() => setActiveView('store')}
            className="text-xs text-zinc-400 hover:text-[#d4af37] transition-colors cursor-pointer"
          >
            ← Back to BarKwetu Store
          </button>
        </div>
      </div>
    </div>
  );
};
