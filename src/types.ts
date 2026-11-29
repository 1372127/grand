export type UserRole = 'user' | 'admin';

export interface DigitalProductTier {
  id: string;
  name: string;
  priceBirr: number;
  badgeColor: string;
  bgGradient: string;
  iconName: string;
  level: number;
  tagline: string;
  perks: string[];
  recommended?: boolean;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone: string;
  password?: string;
  avatarSeed?: string;
  role: UserRole;
  registeredAt: number;
  totalDeposited: number;
  activeTierId: string | null;
  balance: number;
  totalClaimed: number;
  lastClaimTimestamp: number | null;
  claimDayCount: number; // tracks how many days claimed (1 to 70)
  referralCode: string;
  referredBy: string | null;
  referrals: ReferralRecord[];
  isLocked?: boolean;
  payoutStatus?: 'paid' | 'not_paid';
}

export interface ReferralRecord {
  id: string;
  username: string;
  joinedAt: number;
  activeTier: string | null;
  depositedAmount: number;
  rewardEarned: number;
}

export type DepositStatus = 'pending' | 'approved' | 'rejected';

export interface DepositRequest {
  id: string;
  userId: string;
  username: string;
  userPhone: string;
  tierId: string;
  tierName: string;
  amount: number;
  paymentMethod: string;
  paymentMethodTitle: string;
  senderAccountOrPhone: string;
  transactionRef: string;
  status: DepositStatus;
  createdAt: number;
  approvedAt?: number;
  adminNote?: string;
}

export interface ClaimHistoryItem {
  id: string;
  userId: string;
  amount: number;
  baseAmount: number;
  rampFactor: number;
  referralBonus: number;
  dayNumber: number;
  timestamp: number;
  status?: 'paid' | 'not_paid';
  paidAt?: number;
}

export interface PaymentAccountConfig {
  id: string;
  name: string;
  accountNumber: string;
  accountHolder: string;
  bankOrProvider: string;
  instructions: string;
  badge: string;
  isActive: boolean;
}

export interface SystemSettings {
  telegramHandle: string;
  telegramChannelUrl: string;
  telegramSupportUrl: string;
  announcePaidMessage: string;
  supportPhone: string;
  paybackDays: number;
  rampUpDays: number;
  profitDays: number;
  referralBonusPerThree: number;
  paymentAccounts: PaymentAccountConfig[];
  announcementBanner: {
    enabled: boolean;
    text: string;
    actionLabel: string;
    actionUrl: string;
  };
}

export type ForumCategory = 'proof' | 'vip' | 'announcement' | 'strategy';

export interface ForumComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  authorTier: string | null;
  content: string;
  createdAt: number;
}

export interface ForumPost {
  id: string;
  userId: string;
  authorName: string;
  authorTier: string | null;
  category: ForumCategory;
  title: string;
  content: string;
  likes: string[]; // user IDs who liked
  comments: ForumComment[];
  createdAt: number;
  isPinned?: boolean;
  proofAmount?: number;
  isVerifiedProof?: boolean;
}

export interface AppNotification {
  id: string;
  userId: string | 'all';
  title: string;
  message: string;
  type: 'claim' | 'deposit' | 'referral' | 'system' | 'forum';
  read: boolean;
  createdAt: number;
}

export interface DailyClaimCalculation {
  depositedAmount: number;
  currentDay: number;
  basePaybackDailyRate: number; // depositedAmount / 40
  rampUpMultiplier: number;
  tierDailyEarn: number;
  referralCount: number;
  referralBonusSets: number; // Math.floor(referralCount / 3)
  referralBonusBirr: number; // referralBonusSets * 5
  totalClaimAmountToday: number;
  phase: 'ramp_up' | 'constant_payback' | 'profit_phase' | 'completed';
  daysRemainingInPhase: number;
  paybackProgressPercent: number;
  profitProgressPercent: number;
  isClaimable: boolean;
  msUntilNextClaim: number;
}
