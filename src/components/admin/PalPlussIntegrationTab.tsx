import React, { useState, useEffect } from 'react';
import { Smartphone, Key, RefreshCw, Send, CheckCircle2, AlertCircle, Copy, ShieldCheck, Eye, EyeOff, Zap, Store } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

interface PalPlussConfig {
  isConfigured: boolean;
  accountName: string;
  apiKeyMasked: string;
  hasApiKey: boolean;
  tillNumber: string;
  webhookEndpoint: string;
}

export const PalPlussIntegrationTab: React.FC = () => {
  const { settings, updateSettings, showToast } = useStore();

  const [config, setConfig] = useState<PalPlussConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // The 3 user credentials
  const [accountNameInput, setAccountNameInput] = useState(settings.palplussAccountName || 'BarKwetu');
  const [apiKeyInput, setApiKeyInput] = useState(settings.palplussApiKey || '');
  const [tillNumberInput, setTillNumberInput] = useState(settings.mpesaTillNumber || '1661655');

  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  // Test STK Push Form
  const [testPhone, setTestPhone] = useState('254712345678');
  const [testAmount, setTestAmount] = useState('10');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
    promptDispatched?: boolean;
    reference?: string;
  } | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const fetchConfig = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/payments/palpluss/config');
      if (res.ok) {
        const data = await res.json();
        setConfig(data);
        if (data.accountName) setAccountNameInput(data.accountName);
        if (data.tillNumber) setTillNumberInput(data.tillNumber);
      }
    } catch (err) {
      console.warn('Failed to load PalPluss config from backend', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccessMsg('');

    const cleanAccountName = accountNameInput.trim() || 'BarKwetu';
    const cleanApiKey = apiKeyInput.trim();
    const cleanTillNumber = tillNumberInput.trim() || '1661655';

    try {
      // 1. Save to Backend Server
      const res = await fetch('/api/payments/palpluss/save-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accountName: cleanAccountName,
          apiKey: cleanApiKey || undefined,
          tillNumber: cleanTillNumber,
        }),
      });

      // 2. Save to StoreContext / Firestore Settings
      updateSettings({
        palplussAccountName: cleanAccountName,
        palplussApiKey: cleanApiKey || settings.palplussApiKey || '',
        mpesaTillNumber: cleanTillNumber,
      });

      if (res.ok) {
        setSaveSuccessMsg('PalPluss credentials updated and activated successfully!');
        showToast('PalPluss M-Pesa gateway updated!', 'success');
        setApiKeyInput('');
        fetchConfig();
      }
    } catch (err) {
      console.error('Error saving PalPluss config', err);
      showToast('Saved to local settings (server offline)', 'info');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendTestStk = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/payments/palpluss/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: testPhone,
          amount: parseFloat(testAmount) || 10,
          orderNumber: `TEST-${Date.now().toString().slice(-4)}`,
          customerName: 'Admin Test Prompt',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({
          success: true,
          message: data.customerMessage || 'Test prompt dispatched successfully!',
          promptDispatched: data.promptDispatched,
          reference: data.reference,
        });
      } else {
        setTestResult({
          success: false,
          message: data.message || 'Failed to dispatch test prompt.',
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err.message || 'Network error triggering test STK push.',
      });
    } finally {
      setIsSendingTest(false);
    }
  };

  const fullWebhookUrl = `${window.location.origin}/api/payments/palpluss/webhook`;

  const copyWebhookToClipboard = () => {
    navigator.clipboard.writeText(fullWebhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2500);
  };

  const isConfigured = config?.isConfigured || Boolean(settings.palplussApiKey);

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#00A859]/10 border border-[#00A859]/30 flex items-center justify-center text-[#00A859]">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif font-bold text-white">PalPluss M-Pesa Gateway</h2>
                <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full border ${
                  isConfigured
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                }`}>
                  {isConfigured ? 'Gateway Active' : 'API Key Required'}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Configure your M-Pesa STK Push prompts using only your Account Name, API Key, and Till Number.
              </p>
            </div>
          </div>

          <button
            onClick={fetchConfig}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Status</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 3-Field Credentials Form */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-5">
            <div className="border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-[#d4af37]" />
                <h3 className="font-bold text-white text-base">PalPluss Credentials</h3>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Enter the 3 details from your PalPluss merchant account:
              </p>
            </div>

            {saveSuccessMsg && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{saveSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
              {/* 1. Account Name */}
              <div>
                <label className="block text-zinc-300 font-semibold mb-1.5 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>1. PalPluss Account Name</span>
                </label>
                <input
                  type="text"
                  required
                  value={accountNameInput}
                  onChange={(e) => setAccountNameInput(e.target.value)}
                  placeholder="e.g. BarKwetu"
                  className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-[#d4af37]"
                />
                <span className="text-[11px] text-zinc-500 block mt-1">
                  Your business or merchant name shown on customer M-Pesa prompts.
                </span>
              </div>

              {/* 2. API Key */}
              <div>
                <label className="block text-zinc-300 font-semibold mb-1.5 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  <span>2. PalPluss API Key</span>
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? 'text' : 'password'}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    placeholder={
                      config?.apiKeyMasked
                        ? `Configured (${config.apiKeyMasked}) — enter new key to replace`
                        : 'e.g. pk_live_... or your PalPluss API Key'
                    }
                    className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl px-3.5 py-2.5 pr-10 text-zinc-100 font-mono placeholder-zinc-600 focus:outline-none focus:border-[#00A859]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-[11px] text-zinc-500 block mt-1">
                  From PalPluss Console &rarr; Settings &rarr; API Keys. Kept securely on your server.
                </span>
              </div>

              {/* 3. M-Pesa Till Number */}
              <div>
                <label className="block text-zinc-300 font-semibold mb-1.5 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#00A859]" />
                  <span>3. M-Pesa Buy Goods Till Number</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={tillNumberInput}
                    onChange={(e) => setTillNumberInput(e.target.value)}
                    placeholder="1661655"
                    className="flex-1 bg-[#090a0d] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-emerald-400 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                  />
                  <div className="px-3 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-semibold">
                    Buy Goods Till
                  </div>
                </div>
                <span className="text-[11px] text-zinc-500 block mt-1">
                  Your active Safaricom Till number used for STK Push routing and 1-click fallback payments.
                </span>
              </div>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full py-3 bg-[#00A859] hover:bg-[#008f4c] text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-lg shadow-emerald-950/40 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save & Activate PalPluss Gateway'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Active Status & Test STK Tool */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Status Card */}
          <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-4">
            <h3 className="font-bold text-white text-base flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Active Gateway Parameters</span>
            </h3>

            <div className="p-3.5 bg-[#090a0d] border border-zinc-800/80 rounded-2xl space-y-2.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-zinc-500">Account Name:</span>
                <span className="font-semibold text-white">{config?.accountName || settings.palplussAccountName || 'BarKwetu'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-500">Till Number:</span>
                <span className="font-mono font-bold text-emerald-400">{config?.tillNumber || settings.mpesaTillNumber || '1661655'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-500">API Key Status:</span>
                <span className={`font-mono text-[11px] ${isConfigured ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {isConfigured ? 'Configured & Active' : 'Not set'}
                </span>
              </div>
            </div>

            {/* Webhook Endpoint */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Webhook Callback URL</span>
                </span>
                <button
                  type="button"
                  onClick={copyWebhookToClipboard}
                  className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  {copiedWebhook ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <div className="p-2.5 bg-black/50 border border-zinc-850 rounded-xl font-mono text-[11px] text-zinc-300 truncate">
                {fullWebhookUrl}
              </div>
              <p className="text-[11px] text-zinc-500">
                Paste this into PalPluss Console &rarr; Webhooks for automatic order confirmation.
              </p>
            </div>
          </div>

          {/* Test STK Prompt Dispatcher */}
          <div className="bg-[#121318] border border-zinc-800 rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2">
              <Send className="w-5 h-5 text-[#d4af37]" />
              <h3 className="font-bold text-white text-base">Test STK Prompt to Phone</h3>
            </div>
            <p className="text-xs text-zinc-400">
              Dispatch a test prompt to your phone to verify your account &amp; API key.
            </p>

            <form onSubmit={handleSendTestStk} className="space-y-3 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1">Kenyan Phone Number</label>
                <input
                  type="text"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  placeholder="e.g. 0712345678 or 254712345678"
                  className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 font-mono text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1">Test Amount (KES)</label>
                <input
                  type="number"
                  value={testAmount}
                  onChange={(e) => setTestAmount(e.target.value)}
                  min="1"
                  max="1000"
                  className="w-full bg-[#090a0d] border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 font-mono text-xs focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <button
                type="submit"
                disabled={isSendingTest}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Smartphone className="w-4 h-4" />
                <span>{isSendingTest ? 'Sending Prompt...' : 'Send Test STK Prompt'}</span>
              </button>
            </form>

            {testResult && (
              <div
                className={`p-3.5 rounded-xl border text-xs ${
                  testResult.success
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  )}
                  <div>
                    <p className="font-semibold">{testResult.message}</p>
                    {testResult.reference && (
                      <p className="font-mono text-[10px] text-zinc-400 mt-0.5">
                        Ref: {testResult.reference}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
