import { DailyClaimCalculation, UserProfile } from '../types';

export const CLAIM_COOLDOWN_MS = 24 * 60 * 60 * 1000; // 24 hours

export function calculateDailyClaim(
  user: UserProfile,
  currentTime: number = Date.now()
): DailyClaimCalculation {
  const depositedAmount = user.totalDeposited || 0;
  const currentDay = user.claimDayCount + 1; // The day they are about to claim for (e.g. Day 1, Day 12...)
  
  // Base daily rate over 40-day payback cycle
  const basePaybackDailyRate = depositedAmount > 0 ? depositedAmount / 40 : 0;
  
  // 10-day increment multiplier:
  // Starts at 73% on day 1, smoothly reaches 100% (1.0) on day 10.
  let rampUpMultiplier = 1.0;
  let phase: 'ramp_up' | 'constant_payback' | 'profit_phase' | 'completed' = 'constant_payback';
  let daysRemainingInPhase = 0;

  if (currentDay <= 10) {
    phase = 'ramp_up';
    // Linear progression from 0.73 to 1.00
    rampUpMultiplier = Number((0.70 + (0.03 * currentDay)).toFixed(4));
    daysRemainingInPhase = 10 - currentDay + 1;
  } else if (currentDay <= 40) {
    phase = 'constant_payback';
    rampUpMultiplier = 1.0;
    daysRemainingInPhase = 40 - currentDay + 1;
  } else if (currentDay <= 70) {
    phase = 'profit_phase';
    rampUpMultiplier = 1.0;
    daysRemainingInPhase = 70 - currentDay + 1;
  } else {
    phase = 'completed';
    rampUpMultiplier = 1.0;
    daysRemainingInPhase = 0;
  }

  // Tier base payout for today
  const tierDailyEarn = Number((basePaybackDailyRate * rampUpMultiplier).toFixed(2));

  // Referral bonus calculation: 5 Birr per 3 referrals
  const referralCount = user.referrals ? user.referrals.length : 0;
  const referralBonusSets = Math.floor(referralCount / 3);
  const referralBonusBirr = referralBonusSets * 5;

  // Total amount that will be credited on next claim
  const totalClaimAmountToday = Number((tierDailyEarn + referralBonusBirr).toFixed(2));

  // Progress metrics
  const paybackProgressPercent = Math.min(100, Math.round((Math.min(user.claimDayCount, 40) / 40) * 100));
  const profitDaysClaimed = Math.max(0, user.claimDayCount - 40);
  const profitProgressPercent = Math.min(100, Math.round((profitDaysClaimed / 30) * 100));

  // Cooldown status
  let isClaimable = false;
  let msUntilNextClaim = 0;

  if (depositedAmount > 0) {
    if (!user.lastClaimTimestamp) {
      isClaimable = true;
      msUntilNextClaim = 0;
    } else {
      const elapsed = currentTime - user.lastClaimTimestamp;
      if (elapsed >= CLAIM_COOLDOWN_MS) {
        isClaimable = true;
        msUntilNextClaim = 0;
      } else {
        isClaimable = false;
        msUntilNextClaim = CLAIM_COOLDOWN_MS - elapsed;
      }
    }
  }

  return {
    depositedAmount,
    currentDay,
    basePaybackDailyRate: Number(basePaybackDailyRate.toFixed(2)),
    rampUpMultiplier,
    tierDailyEarn,
    referralCount,
    referralBonusSets,
    referralBonusBirr,
    totalClaimAmountToday,
    phase,
    daysRemainingInPhase,
    paybackProgressPercent,
    profitProgressPercent,
    isClaimable,
    msUntilNextClaim
  };
}

export function formatTimeRemaining(ms: number): string {
  if (ms <= 0) return '00:00:00';
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount) + ' Birr';
}
