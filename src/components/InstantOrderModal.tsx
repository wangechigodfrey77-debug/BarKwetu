import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, ShippingAddress } from '../types';
import { formatKES } from '../utils/formatters';
import { KENYA_COUNTIES } from '../data/kenyaLocations';
import { X, Zap, Smartphone, MapPin, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface InstantOrderModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export const InstantOrderModal: React.FC<InstantOrderModalProps> = ({ product, isOpen, onClose }) => {
  const { createPendingOrder, initiatePalPlussPayment, currentUser, showToast } = useStore();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '07');
  const [county, setCounty] = useState('Nyeri');
  const [town, setTown] = useState('Karatina CBD / Commercial Street');
  const [exactLocation, setExactLocation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !product) return null;

  const effectivePrice = product.salePrice ?? product.price;
  const totalAmount = effectivePrice * quantity + 100; // delivery fee

  const selectedCountyObj = KENYA_COUNTIES.find((c) => c.name === county);
  const availableTowns = selectedCountyObj ? selectedCountyObj.towns : [];

  const handleInstantOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      setErrorMsg('Please enter a valid Kenyan phone number for M-Pesa STK push.');
      return;
    }

    if (!fullName.trim() || !exactLocation.trim()) {
      setErrorMsg('Please provide your Full Name and Exact Delivery Address.');
      return;
    }

    setIsSubmitting(true);

    const shippingAddress: ShippingAddress = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      county,
      town,
      exactLocation,
      deliveryNotes: 'Instant Express 1-Tap Order',
    };

    try {
      const order = createPendingOrder(shippingAddress);
      await initiatePalPlussPayment(order);
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      setIsSubmitting(false);
      setErrorMsg('Could not initiate M-Pesa prompt. Please try again or use direct Call-to-Order.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in text-zinc-900">
      <div className="relative w-full max-w-md bg-[#faf8f5] border border-amber-900/30 rounded-2xl p-6 sm:p-7 shadow-2xl overflow-hidden">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-900 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold text-[#8a7019] uppercase tracking-wider mb-1">
          <Zap className="w-4 h-4 fill-[#d4af37]" />
          <span>Frictionless 1-Tap Express Order</span>
        </div>
        <h3 className="text-xl font-serif font-bold text-zinc-900 mb-4">
          Order {product.name}
        </h3>

        {/* Product Summary Mini Card */}
        <div className="flex items-center gap-3 p-3 bg-white border border-zinc-200 rounded-xl mb-4 shadow-xs">
          <div className="w-12 h-12 bg-zinc-50 border border-zinc-200 rounded-lg p-1 flex items-center justify-center shrink-0">
            <img src={product.images[0]} alt={product.name} className="max-h-full max-w-full object-contain" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-zinc-900 truncate">{product.name}</p>
            <p className="text-[11px] text-zinc-500">{product.volume} · <strong className="text-[#8a7019]">{formatKES(effectivePrice)}</strong></p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-700 font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleInstantOrder} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-zinc-800 mb-1">Your Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dennis Kiprop"
              className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1">M-Pesa Phone Number *</label>
            <div className="relative">
              <Smartphone className="absolute left-3 top-2.5 w-4 h-4 text-emerald-600" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="w-full bg-white border border-zinc-300 rounded-xl pl-9 pr-3 py-2 text-zinc-900 focus:outline-none focus:border-[#d4af37]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-zinc-800 mb-1">County</label>
              <select
                value={county}
                onChange={(e) => setCounty(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none focus:border-[#d4af37]"
              >
                {KENYA_COUNTIES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-zinc-800 mb-1">Town Area</label>
              <select
                value={town}
                onChange={(e) => setTown(e.target.value)}
                className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none focus:border-[#d4af37]"
              >
                {availableTowns.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-zinc-800 mb-1">Exact Street Address / Building *</label>
            <input
              type="text"
              required
              value={exactLocation}
              onChange={(e) => setExactLocation(e.target.value)}
              placeholder="e.g. Commercial Street, Apt 4B"
              className="w-full bg-white border border-zinc-300 rounded-xl px-3 py-2 text-zinc-900 focus:outline-none focus:border-[#d4af37]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-zinc-200">
            <div>
              <span className="text-[11px] text-zinc-500 block">Total (Incl. KSh 100 Delivery)</span>
              <span className="text-base font-bold text-[#8a7019] tabular-nums">{formatKES(totalAmount)}</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="py-3 px-5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-xs hover:brightness-110 transition-all shadow-lg shadow-[#d4af37]/20 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Triggering M-Pesa...' : '⚡ Pay & Dispatch Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
