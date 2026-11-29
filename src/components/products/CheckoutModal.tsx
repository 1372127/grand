import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DigitalProductTier } from '../../types';
import {
  X,
  CheckCircle2,
  Copy,
  Send,
  ShieldCheck,
  ExternalLink,
  Building2,
  Smartphone,
  Clock,
  AlertCircle
} from 'lucide-react';
import { formatCurrency } from '../../utils/claimCalculator';
import { getProductImage } from '../../utils/productImages';

interface CheckoutModalProps {
  tier: DigitalProductTier | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ tier, isOpen, onClose, onSuccess }) => {
  const { systemSettings, currentUser, submitDeposit } = useApp();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<'bank' | 'telebirr'>('bank');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPendingAnnounced, setIsPendingAnnounced] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [thumbError, setThumbError] = useState(false);

  if (!isOpen || !tier) return null;

  const bankConfig = systemSettings.paymentAccounts.find(
    a => a.id === 'bank' || a.name.toLowerCase().includes('bank') || a.id.includes('cbe')
  ) || {
    name: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000345678901',
    accountHolder: 'GRAND VIP'
  };

  const telebirrConfig = systemSettings.paymentAccounts.find(
    a => a.id === 'telebirr' || a.name.toLowerCase().includes('telebirr')
  ) || {
    name: 'Telebirr',
    accountNumber: '0911223344',
    accountHolder: 'GRAND VIP'
  };

  const telegramLink = systemSettings.telegramChannelUrl || 'https://t.me/+EUhqvH3oQRowYjBk';

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleVerifyClick = () => {
    setSubmitError(null);

    if (!currentUser) {
      setSubmitError('Please sign in or register to submit deposit verification.');
      return;
    }

    setIsSubmitting(true);

    const generatedRef = `VERIFY-${Date.now().toString().slice(-6)}`;
    const sender = currentUser.username;

    const res = submitDeposit(tier.id, selectedMethod, sender, generatedRef);

    setIsSubmitting(false);

    if (res.success) {
      setIsPendingAnnounced(true);
      if (onSuccess) onSuccess();
    } else {
      setSubmitError(res.message);
    }
  };

  const handleClose = () => {
    setIsPendingAnnounced(false);
    setSubmitError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-[#111620] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-[#0C1018] border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#111620] border border-white/[0.1] shrink-0 flex items-center justify-center">
              {!thumbError ? (
                <img
                  src={getProductImage(tier.id, tier.iconName)}
                  alt={tier.name}
                  referrerPolicy="no-referrer"
                  onError={() => setThumbError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShieldCheck className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-white font-display truncate">Payment Verification</h3>
              <p className="text-xs text-slate-400 font-mono tabular-nums truncate">
                {tier.name} · {formatCurrency(tier.priceBirr)}
              </p>
            </div>
          </div>
          <button
            id="close-checkout-modal-btn"
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-[#161C28] text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3.5 sm:p-5 space-y-3 overflow-y-auto">
          {isPendingAnnounced ? (
            <div className="space-y-4 py-2 text-center">
              <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
                <Clock className="w-5 h-5" />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-amber-400">Pending Admin Approval</p>
                <h3 className="text-base font-bold text-white font-display">
                  Request Submitted
                </h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  <strong className="text-white">{tier.name} ({formatCurrency(tier.priceBirr)})</strong> queued for review.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  id="pending-telegram-screenshot-btn"
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Proof on Telegram</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  id="done-checkout-modal-btn"
                  onClick={handleClose}
                  className="w-full py-2.5 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold transition-colors"
                >
                  Back to Home
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-300">
                Send <strong className="text-amber-400 font-mono tabular-nums">{formatCurrency(tier.priceBirr)}</strong>, select method, then tap <strong className="text-white">Verify</strong>.
              </p>

              {/* Bank Option */}
              <div
                onClick={() => setSelectedMethod('bank')}
                className={`p-3 sm:p-4 rounded-xl border transition-colors cursor-pointer space-y-2 ${
                  selectedMethod === 'bank'
                    ? 'bg-[#0C1018] border-amber-500/60'
                    : 'bg-[#090C11] border-white/[0.08] hover:border-white/[0.16]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-bold text-white">Bank Transfer</span>
                  </div>
                  <span className="text-[11px] text-slate-400 truncate max-w-[180px]">{bankConfig.name}</span>
                </div>

                <div className="p-3 rounded-lg bg-[#111620] border border-white/[0.08] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Account Number</span>
                    <span className="text-sm font-bold text-amber-400 font-mono tabular-nums select-all">
                      {bankConfig.accountNumber}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Holder: {bankConfig.accountHolder}
                    </span>
                  </div>
                  <button
                    id="copy-bank-number-btn"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(bankConfig.accountNumber, 'bank');
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#090C11] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    {copiedField === 'bank' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Telebirr Option */}
              <div
                onClick={() => setSelectedMethod('telebirr')}
                className={`p-4 rounded-xl border transition-colors cursor-pointer space-y-3 ${
                  selectedMethod === 'telebirr'
                    ? 'bg-[#0C1018] border-emerald-500/60'
                    : 'bg-[#090C11] border-white/[0.08] hover:border-white/[0.16]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white">Telebirr</span>
                  </div>
                  <span className="text-[11px] text-emerald-400 font-medium">Instant Transfer</span>
                </div>

                <div className="p-3 rounded-lg bg-[#111620] border border-white/[0.08] flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Telebirr Number</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono tabular-nums select-all">
                      {telebirrConfig.accountNumber}
                    </span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">
                      Holder: {telebirrConfig.accountHolder}
                    </span>
                  </div>
                  <button
                    id="copy-telebirr-number-btn"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(telebirrConfig.accountNumber, 'telebirr');
                    }}
                    className="px-3 py-1.5 rounded-md bg-[#090C11] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    {copiedField === 'telebirr' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <button
                  id="checkout-verify-payment-btn"
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleVerifyClick}
                  className="w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#090C11] font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isSubmitting ? 'Submitting...' : 'Verify Payment'}</span>
                </button>

                <a
                  id="send-screenshot-telegram-btn"
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-amber-400" />
                  <span>Send Proof to Telegram Channel</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>

                <button
                  id="cancel-checkout-modal-btn"
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2 rounded-lg text-slate-400 hover:text-white text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
