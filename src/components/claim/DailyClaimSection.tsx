import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  calculateDailyClaim,
  formatTimeRemaining,
  formatCurrency,
  CLAIM_COOLDOWN_MS
} from '../../utils/claimCalculator';
import {
  Sparkles,
  Clock,
  TrendingUp,
  Users,
  CheckCircle2,
  RotateCcw,
  Coins,
  ArrowRight
} from 'lucide-react';

interface DailyClaimSectionProps {
  onNavigateToProducts: () => void;
  onNavigateToReferrals: () => void;
}

export const DailyClaimSection: React.FC<DailyClaimSectionProps> = ({
  onNavigateToProducts,
  onNavigateToReferrals
}) => {
  const {
    currentUser,
    claimDailyReward,
    resetCooldownForTesting,
    claimHistory
  } = useApp();

  const [time, setTime] = useState(Date.now());
  const [claimMessage, setClaimMessage] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => setTime(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!currentUser) {
    return (
      <div className="py-12 text-center space-y-3 max-w-md mx-auto">
        <h3 className="text-lg font-bold text-white font-display">Sign in to claim daily rewards</h3>
        <p className="text-sm text-slate-400">Log in to view your 24-hour claim window and collected earnings.</p>
      </div>
    );
  }

  const calc = calculateDailyClaim(currentUser, time);
  const hasDeposited = currentUser.totalDeposited > 0;

  const handleClaim = () => {
    setClaimMessage(null);
    const res = claimDailyReward();
    setClaimMessage(res);
  };

  const userClaims = claimHistory.filter(c => c.userId === currentUser.id);
  const cooldownElapsed = currentUser.lastClaimTimestamp ? (time - currentUser.lastClaimTimestamp) : CLAIM_COOLDOWN_MS;
  const cooldownPercent = Math.min(100, Math.max(0, (cooldownElapsed / CLAIM_COOLDOWN_MS) * 100));

  const phaseLabel =
    calc.phase === 'ramp_up'
      ? `Ramp-up Phase · Day ${calc.currentDay} of 10`
      : calc.phase === 'constant_payback'
        ? `Payback Phase · Day ${calc.currentDay} of 40`
        : calc.phase === 'profit_phase'
          ? `Profit Phase · Day ${calc.currentDay - 40} of 30`
          : '70-Day Cycle Complete';

  return (
    <div className="space-y-3 sm:space-y-5">
      {/* Compact Claim Console */}
      <section className="p-4 sm:p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-amber-400">{phaseLabel}</p>
            <h1 className="text-lg sm:text-xl font-bold text-white font-display">Daily Claim</h1>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Today&apos;s Claim</span>
            <span className="text-xl sm:text-2xl font-bold text-white font-mono tabular-nums">
              {formatCurrency(calc.totalClaimAmountToday)}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0C1018] border border-white/[0.08] space-y-3">
          {!hasDeposited ? (
            <div className="space-y-2.5">
              <p className="text-xs text-amber-400">
                Select a product to unlock 24-hour daily claims.
              </p>
              <button
                id="claim-go-to-products-btn"
                onClick={onNavigateToProducts}
                className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Select Product</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : calc.isClaimable ? (
            <div className="space-y-2">
              <button
                id="claim-reward-btn"
                onClick={handleClaim}
                className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#090C11] font-bold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Coins className="w-4 h-4" />
                <span>Claim {calc.totalClaimAmountToday.toFixed(2)} Birr</span>
              </button>
              <div className="text-[11px] text-emerald-400 flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Ready to claim</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Unlocks in</span>
                </span>
                <span className="text-base font-bold text-white font-mono tabular-nums tracking-wider">
                  {formatTimeRemaining(calc.msUntilNextClaim)}
                </span>
              </div>

              <div className="w-full bg-[#111620] h-1.5 rounded-full overflow-hidden border border-white/[0.06]">
                <div
                  className="bg-amber-500 h-full transition-all duration-1000"
                  style={{ width: `${cooldownPercent}%` }}
                />
              </div>

              <button
                id="demo-reset-cooldown-btn"
                onClick={resetCooldownForTesting}
                className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Timer</span>
              </button>
            </div>
          )}

          {claimMessage && (
            <div
              className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
                claimMessage.success
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>{claimMessage.message}</span>
            </div>
          )}
        </div>

        {/* Compact Progress & Rates */}
        <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 flex items-center gap-1">
                <TrendingUp className="w-3 h-3 text-amber-400" />
                <span>Payback (1–40)</span>
              </span>
              <span className="font-mono text-amber-400 font-semibold tabular-nums">{calc.paybackProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#090C11] h-1.5 rounded-full overflow-hidden">
              <div className="bg-amber-500 h-full transition-all duration-500" style={{ width: `${calc.paybackProgressPercent}%` }} />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Profit (41–70)</span>
              <span className="font-mono text-emerald-400 font-semibold tabular-nums">{calc.profitProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#090C11] h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-500" style={{ width: `${calc.profitProgressPercent}%` }} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-[11px] text-slate-400">
          <span>
            Base: <strong className="text-slate-200 font-mono tabular-nums">{calc.tierDailyEarn.toFixed(0)} B/d</strong> · Ref: <strong className="text-emerald-400 font-mono tabular-nums">+{calc.referralBonusBirr} B/d</strong>
          </span>
          <button
            id="boost-claim-referrals-btn"
            onClick={onNavigateToReferrals}
            className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1 shrink-0"
          >
            <Users className="w-3 h-3" />
            <span>+5 B/d</span>
          </button>
        </div>
      </section>

      {/* Compact Claim History */}
      <section className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between">
          <h2 className="font-semibold text-white text-xs">
            History ({userClaims.length})
          </h2>
          <span className="text-[11px] text-slate-400 font-mono tabular-nums">
            Total: <strong className="text-white">{formatCurrency(currentUser.totalClaimed)}</strong>
          </span>
        </div>

        {userClaims.length === 0 ? (
          <div className="px-4 py-5 text-center text-xs text-slate-400">
            No claims recorded yet.
          </div>
        ) : (
          <div className="max-h-52 overflow-y-auto divide-y divide-white/[0.06]">
            {userClaims.map(item => (
              <div key={item.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-white font-mono tabular-nums">Day {item.dayNumber}</span>
                  <span className="text-slate-500 font-mono tabular-nums truncate">
                    {new Date(item.timestamp).toLocaleDateString()}
                  </span>
                </div>
                <span className="font-semibold text-emerald-400 font-mono tabular-nums shrink-0">
                  +{formatCurrency(item.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
