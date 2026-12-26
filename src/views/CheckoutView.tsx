import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { KENYA_COUNTIES } from '../data/kenyaLocations';
import { resolveCoordinatesForAddress } from '../utils/kenyaLocations';
import { formatKES } from '../utils/formatters';
import { ShippingAddress } from '../types';
import { getTierMultiplier } from '../utils/loyaltyUtils';
import {
  ShieldCheck,
  Truck,
  ArrowLeft,
  Smartphone,
  Lock,
  MapPin,
  FileText,
  User as UserIcon,
  ShoppingBag,
  Coins,
  Gift,
  Ticket,
  CheckCircle2,
  Sparkles,
  BookmarkPlus,
  BookmarkCheck,
  Trash2,
} from 'lucide-react';

export const CheckoutView: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    deliveryFee,
    discountAmount,
    loyaltyDiscountAmount,
    redeemedCoins,
    applyCoinsDiscount,
    removeCoinsDiscount,
    cartTotal,
    appliedPromo,
    currentUser,
    setCurrentUser,
    updateUserProfile,
    setActiveView,
    createPendingOrder,
    initiatePalPlussPayment,
    openAuthModal,
    loginWithGoogle,
    openProfileModal,
    showToast,
  } = useStore();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '07');
  const [county, setCounty] = useState('Nyeri');
  const [town, setTown] = useState('Karatina CBD / Commercial Street');
  const [exactLocation, setExactLocation] = useState('');
  const [buildingOrLandmark, setBuildingOrLandmark] = useState('');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [giftWrapping, setGiftWrapping] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [ageConfirmChecked, setAgeConfirmChecked] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Live GPS Coordinates detection for Customer
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState(false);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string>('');

  const handleGetGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatusMessage('Geolocation is not supported by your browser.');
      return;
    }
    setIsLocatingGps(true);
    setGpsStatusMessage('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setGpsCoords(coords);
        setIsLocatingGps(false);
        setGpsStatusMessage(`GPS Location pinned (±${Math.round(position.coords.accuracy)}m accuracy)`);
        if (!exactLocation) {
          setExactLocation(`Live GPS Pin: ${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}`);
        }
      },
      (err) => {
        setIsLocatingGps(false);
        if (err.code === 1) {
          setGpsStatusMessage('Location permission was denied. Please allow location access in your phone/browser settings.');
        } else {
          setGpsStatusMessage('Could not retrieve device location. Ensure your phone GPS is turned on.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Auto sync user fields if current user updates
  useEffect(() => {
    if (currentUser) {
      if (currentUser.fullName) setFullName(currentUser.fullName);
      if (currentUser.phone) setPhone(currentUser.phone);
    }
  }, [currentUser]);

  // Towns for selected county
  const selectedCountyObj = KENYA_COUNTIES.find((c) => c.name === county);
  const availableTowns = selectedCountyObj ? selectedCountyObj.towns : [];

  useEffect(() => {
    if (availableTowns.length > 0 && !availableTowns.includes(town)) {
      setTown(availableTowns[0]);
    }
  }, [county, availableTowns, town]);

  // Save current address to user profile
  const handleSaveAddress = async () => {
    if (!currentUser) {
      showToast('Please sign in to save delivery addresses.', 'error');
      return;
    }
    if (!exactLocation.trim() || !town.trim()) {
      showToast('Please fill in County, Town, and Exact Street Address before saving.', 'error');
      return;
    }

    const newAddr: ShippingAddress = {
      fullName: fullName || currentUser.fullName,
      phone: phone || currentUser.phone || '0712345678',
      county,
      town,
      exactLocation,
      buildingOrLandmark,
      deliveryNotes,
      coordinates: gpsCoords || resolveCoordinatesForAddress(town, exactLocation),
    };

    const existingAddresses = currentUser.savedAddresses || [];
    // Check if duplicate
    const isDuplicate = existingAddresses.some(
      (a) => a.town.toLowerCase() === town.toLowerCase() && a.exactLocation.toLowerCase() === exactLocation.toLowerCase()
    );

    if (isDuplicate) {
      showToast('This address is already saved in your profile.', 'info');
      return;
    }

    const updatedAddresses = [newAddr, ...existingAddresses];
    await updateUserProfile({ savedAddresses: updatedAddresses });
    showToast('Delivery address successfully saved to your profile!', 'success');
  };

  // Select a saved address
  const handleSelectSavedAddress = (addr: ShippingAddress) => {
    if (addr.county) setCounty(addr.county);
    if (addr.town) setTown(addr.town);
    if (addr.exactLocation) setExactLocation(addr.exactLocation);
    if (addr.buildingOrLandmark) setBuildingOrLandmark(addr.buildingOrLandmark);
    if (addr.deliveryNotes) setDeliveryNotes(addr.deliveryNotes);
    if (addr.coordinates) setGpsCoords(addr.coordinates);
    if (addr.fullName) setFullName(addr.fullName);
    if (addr.phone) setPhone(addr.phone);
    showToast('Loaded saved delivery address.', 'success');
  };

  // Delete a saved address
  const handleDeleteSavedAddress = async (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser || !currentUser.savedAddresses) return;
    const updatedAddresses = currentUser.savedAddresses.filter((_, i) => i !== index);
    await updateUserProfile({ savedAddresses: updatedAddresses });
    showToast('Saved address removed.', 'info');
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-[#fcfbf9] py-20 px-4 text-center">
        <div className="max-w-md mx-auto bg-[#faf8f5] border border-amber-900/20 shadow-2xl rounded-2xl p-8 text-zinc-900">
          <ShoppingBag className="w-16 h-16 stroke-1 text-zinc-400 mx-auto mb-4" />
          <h2 className="text-2xl font-serif font-bold text-zinc-900 mb-2">Your Basket is Empty</h2>
          <p className="text-xs text-zinc-600 mb-6">
            Please add some spirits to your basket before proceeding to checkout.
          </p>
          <button
            onClick={() => setActiveView('store')}
            className="py-3 px-6 rounded-xl bg-[#d4af37] text-black font-semibold text-xs transition-colors cursor-pointer hover:brightness-105"
          >
            Explore Reserve Spirits
          </button>
        </div>
      </div>
    );
  }

  // If user is not logged in, show a dedicated account requirement prompt
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-[#fcfbf9] py-12 px-4 sm:px-6">
        <div className="max-w-lg mx-auto">
          <button
            onClick={() => setActiveView('store')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 hover:text-[#8a7019] mb-6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Store</span>
          </button>

          <div className="bg-[#faf8f5] border border-amber-900/20 shadow-2xl rounded-2xl p-6 sm:p-8 text-zinc-900">
            <div className="w-14 h-14 rounded-2xl bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center mx-auto mb-4 text-[#8a7019]">
              <Lock className="w-7 h-7" />
            </div>

            <div className="text-center mb-6">
              <h2 className="font-serif text-2xl font-bold text-zinc-900 mb-1.5">
                Sign In or Register to Checkout
              </h2>
              <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                BarKwetu requires an account to secure M-Pesa automated callbacks, real-time rider tracking, and saved delivery addresses.
              </p>
            </div>

            {/* Cart Preview Badge */}
            <div className="bg-white border border-zinc-200 rounded-xl p-4 mb-6 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-[#8a7019]" />
                <div>
                  <p className="text-xs font-semibold text-zinc-900">Basket Total</p>
                  <p className="text-[11px] text-zinc-500">{cart.reduce((s, i) => s + i.quantity, 0)} spirits items</p>
                </div>
              </div>
              <span className="text-base font-bold text-[#8a7019] tabular-nums">
                {formatKES(cartTotal)}
              </span>
            </div>

            {/* Quick Actions */}
            <div className="space-y-3">
              <button
                onClick={() => openAuthModal('signin', 'checkout')}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-xs hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#d4af37]/20 cursor-pointer"
              >
                <UserIcon className="w-4 h-4 stroke-[2.5]" />
                <span>Sign In to Existing Account</span>
              </button>

              <button
                onClick={() => openAuthModal('signup', 'checkout')}
                className="w-full py-3.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <span>Create New Customer Account</span>
              </button>

              <div className="relative py-2 flex items-center justify-center">
                <div className="w-full border-t border-zinc-300 absolute" />
                <span className="bg-[#faf8f5] px-3 text-[11px] text-zinc-500 uppercase relative font-medium">
                  Or instant
                </span>
              </div>

              <button
                onClick={loginWithGoogle}
                className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-50 text-zinc-900 font-semibold text-xs flex items-center justify-center gap-2.5 transition-all border border-zinc-300 shadow-sm cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.7 0 3 .6 4 1.5l3-3C17.2 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.4l3.7 2.9C6.5 7.4 9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5.1 3.7-8.8z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.6 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.9 6.4C.7 8.8 0 10.8 0 12s.7 3.2 1.9 5.6l3.7-2.9z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.3L1.9 16c1.8 3.8 5.6 7 10.1 7z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 9) {
      setFormError('Please provide a valid 10-digit Kenyan phone number for M-Pesa.');
      return;
    }

    if (!fullName.trim() || !phone.trim() || !exactLocation.trim()) {
      setFormError('Please provide your Full Name, Phone Number, and Exact Street Address.');
      return;
    }

    if (!nationalId.trim()) {
      setFormError('Please enter your National ID number for strict 18+ age verification.');
      return;
    }

    if (!ageConfirmChecked) {
      setFormError('You must confirm you are 18 years or older to receive alcoholic beverages.');
      return;
    }

    setIsSubmitting(true);

    const resolvedCoords = gpsCoords || resolveCoordinatesForAddress(town, exactLocation);

    const giftNotePart = giftWrapping ? ` [GIFT WRAPPED: "${giftMessage || 'Happy Celebration!'}"]` : '';

    const shippingAddress: ShippingAddress = {
      fullName,
      phone,
      county,
      town,
      exactLocation,
      buildingOrLandmark,
      deliveryNotes: `ID: ${nationalId}.${giftNotePart} ${deliveryNotes}`,
      coordinates: resolvedCoords,
    };

    // Create pending order
    const order = createPendingOrder(shippingAddress);

    // Trigger PalPluss M-Pesa STK Push
    await initiatePalPlussPayment(order);
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#fcfbf9] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Back Button */}
        <button
          onClick={() => setActiveView('store')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-700 hover:text-[#8a7019] transition-colors mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Form (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Saved Addresses Selector Box for Logged-in Users */}
            {currentUser && currentUser.savedAddresses && currentUser.savedAddresses.length > 0 && (
              <div className="bg-[#faf8f5] border border-amber-900/30 rounded-2xl p-5 shadow-sm text-zinc-900">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#8a7019] uppercase tracking-wider">
                    <BookmarkCheck className="w-4 h-4" />
                    <span>Frequently Used Delivery Addresses</span>
                  </div>
                  <span className="text-[11px] text-zinc-500 font-medium">
                    {currentUser.savedAddresses.length} saved
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentUser.savedAddresses.map((addr, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className="p-3 rounded-xl bg-white border border-amber-900/20 hover:border-[#8a7019] transition-all cursor-pointer shadow-xs flex items-start justify-between group"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-xs font-bold text-zinc-900 truncate">{addr.town}</p>
                        <p className="text-[11px] text-zinc-600 truncate">{addr.exactLocation}</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">{addr.county} County · {addr.phone}</p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedAddress(idx, e)}
                        className="text-zinc-400 hover:text-rose-600 transition-colors p-1"
                        title="Remove saved address"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-[#faf8f5] border border-amber-900/20 rounded-2xl p-6 sm:p-8 shadow-2xl text-zinc-900">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#8a7019] uppercase tracking-wider">
                  <MapPin className="w-4 h-4" />
                  <span>1. Kenyan Delivery Destination</span>
                </div>
                {currentUser && (
                  <button
                    type="button"
                    onClick={handleSaveAddress}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-[#8a7019] text-xs font-bold transition-all border border-amber-300 cursor-pointer"
                    title="Save this exact delivery form information to your account for future orders"
                  >
                    <BookmarkPlus size={13} />
                    <span>Save Address</span>
                  </button>
                )}
              </div>
              <h2 className="text-2xl font-serif font-bold text-zinc-900 tracking-tight mb-6">
                Shipping & Contact Information
              </h2>

              {formError && (
                <div className="mb-6 p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-700 font-medium">
                  {formError}
                </div>
              )}

              <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Recipient Full Name <span className="text-[#8a7019]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Dennis Kiprop"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    M-Pesa Phone Number (for PalPluss STK Push) <span className="text-[#8a7019]">*</span>
                  </label>
                  <div className="relative">
                    <Smartphone className="absolute left-3.5 top-3 w-4 h-4 text-[#008040]" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0712 345 678 or 2547..."
                      className="w-full bg-white border border-zinc-300 rounded-xl pl-10 pr-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                    />
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    The PalPluss M-Pesa prompt will be sent directly to this phone.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      County <span className="text-[#8a7019]">*</span>
                    </label>
                    <select
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      className="w-full bg-white border border-zinc-300 text-zinc-900 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20 cursor-pointer"
                    >
                      {KENYA_COUNTIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} County
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-800 mb-1">
                      Town / Neighborhood Area <span className="text-[#8a7019]">*</span>
                    </label>
                    <select
                      value={town}
                      onChange={(e) => setTown(e.target.value)}
                      className="w-full bg-white border border-zinc-300 text-zinc-900 text-xs sm:text-sm rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20 cursor-pointer"
                    >
                      {availableTowns.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* GPS Location Prompt & Auto-Detection */}
                <div className="bg-white border border-zinc-200 rounded-xl p-3.5 space-y-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-[#d4af37]/15 border border-[#d4af37]/30 flex items-center justify-center text-[#8a7019]">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-zinc-900">Live GPS Delivery Pinpoint</p>
                        <p className="text-[11px] text-zinc-500">
                          Turn on phone location for exact rider doorstep navigation.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGetGpsLocation}
                      disabled={isLocatingGps}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        gpsCoords
                          ? 'bg-emerald-50 border border-emerald-300 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-[#d4af37] text-black hover:brightness-105'
                      }`}
                    >
                      {isLocatingGps ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                          <span>Detecting GPS...</span>
                        </>
                      ) : gpsCoords ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          <span>GPS Pinned</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Use My Current Location</span>
                        </>
                      )}
                    </button>
                  </div>

                  {gpsStatusMessage && (
                    <p className={`text-[11px] font-medium ${gpsCoords ? 'text-emerald-700' : 'text-amber-700'}`}>
                      {gpsStatusMessage}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Exact Street Address & House/Apartment No. <span className="text-[#8a7019]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={exactLocation}
                    onChange={(e) => setExactLocation(e.target.value)}
                    placeholder="e.g. Ring Road Parklands, Westgate Plaza, Apt 4B"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Prominent Landmark or Gate Description (Optional)
                  </label>
                  <input
                    type="text"
                    value={buildingOrLandmark}
                    onChange={(e) => setBuildingOrLandmark(e.target.value)}
                    placeholder="e.g. Black gate next to Shell Petrol Station"
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-800 mb-1">
                    Special Rider Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="e.g. Call upon arrival at security barrier."
                    className="w-full bg-white border border-zinc-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                  />
                </div>

                {/* Gift Wrapping & Personalized Message Card Option */}
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-4 space-y-3">
                  <label className="flex items-center gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={giftWrapping}
                      onChange={(e) => setGiftWrapping(e.target.checked)}
                      className="rounded border-amber-400 text-[#d4af37] focus:ring-[#d4af37]"
                    />
                    <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                      <span>🎁 Add Luxury Gift Wrapping & Personalized Card (+KSh 300)</span>
                    </span>
                  </label>

                  {giftWrapping && (
                    <div className="space-y-2 pt-1 pl-6 animate-fadeIn">
                      <label className="block text-[11px] font-semibold text-amber-900">
                        Personalized Gift Card Message:
                      </label>
                      <textarea
                        rows={2}
                        value={giftMessage}
                        onChange={(e) => setGiftMessage(e.target.value)}
                        placeholder="e.g. Happy Birthday Kevin! Wishing you wonderful celebrations ahead. From Sarah."
                        className="w-full bg-white border border-amber-300 rounded-lg p-2.5 text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-[#d4af37]"
                      />
                    </div>
                  )}
                </div>

                {/* 18+ Verification checkbox */}
                <div className="pt-2">
                  <label className="flex items-start gap-2.5 cursor-pointer text-xs text-zinc-800">
                    <input
                      type="checkbox"
                      checked={ageConfirmChecked}
                      onChange={(e) => setAgeConfirmChecked(e.target.checked)}
                      className="mt-0.5 rounded border-zinc-400 text-[#8a7019] focus:ring-[#d4af37]"
                    />
                    <span>
                      I confirm that the recipient is <strong>18 years of age or older</strong>. I understand our delivery dispatch driver will request National ID / Passport upon handover.
                    </span>
                  </label>
                </div>
              </form>
            </div>

            {/* Payment Method Badge */}
            <div className="bg-[#faf8f5] border border-amber-900/20 rounded-2xl p-6 shadow-2xl text-zinc-900">
              <div className="flex items-center gap-2 text-xs font-bold text-[#008040] uppercase tracking-wider mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>2. Payment Gateway</span>
              </div>
              <h3 className="text-xl font-serif font-bold text-zinc-900 mb-2">
                M-Pesa Express &amp; Buy Goods
              </h3>
              <p className="text-xs text-zinc-600 leading-relaxed mb-3">
                Instant encrypted mobile checkout. An STK push prompt will appear on your phone to enter your PIN. In case of cell network delay, you can pay directly via our <strong>Buy Goods Till: 1661655</strong>.
              </p>
              <div className="flex items-center justify-between p-3 bg-white border border-zinc-200 rounded-xl text-xs text-zinc-800 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping" />
                  <span className="font-medium">Real-Time M-Pesa STK Push</span>
                </div>
                <span className="font-mono text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  Till: 1661655
                </span>
              </div>
            </div>
          </div>

          {/* Right Order Review (5 Cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#faf8f5] border border-amber-900/20 rounded-2xl p-6 sm:p-8 shadow-2xl sticky top-24 text-zinc-900">
              <h3 className="font-serif text-xl font-bold text-zinc-900 mb-4">
                Order Summary
              </h3>

              {/* Items List */}
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1 mb-4">
                {cart.map((item, idx) => {
                  const effectivePrice = item.product.salePrice ?? item.product.price;
                  return (
                    <div
                      key={`${item.product.id}-${idx}`}
                      className="flex items-center justify-between gap-3 text-xs pb-3 border-b border-zinc-200"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 bg-white border border-zinc-200 rounded-lg p-1 flex items-center justify-center shrink-0">
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-zinc-900 truncate">{item.product.name}</p>
                          <p className="text-zinc-500 text-[11px]">
                            {item.product.volume} · Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-zinc-900 tabular-nums shrink-0">
                        {formatKES(effectivePrice * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2 text-xs text-zinc-600 pt-2 border-t border-zinc-300">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-zinc-900 font-semibold tabular-nums">{formatKES(cartSubtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Promo Discount ({appliedPromo?.code})</span>
                    <span className="tabular-nums">-{formatKES(discountAmount)}</span>
                  </div>
                )}
                {loyaltyDiscountAmount > 0 && (
                  <div className="flex justify-between text-[#8a7019] font-semibold">
                    <span className="flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      <span>Kwetu Coins Discount ({redeemedCoins} coins)</span>
                    </span>
                    <span className="tabular-nums">-{formatKES(loyaltyDiscountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#8a7019]" />
                    <span>Fixed Kenya Delivery Fee</span>
                  </span>
                  <span className="text-zinc-900 font-semibold tabular-nums">{formatKES(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-zinc-900 pt-3 border-t border-zinc-300">
                  <span>Total Amount</span>
                  <span className="text-lg text-[#8a7019] tabular-nums">{formatKES(cartTotal)}</span>
                </div>
              </div>

              {/* Kwetu Coins Loyalty Redemption Card */}
              {currentUser ? (
                <div className="mt-4 p-4 bg-white border border-amber-900/30 rounded-2xl space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#d4af37]/20 border border-[#d4af37]/40 flex items-center justify-center text-[#8a7019] shrink-0">
                        <Coins className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 flex items-center gap-1.5">
                          <span>Kwetu Coins Loyalty</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-[#8a7019] font-mono font-bold border border-amber-300">
                            {currentUser.loyaltyTier || 'Bronze'} Tier
                          </span>
                        </h4>
                        <p className="text-[11px] text-zinc-600">
                          Balance: <strong className="text-[#8a7019] font-mono">{currentUser.kwetuCoins || 0} Coins</strong> (worth {formatKES(currentUser.kwetuCoins || 0)})
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openProfileModal('coins')}
                      className="text-[10px] text-zinc-500 hover:text-[#8a7019] transition-colors cursor-pointer font-medium"
                    >
                      Rewards →
                    </button>
                  </div>

                  {(currentUser.kwetuCoins || 0) > 0 ? (
                    <div className="space-y-2 pt-2 border-t border-zinc-200">
                      {redeemedCoins > 0 ? (
                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs">
                          <div className="flex items-center gap-2 text-emerald-800">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>
                              <strong>{redeemedCoins} Coins</strong> applied (-{formatKES(loyaltyDiscountAmount)} discount)
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={removeCoinsDiscount}
                            className="text-[11px] text-rose-600 hover:text-rose-700 underline font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <p className="text-[11px] text-zinc-700 font-medium">
                            Redeem points for instant discount (1 Coin = KSh 1 Off):
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {[50, 100, 200]
                              .filter((amount) => (currentUser.kwetuCoins || 0) >= amount)
                              .map((amount) => (
                                <button
                                  key={amount}
                                  type="button"
                                  onClick={() => applyCoinsDiscount(amount)}
                                  className="py-1 px-2.5 rounded-lg bg-zinc-100 hover:bg-[#d4af37] text-zinc-800 hover:text-black text-xs font-mono font-semibold transition-all cursor-pointer border border-zinc-300"
                                >
                                  Use {amount} (-{formatKES(amount)})
                                </button>
                              ))}
                            <button
                              type="button"
                              onClick={() => applyCoinsDiscount(currentUser.kwetuCoins || 0)}
                              className="py-1 px-2.5 rounded-lg bg-amber-100 hover:bg-[#d4af37] text-[#8a7019] hover:text-black border border-amber-300 text-xs font-mono font-bold transition-all cursor-pointer"
                            >
                              Use Max ({Math.min(currentUser.kwetuCoins || 0, Math.max(0, cartSubtotal - discountAmount))} Coins)
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[10px] text-zinc-500 italic pt-1 border-t border-zinc-200">
                      You have 0 coins in wallet. Complete this order to start earning!
                    </p>
                  )}

                  {/* Purchase Earning Notice */}
                  <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-600 font-medium">
                    <span>Earning from this purchase:</span>
                    <span className="font-bold text-[#8a7019] font-mono flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      +{Math.max(1, Math.round((cartSubtotal / 100) * getTierMultiplier(currentUser?.loyaltyTier || 'Bronze')))} Coins
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-3.5 bg-white border border-zinc-200 rounded-2xl flex items-center justify-between text-xs shadow-sm">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-[#8a7019] shrink-0" />
                    <span className="text-zinc-700 text-[11px]">
                      Sign in to earn <strong className="text-[#8a7019]">Kwetu Coins</strong> and redeem discounts.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin', 'checkout')}
                    className="text-xs font-bold text-[#8a7019] hover:underline shrink-0 cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}

              {/* Submit CTA Button */}
              <div className="mt-6">
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-sm hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-xl shadow-[#d4af37]/20 cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-4 h-4 stroke-[2.5]" />
                  <span>{isSubmitting ? 'Initiating STK Push...' : `Pay ${formatKES(cartTotal)} with M-Pesa`}</span>
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-[11px] text-zinc-500">
                  Guaranteed 256-bit SSL encryption. Powered by PalPluss STK Push API.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
