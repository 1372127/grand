import { DigitalProductTier, PaymentAccountConfig, SystemSettings, ForumPost, UserProfile } from '../types';

export const DIGITAL_PRODUCT_TIERS: DigitalProductTier[] = [
  {
    id: 'pearl',
    level: 1,
    name: 'Pulse Oximeter',
    priceBirr: 600,
    badgeColor: 'from-slate-300 to-slate-100 text-slate-900 border-slate-300',
    bgGradient: 'from-slate-900/90 via-slate-800/80 to-slate-950',
    iconName: 'Activity',
    tagline: 'Fingertip SpO2 sensor',
    perks: [
      '15.00 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'silver',
    level: 2,
    name: 'IR Thermometer',
    priceBirr: 1500,
    badgeColor: 'from-zinc-300 to-zinc-100 text-zinc-900 border-zinc-300',
    bgGradient: 'from-zinc-900/90 via-slate-800/80 to-zinc-950',
    iconName: 'Thermometer',
    tagline: 'Digital contactless scanner',
    perks: [
      '37.50 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'gold',
    level: 3,
    name: 'Earbuds Mini S4',
    priceBirr: 3500,
    badgeColor: 'from-amber-400 to-yellow-200 text-amber-950 border-amber-400',
    bgGradient: 'from-amber-950/60 via-slate-900/90 to-slate-950',
    iconName: 'Headphones',
    tagline: 'Compact wireless audio',
    recommended: true,
    perks: [
      '87.50 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'platinum',
    level: 4,
    name: 'Smart BP Cuff',
    priceBirr: 7500,
    badgeColor: 'from-teal-300 to-cyan-100 text-teal-950 border-teal-300',
    bgGradient: 'from-teal-950/60 via-slate-900/90 to-slate-950',
    iconName: 'HeartPulse',
    tagline: 'Digital wrist pressure meter',
    perks: [
      '187.50 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'diamond',
    level: 5,
    name: 'ECG Smart Band',
    priceBirr: 13500,
    badgeColor: 'from-cyan-400 to-blue-200 text-cyan-950 border-cyan-400',
    bgGradient: 'from-cyan-950/60 via-slate-900/90 to-slate-950',
    iconName: 'Watch',
    tagline: 'Wearable heart telemetry',
    perks: [
      '337.50 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'ruby',
    level: 6,
    name: 'Mesh Nebulizer',
    priceBirr: 19500,
    badgeColor: 'from-rose-400 to-pink-300 text-rose-950 border-rose-400',
    bgGradient: 'from-rose-950/60 via-slate-900/90 to-slate-950',
    iconName: 'Stethoscope',
    tagline: 'Pocket ultrasonic inhaler',
    perks: [
      '487.50 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'hero',
    level: 7,
    name: 'Pocket Ultrasound',
    priceBirr: 27000,
    badgeColor: 'from-amber-300 via-orange-400 to-red-400 text-amber-950 border-amber-300',
    bgGradient: 'from-amber-950/80 via-purple-950/60 to-slate-950',
    iconName: 'Cpu',
    tagline: 'Portable diagnostic probe',
    perks: [
      '675.00 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'apex_50k',
    level: 8,
    name: 'Thermal Vein Scanner',
    priceBirr: 50000,
    badgeColor: 'from-sky-400 to-indigo-300 text-slate-950 border-sky-400',
    bgGradient: 'from-sky-950/60 via-slate-900/90 to-slate-950',
    iconName: 'ScanLine',
    tagline: 'Optical handheld vein imager',
    perks: [
      '1,250.00 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'titan_70k',
    level: 9,
    name: 'Smart ECG Console',
    priceBirr: 70000,
    badgeColor: 'from-emerald-400 to-teal-200 text-emerald-950 border-emerald-400',
    bgGradient: 'from-emerald-950/60 via-slate-900/90 to-slate-950',
    iconName: 'Activity',
    tagline: '12-lead portable ECG monitor',
    perks: [
      '1,750.00 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  },
  {
    id: 'sovereign_100k',
    level: 10,
    name: 'Handheld Doppler Pro',
    priceBirr: 100000,
    badgeColor: 'from-amber-400 to-yellow-200 text-amber-950 border-amber-400',
    bgGradient: 'from-amber-950/70 via-slate-900/90 to-slate-950',
    iconName: 'Cpu',
    tagline: 'Wireless vascular diagnostic probe',
    perks: [
      '2,500.00 Birr/day claim',
      '40-day payback + 30-day profit'
    ]
  }
];

const LEGACY_MINERAL_NAMES = new Set([
  'Pearl VIP',
  'Silver VIP',
  'Gold VIP',
  'Platinum VIP',
  'Diamond VIP',
  'Ruby VIP',
  'Hero Crown VIP'
]);

export function migrateLegacyMineralTiers(existingTiers: DigitalProductTier[]): {
  tiers: DigitalProductTier[];
  changed: boolean;
} {
  let changed = false;
  const updated = existingTiers.map(item => {
    if (!LEGACY_MINERAL_NAMES.has(item.name)) return item;
    const replacement = DIGITAL_PRODUCT_TIERS.find(d => d.id === item.id);
    if (!replacement) return item;
    changed = true;
    return {
      ...replacement,
      priceBirr: item.priceBirr || replacement.priceBirr
    };
  });

  // Append any newly introduced catalog tiers (e.g. 50k, 70k, 100k) missing from saved state
  const existingIds = new Set(updated.map(t => t.id));
  for (const defTier of DIGITAL_PRODUCT_TIERS) {
    if (!existingIds.has(defTier.id)) {
      updated.push(defTier);
      changed = true;
    }
  }

  return { tiers: updated, changed };
}

export const INITIAL_PAYMENT_ACCOUNTS: PaymentAccountConfig[] = [
  {
    id: 'bank',
    name: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000345678901',
    accountHolder: 'GRAND VIP',
    bankOrProvider: 'Commercial Bank of Ethiopia',
    instructions: 'Transfer exact amount via CBE Mobile or Branch.',
    badge: 'Official Bank',
    isActive: true
  },
  {
    id: 'telebirr',
    name: 'Telebirr',
    accountNumber: '0911223344',
    accountHolder: 'GRAND VIP',
    bankOrProvider: 'Ethio Telecom Telebirr',
    instructions: 'Send exact Birr amount via Telebirr app.',
    badge: 'Instant Transfer',
    isActive: true
  }
];

export const INITIAL_SYSTEM_SETTINGS: SystemSettings = {
  telegramHandle: '@GrandVipSupport',
  telegramChannelUrl: 'https://t.me/+EUhqvH3oQRowYjBk',
  telegramSupportUrl: 'https://t.me/+EUhqvH3oQRowYjBk',
  announcePaidMessage: "⚡ Send transfer screenshot to Telegram to activate your product within minutes!",
  supportPhone: '+251 91 122 3344',
  paybackDays: 40,
  rampUpDays: 10,
  profitDays: 30,
  referralBonusPerThree: 5,
  paymentAccounts: INITIAL_PAYMENT_ACCOUNTS,
  announcementBanner: {
    enabled: false,
    text: "",
    actionLabel: "Telegram Support",
    actionUrl: "https://t.me/+EUhqvH3oQRowYjBk"
  }
};

export function migrateLegacyBrandingSettings(settings: SystemSettings): {
  settings: SystemSettings;
  changed: boolean;
} {
  let changed = false;
  const legacyHolders = new Set(['HERO DIGITAL VENTURES', 'HERO DIGITAL PLATFORM']);
  const nextAccounts = Array.isArray(settings.paymentAccounts)
    ? settings.paymentAccounts.map(acc => {
        if (legacyHolders.has(acc.accountHolder)) {
          changed = true;
          return { ...acc, accountHolder: 'GRAND VIP' };
        }
        return acc;
      })
    : INITIAL_PAYMENT_ACCOUNTS;

  let nextHandle = settings.telegramHandle;
  if (nextHandle === '@HeroSupportAdmin') {
    nextHandle = '@GrandVipSupport';
    changed = true;
  }

  return {
    settings: changed
      ? { ...settings, paymentAccounts: nextAccounts, telegramHandle: nextHandle }
      : settings,
    changed
  };
}

export const INITIAL_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post-official-1',
    userId: 'admin-master-root',
    authorName: 'Grand VIP Admin',
    authorTier: 'hero',
    category: 'announcement',
    title: 'Welcome to Grand VIP - Official Rules & 40-Day Payback Guide',
    content: 'Welcome to Grand VIP! Send your transfer screenshot to Telegram @GrandVipSupport after ordering a product.',
    likes: ['admin-master-root'],
    comments: [],
    createdAt: Date.now(),
    isPinned: true
  }
];

export const INITIAL_ADMIN_USER: UserProfile = {
  id: 'admin-master-root',
  username: 'admin',
  email: 'admin@grandvip.com',
  phone: '0911000000',
  password: 'spicker',
  avatarSeed: 'admin',
  role: 'admin',
  registeredAt: Date.now(),
  totalDeposited: 0,
  activeTierId: null,
  balance: 0,
  totalClaimed: 0,
  lastClaimTimestamp: null,
  claimDayCount: 0,
  referralCode: 'GVIPADMIN',
  referredBy: null,
  referrals: []
};
