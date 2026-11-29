import React from 'react';
import { useApp } from '../../context/AppContext';
import { AdminDashboard } from '../admin/AdminDashboard';
import {
  Sparkles,
  ShoppingBag,
  Clock,
  Crown,
  Coins,
  Users,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { formatCurrency, calculateDailyClaim } from '../../utils/claimCalculator';
import { getProductImage } from '../../utils/productImages';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { GrandVipLogo } from '../common/GrandVipLogo';

interface UserDashboardProps {
  onNavigate: (tab: string) => void;
  onOpenAuth: () => void;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ onNavigate, onOpenAuth }) => {
  const { currentUser, isAdmin, tiers, depositRequests, claimHistory } = useApp();
  const [activeImgError, setActiveImgError] = React.useState(false);

  if (isAdmin) {
    return <AdminDashboard />;
  }

  if (!currentUser) {
    return (
      <div className="py-8 max-w-md mx-auto">
        <div className="p-5 rounded-xl bg-[#111620] border border-white/[0.08] text-center space-y-3">
          <div className="flex justify-center">
            <GrandVipLogo size="lg" />
          </div>
          <h1 className="text-lg font-bold text-white font-display">Sign in to Grand VIP</h1>
          <p className="text-xs text-slate-400">
            Select a product, claim 24-hour daily returns, and earn team bonuses.
          </p>
          <div className="pt-1 flex flex-col gap-2">
            <button
              id="hero-signin-btn"
              onClick={onOpenAuth}
              className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs transition-colors"
            >
              Sign In / Register
            </button>
            <button
              id="hero-browse-products-btn"
              onClick={() => onNavigate('products')}
              className="w-full py-2.5 px-4 rounded-lg bg-[#090C11] hover:bg-[#161C28] border border-white/[0.1] text-white font-semibold text-xs transition-colors"
            >
              Browse Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  const calc = calculateDailyClaim(currentUser);
  const pendingDeposits = depositRequests.filter(r => r.userId === currentUser.id && r.status === 'pending');
  const userClaims = claimHistory.filter(c => c.userId === currentUser.id);
  const isClaimReady = calc.isClaimable && currentUser.totalDeposited > 0;
  const activeTier = currentUser.activeTierId
    ? tiers.find(t => t.id === currentUser.activeTierId) || null
    : null;
  const activeProductName = activeTier?.name || currentUser.activeTierId || 'None';

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Compact Pending Deposit Notice */}
      {pendingDeposits.length > 0 && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            <span className="font-semibold text-white truncate">
              Pending: {pendingDeposits[0].tierName} ({formatCurrency(pendingDeposits[0].amount)})
            </span>
          </div>
          <span className="font-mono font-semibold text-amber-400 shrink-0">Pending</span>
        </div>
      )}

      {/* Primary Balance & Actions Surface */}
      <section className="rounded-xl bg-[#111620]/88 backdrop-blur-md border border-white/[0.09] overflow-hidden">
        <div className="p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between sm:justify-start gap-2 text-xs text-slate-400">
              <span>Balance</span>
              <span className="text-emerald-400 font-medium">Active</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-white font-mono tabular-nums tracking-tight">
              {formatCurrency(currentUser.balance)}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              <span>
                Deposited: <strong className="text-slate-200 font-mono tabular-nums">{formatCurrency(currentUser.totalDeposited)}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Claimed: <strong className="text-emerald-400 font-mono tabular-nums">{formatCurrency(currentUser.totalClaimed)}</strong>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              id="dashboard-claim-btn"
              onClick={() => onNavigate('claim')}
              className={`px-3.5 py-2.5 rounded-lg font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                isClaimReady
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-[#090C11]'
                  : 'bg-amber-500 hover:bg-amber-400 text-[#090C11]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isClaimReady ? 'Claim Now' : 'Daily Claim'}</span>
            </button>

            <button
              id="dashboard-buy-tier-btn"
              onClick={() => onNavigate('products')}
              className="px-3.5 py-2.5 rounded-lg bg-[#0C1018]/90 hover:bg-[#161C28] text-slate-200 font-semibold text-xs sm:text-sm border border-white/[0.1] flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
              <span>Products</span>
            </button>
          </div>
        </div>

        {/* Compact 2x2 / 4-Col Metric Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] bg-[#0C1018]/85">
          <div className="p-3 sm:px-5">
            <div className="text-[11px] text-slate-400">Active Product</div>
            <div className="text-xs sm:text-sm font-semibold text-white mt-0.5 flex items-center gap-2">
              {activeTier && !activeImgError ? (
                <img
                  src={getProductImage(activeTier.id, activeTier.iconName)}
                  alt={activeProductName}
                  referrerPolicy="no-referrer"
                  onError={() => setActiveImgError(true)}
                  className="w-6 h-5 rounded object-cover border border-white/[0.12] shrink-0"
                />
              ) : (
                <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              )}
              <span className="truncate">{activeProductName}</span>
            </div>
          </div>

          <div className="p-3 sm:px-5 border-l border-white/[0.08] lg:border-l-0">
            <div className="text-[11px] text-slate-400">Daily Yield</div>
            <div className="text-xs sm:text-sm font-semibold text-emerald-400 font-mono tabular-nums mt-0.5">
              {calc.totalClaimAmountToday.toFixed(0)} Birr/d
            </div>
          </div>

          <div className="p-3 sm:px-5">
            <div className="text-[11px] text-slate-400">Cycle</div>
            <div className="text-xs sm:text-sm font-semibold text-white font-mono tabular-nums mt-0.5">
              Day {currentUser.claimDayCount}/70
            </div>
          </div>

          <div className="p-3 sm:px-5 border-l border-white/[0.08] lg:border-l-0">
            <div className="text-[11px] text-slate-400">Referrals</div>
            <div className="text-xs sm:text-sm font-semibold text-slate-200 font-mono tabular-nums mt-0.5 flex items-center justify-between">
              <span>{currentUser.referrals.length}</span>
              {calc.referralBonusBirr > 0 && (
                <span className="text-[11px] text-emerald-400">+{calc.referralBonusBirr} B/d</span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact 3-Column Quick Strip */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        <button
          id="dashboard-goto-payments-btn"
          onClick={() => onNavigate('payments')}
          className="p-3 rounded-xl bg-[#111620]/88 backdrop-blur-md border border-white/[0.09] hover:border-white/[0.18] flex flex-col items-start gap-1 text-left transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            <ArrowRight className="w-3 h-3 text-slate-500" />
          </div>
          <div className="text-xs font-semibold text-white">Payout</div>
          <div className={`text-[11px] font-medium ${currentUser.payoutStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'}`}>
            {currentUser.payoutStatus === 'paid' ? 'Paid' : 'Pending'}
          </div>
        </button>

        <button
          id="dashboard-goto-team-btn"
          onClick={() => onNavigate('referrals')}
          className="p-3 rounded-xl bg-[#111620]/88 backdrop-blur-md border border-white/[0.09] hover:border-white/[0.18] flex flex-col items-start gap-1 text-left transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <Users className="w-3.5 h-3.5 text-slate-300" />
            <ArrowRight className="w-3 h-3 text-slate-500" />
          </div>
          <div className="text-xs font-semibold text-white">Team</div>
          <div className="text-[11px] text-slate-400">+5 B/d / 3</div>
        </button>

        <button
          id="dashboard-goto-claim-btn"
          onClick={() => onNavigate('claim')}
          className="p-3 rounded-xl bg-[#111620]/88 backdrop-blur-md border border-white/[0.09] hover:border-white/[0.18] flex flex-col items-start gap-1 text-left transition-colors"
        >
          <div className="flex items-center justify-between w-full">
            <Coins className="w-3.5 h-3.5 text-emerald-400" />
            <ArrowRight className="w-3 h-3 text-slate-500" />
          </div>
          <div className="text-xs font-semibold text-white">24h Cycle</div>
          <div className={`text-[11px] font-medium ${isClaimReady ? 'text-emerald-400' : 'text-slate-400'}`}>
            {isClaimReady ? 'Ready' : 'Scheduled'}
          </div>
        </button>
      </section>

      {/* Download App (PWA Install) Button on Home */}
      <PWAInstallButton variant="card" />

      {/* Compact Recent Claims */}
      <section className="rounded-xl bg-[#111620]/88 backdrop-blur-md border border-white/[0.09] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="font-semibold text-white text-xs sm:text-sm">Recent Claims</h3>
          <button
            onClick={() => onNavigate('claim')}
            className="text-[11px] text-slate-400 hover:text-amber-400 transition-colors font-medium"
          >
            History
          </button>
        </div>

        {userClaims.length === 0 ? (
          <div className="px-4 py-4 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              Select a product to start daily claims.
            </p>
            <button
              onClick={() => onNavigate('products')}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-semibold text-xs shrink-0 transition-colors"
            >
              Products
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {userClaims.slice(0, 3).map(item => (
              <div
                key={item.id}
                className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-white">Day {item.dayNumber}</span>
                  <span className="text-slate-500 font-mono tabular-nums truncate">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <div className="font-semibold text-emerald-400 font-mono tabular-nums shrink-0">
                  +{formatCurrency(item.amount)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
