import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../utils/formatters';
import {
  Smartphone,
  Send,
  Users,
  Sparkles,
  CheckCircle2,
  Clock,
  MessageSquare,
  Flame,
  Award,
  Filter,
  Check,
} from 'lucide-react';

export const BulkMarketingTab: React.FC = () => {
  const { orders, currentUser, showToast } = useStore();

  const [audienceType, setAudienceType] = useState<'frequent' | 'all' | 'vip' | 'recent_7_days'>('frequent');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('weekend_special');
  const [messageText, setMessageText] = useState<string>(
    'BarKwetu Reserve: Karibu! Enjoy KSh 200 OFF any Single Malt whisky or Gin bottle this weekend with code KWA200. Free 30-min cold delivery across Karatina & Nyeri. Reply STOP to opt out.'
  );
  const [isSending, setIsSending] = useState(false);
  const [sentCampaigns, setSentCampaigns] = useState<
    { id: string; title: string; audience: string; count: number; timestamp: string; message: string }[]
  >([
    {
      id: 'camp-1',
      title: 'Singleton & Jameson Restock Alert',
      audience: 'Frequent Buyers (2+ Orders)',
      count: 48,
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      message: 'BarKwetu: Fresh sealed stocks of Jameson and Singleton 12yo have landed. Order now for 30-min cold delivery!',
    },
  ]);

  // Calculate unique frequent customers from orders
  const customerPhonesMap = new Map<string, { name: string; phone: string; orderCount: number }>();
  orders.forEach((o) => {
    const phone = o.shippingAddress?.phone || o.phone;
    if (phone) {
      const existing = customerPhonesMap.get(phone) || {
        name: o.shippingAddress?.fullName || 'Valued Customer',
        phone,
        orderCount: 0,
      };
      existing.orderCount += 1;
      customerPhonesMap.set(phone, existing);
    }
  });

  const allCustomersList = Array.from(customerPhonesMap.values());
  const frequentCustomersList = allCustomersList.filter((c) => c.orderCount >= 2);
  const vipCustomersList = allCustomersList.filter((c) => c.orderCount >= 4);

  const getTargetAudienceList = () => {
    if (audienceType === 'frequent') return frequentCustomersList;
    if (audienceType === 'vip') return vipCustomersList;
    return allCustomersList;
  };

  const targetAudience = getTargetAudienceList();

  const templates: { id: string; name: string; text: string }[] = [
    {
      id: 'weekend_special',
      name: 'Weekend Spirits Special (KSh 200 OFF)',
      text: 'BarKwetu: Karibu! Enjoy KSh 200 OFF any Single Malt whisky or Gin bottle this weekend with code KWA200. Free 30-min cold delivery across Karatina & Nyeri. Order now: https://barkwetu.co.ke',
    },
    {
      id: 'restock_alert',
      name: 'New Rare Stock Arrival (Macallan & Don Julio)',
      text: 'BarKwetu Reserve: Fresh shipments of Macallan 12 and Don Julio Tequila have arrived in our Karatina vault. Secure your bottle before stock runs out!',
    },
    {
      id: 'reorder_reminder',
      name: 'Routine Reorder Reminder',
      text: 'BarKwetu: Running low on your favorite spirits? Tap 1-tap reorder on BarKwetu for express 30-minute cellar-temperature delivery straight to your door.',
    },
    {
      id: 'loyalty_bonus',
      name: 'Kwetu Coins Double Rewards',
      text: 'BarKwetu VIP: Earn DOUBLE Kwetu Coins on all orders placed today! Redeemable instantly for cash discounts on your next whisky or gin.',
    },
  ];

  const handleSelectTemplate = (tId: string) => {
    setSelectedTemplate(tId);
    const found = templates.find((t) => t.id === tId);
    if (found) {
      setMessageText(found.text);
    }
  };

  const handleSendCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      showToast('Please enter campaign message text.', 'error');
      return;
    }
    if (targetAudience.length === 0) {
      showToast('No customers found matching this audience filter.', 'error');
      return;
    }

    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      const newCamp = {
        id: `camp-${Date.now()}`,
        title: templates.find((t) => t.id === selectedTemplate)?.name || 'Custom Promotional Campaign',
        audience: audienceType === 'frequent' ? 'Frequent Customers (2+ Orders)' : audienceType === 'vip' ? 'VIP Collectors (4+ Orders)' : 'All Registered Customers',
        count: targetAudience.length,
        timestamp: new Date().toISOString(),
        message: messageText,
      };
      setSentCampaigns([newCamp, ...sentCampaigns]);
      showToast(`Successfully broadcasted SMS campaign to ${targetAudience.length} frequent customers!`, 'success');
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#d4af37] text-xs font-semibold uppercase tracking-wider mb-2">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Bulk SMS & WhatsApp Campaigns</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-white tracking-tight">
            Frequent Customer Broadcast Desk
          </h2>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Target customers who routinely order your spirits with automated promotional SMS broadcasts and instant discount announcements.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#0d0e12] border border-zinc-800 rounded-xl p-3 text-xs">
          <div className="text-center px-3 border-r border-zinc-800">
            <span className="text-zinc-500 block text-[10px]">Frequent Buyers</span>
            <span className="font-bold text-[#d4af37] text-base">{frequentCustomersList.length}</span>
          </div>
          <div className="text-center px-3">
            <span className="text-zinc-500 block text-[10px]">Total Reachable</span>
            <span className="font-bold text-white text-base">{allCustomersList.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Campaign Composer Form */}
        <div className="lg:col-span-2 bg-[#121318] border border-zinc-800 rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37]">
            1. Compose Promotional Broadcast
          </h3>

          <form onSubmit={handleSendCampaign} className="space-y-5">
            {/* Audience Selector */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                Select Target Audience Segment
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAudienceType('frequent')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    audienceType === 'frequent'
                      ? 'bg-[#d4af37]/15 border-[#d4af37] text-white'
                      : 'bg-[#0d0e12] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <p className="text-xs font-bold text-white">Frequent Buyers</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{frequentCustomersList.length} customers (2+ orders)</p>
                </button>

                <button
                  type="button"
                  onClick={() => setAudienceType('vip')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    audienceType === 'vip'
                      ? 'bg-[#d4af37]/15 border-[#d4af37] text-white'
                      : 'bg-[#0d0e12] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <p className="text-xs font-bold text-white">VIP Collectors</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{vipCustomersList.length} customers (4+ orders)</p>
                </button>

                <button
                  type="button"
                  onClick={() => setAudienceType('all')}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    audienceType === 'all'
                      ? 'bg-[#d4af37]/15 border-[#d4af37] text-white'
                      : 'bg-[#0d0e12] border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <p className="text-xs font-bold text-white">All Customers</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">{allCustomersList.length} registered contacts</p>
                </button>
              </div>
            </div>

            {/* Quick Templates */}
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-2">
                Quick Campaign Presets
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer flex items-center justify-between ${
                      selectedTemplate === tpl.id
                        ? 'bg-zinc-800 border-[#d4af37] text-white font-medium'
                        : 'bg-[#0d0e12] border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{tpl.name}</span>
                    {selectedTemplate === tpl.id && <Check className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Textarea */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-medium text-zinc-300">
                  SMS / WhatsApp Broadcast Message
                </label>
                <span className={`text-[10px] font-mono ${messageText.length > 160 ? 'text-amber-400' : 'text-zinc-500'}`}>
                  {messageText.length} chars ({Math.ceil(messageText.length / 160)} SMS segment{Math.ceil(messageText.length / 160) > 1 ? 's' : ''})
                </span>
              </div>
              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={4}
                className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl p-3 text-xs sm:text-sm text-white focus:outline-none focus:border-[#d4af37] transition-colors"
                placeholder="Type your promotional message..."
              />
            </div>

            {/* Submit Button & Estimated Reach */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-800">
              <div className="text-xs text-zinc-400">
                Estimated Reach: <strong className="text-white">{targetAudience.length} frequent customers</strong> via Africa&apos;s Talking SMS Gateway.
              </div>

              <button
                type="submit"
                disabled={isSending || targetAudience.length === 0}
                className="w-full sm:w-auto py-3 px-8 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b8860b] text-black font-bold text-xs hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#d4af37]/20 disabled:opacity-50"
              >
                {isSending ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin" />
                    <span>Broadcasting Campaign...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 stroke-[2.5]" />
                    <span>Broadcast SMS Campaign ({targetAudience.length})</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Col: Campaign History & Recipient Sample */}
        <div className="space-y-6">
          {/* Target Audience Sample Preview */}
          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] mb-3 flex items-center justify-between">
              <span>Sample Recipients</span>
              <span className="text-[10px] text-zinc-500 font-mono">{targetAudience.length} total</span>
            </h3>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {targetAudience.length === 0 ? (
                <p className="text-xs text-zinc-500 text-center py-6">No customers found in this segment.</p>
              ) : (
                targetAudience.slice(0, 6).map((c, idx) => (
                  <div key={`${c.phone}-${idx}`} className="p-2.5 bg-[#0d0e12] border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-white">{c.name}</p>
                      <p className="text-[10px] text-zinc-500 font-mono">{c.phone}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#d4af37]/15 text-[#d4af37] border border-[#d4af37]/30">
                      {c.orderCount} orders
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Past Sent Campaigns Log */}
          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#d4af37] mb-3">
              Past Campaign Logs
            </h3>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {sentCampaigns.map((camp) => (
                <div key={camp.id} className="p-3 bg-[#0d0e12] border border-zinc-800 rounded-xl space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{camp.title}</span>
                    <span className="text-[10px] text-emerald-400 font-mono font-medium">✓ Sent ({camp.count})</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2">&quot;{camp.message}&quot;</p>
                  <p className="text-[10px] text-zinc-600">{formatDateTime(camp.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
