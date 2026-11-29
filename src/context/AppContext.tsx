import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  UserProfile, 
  DigitalProductTier, 
  DepositRequest, 
  ClaimHistoryItem, 
  SystemSettings, 
  ForumPost, 
  AppNotification, 
  PaymentAccountConfig 
} from '../types';
import { 
  DIGITAL_PRODUCT_TIERS, 
  INITIAL_SYSTEM_SETTINGS, 
  INITIAL_FORUM_POSTS, 
  INITIAL_ADMIN_USER,
  migrateLegacyMineralTiers,
  migrateLegacyBrandingSettings
} from '../data/initialData';
import { calculateDailyClaim } from '../utils/claimCalculator';
import confetti from 'canvas-confetti';

interface AppContextType {
  currentUser: UserProfile | null;
  isAdmin: boolean;
  users: UserProfile[];
  tiers: DigitalProductTier[];
  depositRequests: DepositRequest[];
  claimHistory: ClaimHistoryItem[];
  systemSettings: SystemSettings;
  forumPosts: ForumPost[];
  notifications: AppNotification[];
  unreadNotificationCount: number;
  
  // Auth methods
  login: (identifier: string, pass: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
  register: (username: string, phone: string, email: string, pass: string, refCode?: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
  logout: () => void;
  switchUserRoleDemo: (role: 'user' | 'admin') => void;
  
  // Financial & Purchases
  submitDeposit: (tierId: string, paymentMethod: string, senderAccount: string, txRef: string) => { success: boolean; message: string };
  approveDeposit: (requestId: string, adminNote?: string) => void;
  rejectDeposit: (requestId: string, reason?: string) => void;
  claimDailyReward: () => { success: boolean; amount: number; message: string };
  resetCooldownForTesting: () => void;
  
  // Settings & Admin Management
  updateSystemSettings: (settings: Partial<SystemSettings>) => void;
  updateTier: (tier: DigitalProductTier) => void;
  resetTiersToDefault: () => void;
  updatePaymentAccount: (account: PaymentAccountConfig) => void;
  addPaymentAccount: (account: Omit<PaymentAccountConfig, 'id'>) => void;
  deletePaymentAccount: (id: string) => void;
  toggleUserLock: (userId: string) => void;
  adjustUserBalance: (userId: string, amountDiff: number) => void;
  updateUserTier: (userId: string, tierId: string | null) => void;
  resetUserClaimCooldown: (userId: string) => void;
  markUserClaimPayoutStatus: (userId: string, status: 'paid' | 'not_paid') => void;
  deleteUser: (userId: string) => void;
  
  // Community Forum
  addForumPost: (title: string, content: string, category: ForumPost['category'], proofAmount?: number) => void;
  likeForumPost: (postId: string) => void;
  addForumComment: (postId: string, content: string) => void;
  deleteForumPost: (postId: string) => void;
  verifyForumProof: (postId: string) => void;
  togglePinForumPost: (postId: string) => void;
  
  // Notifications
  sendNotification: (title: string, message: string, targetUserId?: string | 'all', type?: AppNotification['type']) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  requestPushPermission: () => Promise<boolean>;

  // Database Wipe / Reset for Production Readiness
  wipeAllDataExceptAdmin: () => void;
  realTimeTick: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Database storage keys (versioned for pristine production state)
const STORAGE_KEYS = {
  USER: 'hero_v2_current_user',
  ALL_USERS: 'hero_v2_all_users',
  TIERS: 'hero_v2_tiers',
  DEPOSITS: 'hero_v2_deposits',
  SETTINGS: 'hero_v2_settings',
  CLAIMS: 'hero_v2_claims',
  POSTS: 'hero_v2_posts',
  NOTIFICATIONS: 'hero_v2_notifications',
  CLEANED_FLAG: 'hero_v2_db_ready'
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Real-time master ticker running every 1000ms for live counts + cross-tab localStorage synchronization
  const [realTimeTick, setRealTimeTick] = useState<number>(Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setRealTimeTick(Date.now());
    }, 1000);

    // Cross-tab real-time storage event listener for instant multi-window sync
    const handleStorageChange = (e: StorageEvent) => {
      if (!e.key) return;
      if (e.key === STORAGE_KEYS.ALL_USERS && e.newValue) {
        try { setUsers(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.DEPOSITS && e.newValue) {
        try { setDepositRequests(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.CLAIMS && e.newValue) {
        try { setClaimHistory(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.SETTINGS && e.newValue) {
        try { setSystemSettings(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
      if (e.key === STORAGE_KEYS.USER && e.newValue) {
        try { setCurrentUser(JSON.parse(e.newValue)); } catch (err) { console.error(err); }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Clean initial load: Wipe all mock data if first time loading v2 database
  const [users, setUsers] = useState<UserProfile[]>(() => {
    // Clear old legacy mock storage keys if present
    try {
      localStorage.removeItem('hero_all_users');
      localStorage.removeItem('hero_deposits');
      localStorage.removeItem('hero_claims');
      localStorage.removeItem('hero_posts');
      localStorage.removeItem('hero_notifications');
    } catch (e) {
      console.warn(e);
    }

    const saved = localStorage.getItem(STORAGE_KEYS.ALL_USERS);
    if (saved) {
      try { 
        const parsed: UserProfile[] = JSON.parse(saved); 
        // Ensure admin user is always in the database with preset credentials
        const adminFound = parsed.find(u => u.username.toLowerCase() === 'admin' || u.role === 'admin');
        const nonAdmins = parsed.filter(u => u.username.toLowerCase() !== 'admin' && u.role !== 'admin');
        return [adminFound ? { ...INITIAL_ADMIN_USER, ...adminFound } : INITIAL_ADMIN_USER, ...nonAdmins];
      } catch (e) { 
        console.error(e); 
      }
    }
    return [INITIAL_ADMIN_USER];
  });

  const [tiers, setTiers] = useState<DigitalProductTier[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TIERS);
    if (saved) {
      try {
        return migrateLegacyMineralTiers(JSON.parse(saved)).tiers;
      } catch (e) {
        console.error(e);
      }
    }
    return DIGITAL_PRODUCT_TIERS;
  });

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (parsed.username?.toLowerCase() === 'admin' || parsed.role === 'admin') {
          return { ...INITIAL_ADMIN_USER, ...parsed };
        }
        return parsed;
      } catch (e) { 
        console.error(e); 
      }
    }
    // Default to null: visiting the link directly opens the Login / Registration page
    return null;
  });

  const [depositRequests, setDepositRequests] = useState<DepositRequest[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DEPOSITS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const [systemSettings, setSystemSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.telegramChannelUrl || parsed.telegramChannelUrl.includes('HeroOfficialCommunity')) {
          parsed.telegramChannelUrl = INITIAL_SYSTEM_SETTINGS.telegramChannelUrl;
        }
        return migrateLegacyBrandingSettings({ ...INITIAL_SYSTEM_SETTINGS, ...parsed }).settings;
      } catch (e) { 
        console.error(e); 
      }
    }
    return INITIAL_SYSTEM_SETTINGS;
  });

  const [claimHistory, setClaimHistory] = useState<ClaimHistoryItem[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CLAIMS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [];
  });

  const [forumPosts, setForumPosts] = useState<ForumPost[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_FORUM_POSTS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [
      {
        id: 'notif-ready-1',
        userId: 'all',
        title: '💎 Grand VIP Live & Ready',
        message: 'System is configured and ready for deposits, Telegram confirmations, and 24h daily reward claims.',
        type: 'system',
        read: false,
        createdAt: Date.now()
      }
    ];
  });

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
      // update in users list too
      setUsers(prev => prev.map(u => u.id === currentUser.id ? currentUser : u));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(tiers));
  }, [tiers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify(depositRequests));
  }, [depositRequests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(systemSettings));
  }, [systemSettings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(claimHistory));
  }, [claimHistory]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(forumPosts));
  }, [forumPosts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  const isAdmin = currentUser?.role === 'admin' || (currentUser?.username?.toLowerCase() === 'admin');

  // Push Notification dispatcher helper
  const sendNotification = useCallback((
    title: string, 
    message: string, 
    targetUserId: string | 'all' = 'all', 
    type: AppNotification['type'] = 'system'
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: targetUserId,
      title,
      message,
      type,
      read: false,
      createdAt: Date.now()
    };
    setNotifications(prev => [newNotif, ...prev]);

    // Native Web Push Notification trigger if permission granted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: message,
          icon: '/favicon.ico'
        });
      } catch (e) {
        console.warn('Native notification skipped:', e);
      }
    }
  }, []);

  // Request browser push permission
  const requestPushPermission = async (): Promise<boolean> => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          sendNotification('🔔 Push Notifications Activated', 'You will receive instant alerts for daily claims and payment approvals!');
          return true;
        }
      } catch (e) {
        console.error('Push permission error:', e);
      }
    }
    return false;
  };

  // Worldwide Server Synchronization & Real-time Tracker
  const serverVersionRef = React.useRef<number>(0);

  const fetchServerState = useCallback(async (isInitial = false) => {
    try {
      const url = isInitial ? '/api/state' : `/api/state?version=${serverVersionRef.current}`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (data.modified) {
        serverVersionRef.current = data.version;
        if (Array.isArray(data.users)) setUsers(data.users);
        if (Array.isArray(data.depositRequests)) setDepositRequests(data.depositRequests);
        if (Array.isArray(data.claimHistory)) setClaimHistory(data.claimHistory);
        if (data.systemSettings) setSystemSettings(migrateLegacyBrandingSettings(data.systemSettings).settings);
        if (Array.isArray(data.tiers)) setTiers(migrateLegacyMineralTiers(data.tiers).tiers);
        if (Array.isArray(data.forumPosts)) setForumPosts(data.forumPosts);
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);

        // Keep active currentUser in sync with live server updates
        setCurrentUser(prevUser => {
          if (!prevUser) return null;
          const fresh = (data.users as UserProfile[]).find(u => u.id === prevUser.id);
          if (fresh) {
            return { ...prevUser, ...fresh };
          }
          return prevUser;
        });
      }
    } catch {
      // Offline / fallback to local state quietly
    }
  }, []);

  // Poll server state every 1500ms for instant worldwide synchronization across all devices and WiFis
  useEffect(() => {
    fetchServerState(true);
    const interval = setInterval(() => {
      fetchServerState(false);
    }, 1500);
    return () => clearInterval(interval);
  }, [fetchServerState]);

  // Auth: Login
  const login = async (identifier: string, pass: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPass = pass.trim();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, password: cleanPass })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        sendNotification('👋 Welcome Back', `Logged in as ${data.user.username}`, data.user.id, 'system');
        fetchServerState(true);
        return { success: true, message: data.message };
      } else if (!res.ok) {
        return { success: false, message: data.message || 'Login failed.' };
      }
    } catch {
      // Network fallback to local data
    }
    
    // Check Admin Credentials: user: admin, pass: spicker (preset in database)
    if (cleanId === 'admin') {
      let adminObj = users.find(u => u.username.toLowerCase() === 'admin');
      const expectedAdminPass = adminObj?.password || 'spicker';
      if (cleanPass !== expectedAdminPass) {
        return { 
          success: false, 
          message: 'Invalid username or password.' 
        };
      }
      if (!adminObj) {
        adminObj = INITIAL_ADMIN_USER;
        setUsers(prev => [adminObj!, ...prev]);
      }
      setCurrentUser(adminObj);
      sendNotification('🔐 Admin Logged In', 'Welcome back to Grand VIP Management Dashboard!', adminObj.id, 'system');
      return { success: true, message: 'Welcome Admin! Logged into Control Board.' };
    }

    // Standard User Login
    const foundUser = users.find(u => 
      u.username.toLowerCase() === cleanId || 
      u.phone === identifier.trim() || 
      u.email.toLowerCase() === cleanId
    );

    if (!foundUser) {
      return { success: false, message: 'Account not found. Please check your username or create an account.' };
    }

    // Verify Password
    if (foundUser.password && cleanPass !== foundUser.password) {
      return { success: false, message: 'Incorrect password. Please verify your password and try again.' };
    }

    if (foundUser.isLocked) {
      return { success: false, message: 'This account is currently restricted. Please contact support.' };
    }

    setCurrentUser(foundUser);
    sendNotification('👋 Welcome Back', `Logged in as ${foundUser.username}`, foundUser.id, 'system');
    return { success: true, message: `Welcome back, ${foundUser.username}!` };
  };

  // Auth: Register
  const register = async (username: string, phone: string, email: string, pass: string, refCode?: string) => {
    const trimmedUser = username.trim();
    const trimmedPhone = phone.trim();
    const trimmedPass = pass.trim();

    if (!trimmedUser || !trimmedPhone) {
      return { success: false, message: 'Please enter username and phone number.' };
    }

    if (!trimmedPass) {
      return { success: false, message: 'Please enter a secure password.' };
    }

    if (trimmedUser.toLowerCase() === 'admin') {
      return { success: false, message: 'The username "admin" is reserved for platform administrators.' };
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: trimmedUser, phone: trimmedPhone, email, password: trimmedPass, refCode })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setUsers(prev => [data.user, ...prev.filter(u => u.id !== data.user.id)]);
        setCurrentUser(data.user);
        sendNotification('🎉 Account Created & Stored', `Welcome ${data.user.username}! Your account is registered worldwide.`, data.user.id, 'system');
        fetchServerState(true);
        return { success: true, message: data.message };
      } else if (!res.ok) {
        return { success: false, message: data.message || 'Registration failed.' };
      }
    } catch {
      // Local fallback
    }

    if (users.some(u => u.username.toLowerCase() === trimmedUser.toLowerCase())) {
      return { success: false, message: 'Username is already registered. Please choose another username or log in.' };
    }

    if (users.some(u => u.phone === trimmedPhone)) {
      return { success: false, message: 'Phone number is already registered with another account.' };
    }

    let referredByUser: UserProfile | undefined;
    if (refCode) {
      referredByUser = users.find(u => u.referralCode.toUpperCase() === refCode.trim().toUpperCase());
    }

    const newUser: UserProfile = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      username: trimmedUser,
      email: email.trim() || `${trimmedUser.toLowerCase()}@grandvip.com`,
      phone: trimmedPhone,
      password: trimmedPass,
      avatarSeed: trimmedUser,
      role: 'user',
      registeredAt: Date.now(),
      totalDeposited: 0,
      activeTierId: null,
      balance: 0,
      totalClaimed: 0,
      lastClaimTimestamp: null,
      claimDayCount: 0,
      referralCode: `GVIP${Math.floor(1000 + Math.random() * 9000)}`,
      referredBy: referredByUser ? referredByUser.username : null,
      referrals: []
    };

    // Credit referrer if exists
    if (referredByUser) {
      const newRefRecord = {
        id: `ref_${Date.now()}`,
        username: newUser.username,
        joinedAt: Date.now(),
        activeTier: null,
        depositedAmount: 0,
        rewardEarned: 0
      };
      setUsers(prev => prev.map(u => {
        if (u.id === referredByUser!.id) {
          return {
            ...u,
            referrals: [newRefRecord, ...u.referrals]
          };
        }
        return u;
      }));
    }

    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    sendNotification('🎉 Account Created & Stored', `Welcome ${newUser.username}! Your account is registered and saved securely.`, newUser.id, 'system');

    return { success: true, message: 'Account created and saved successfully! You are now logged in.' };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const switchUserRoleDemo = (role: 'user' | 'admin') => {
    if (role === 'admin') {
      login('admin', 'spicker');
    } else {
      const nonAdmin = users.find(u => u.role !== 'admin');
      if (nonAdmin) {
        setCurrentUser(nonAdmin);
      }
    }
  };

  // Purchase / Deposit Submission (Synchronized to Worldwide Server)
  const submitDeposit = (tierId: string, paymentMethodId: string, senderAccount: string, txRef: string) => {
    if (!currentUser) {
      return { success: false, message: 'Please log in to make a purchase.' };
    }

    const tier = tiers.find(t => t.id === tierId) || DIGITAL_PRODUCT_TIERS.find(t => t.id === tierId);
    if (!tier) {
      return { success: false, message: 'Invalid product selected.' };
    }

    const paymentMethod = systemSettings.paymentAccounts.find(a => a.id === paymentMethodId) || {
      name: paymentMethodId === 'bank' ? 'Commercial Bank of Ethiopia (CBE)' : 'Telebirr',
      bankOrProvider: 'Mobile/Bank Transfer'
    };

    const newRequest: DepositRequest = {
      id: `dep_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
      userId: currentUser.id,
      username: currentUser.username,
      userPhone: currentUser.phone,
      tierId: tier.id,
      tierName: tier.name,
      amount: tier.priceBirr,
      paymentMethod: paymentMethodId,
      paymentMethodTitle: paymentMethod.name,
      senderAccountOrPhone: senderAccount || currentUser.phone,
      transactionRef: txRef || `VERIFY-${Date.now().toString().slice(-6)}`,
      status: 'pending',
      createdAt: Date.now()
    };

    // Optimistic local state update
    setDepositRequests(prev => [newRequest, ...prev]);

    // Send to central server so Admin gets it worldwide in real time
    fetch('/api/deposits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: currentUser.id,
        tierId: tier.id,
        paymentMethodId,
        senderAccount: senderAccount || currentUser.phone,
        txRef: txRef || newRequest.transactionRef
      })
    })
    .then(r => r.json())
    .then(d => {
      if (d.success && d.deposit) {
        setDepositRequests(prev => [d.deposit, ...prev.filter(r => r.id !== newRequest.id)]);
      }
      fetchServerState(false);
    })
    .catch(err => console.error('Error syncing deposit to server:', err));

    // Notify Admin & User
    sendNotification(
      '📥 New Pending Deposit', 
      `${currentUser.username} submitted ${tier.priceBirr} Birr for ${tier.name} via ${paymentMethod.name}. Ref: ${txRef}`,
      'admin',
      'deposit'
    );

    sendNotification(
      '⏳ Purchase Pending Confirmation',
      `Your purchase of ${tier.name} (${tier.priceBirr} Birr) is pending approval. It has been sent to Admin in real time!`,
      currentUser.id,
      'deposit'
    );

    return { 
      success: true, 
      message: `Deposit submitted! Status is PENDING. Sent to Admin dashboard in real time.` 
    };
  };

  // Admin: Approve Deposit (Activates Tier & Prepares Daily Claims Worldwide)
  const approveDeposit = (requestId: string, adminNote?: string) => {
    const request = depositRequests.find(r => r.id === requestId);
    if (!request) return;

    setDepositRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status: 'approved',
          approvedAt: Date.now(),
          adminNote: adminNote || 'Approved by Admin'
        };
      }
      return r;
    }));

    // Update target user's totalDeposited, activeTierId, and trigger daily claim readiness
    setUsers(prev => prev.map(u => {
      if (u.id === request.userId) {
        const newTotal = (u.totalDeposited || 0) + request.amount;
        const updated = {
          ...u,
          totalDeposited: newTotal,
          activeTierId: request.tierId,
          lastClaimTimestamp: null // Ready to claim immediately on approval!
        };
        if (currentUser?.id === u.id) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));

    // Update current user if it is the target
    if (currentUser?.id === request.userId) {
      setCurrentUser(prev => prev ? {
        ...prev,
        totalDeposited: (prev.totalDeposited || 0) + request.amount,
        activeTierId: request.tierId,
        lastClaimTimestamp: null
      } : null);
    }

    // Persist to central server
    fetch('/api/deposits/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ depositId: requestId, adminNote })
    })
    .then(() => fetchServerState(true))
    .catch(err => console.error('Error approving deposit on server:', err));

    // Notify user
    sendNotification(
      '✅ Deposit Approved & Product Activated!',
      `Congratulations ${request.username}! Your ${request.tierName} (${request.amount} Birr) has been approved. Your 24hr daily claim is now unlocked!`,
      request.userId,
      'deposit'
    );
  };

  // Admin: Reject Deposit
  const rejectDeposit = (requestId: string, reason: string = 'Payment could not be verified') => {
    const request = depositRequests.find(r => r.id === requestId);
    if (!request) return;

    setDepositRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status: 'rejected',
          adminNote: reason
        };
      }
      return r;
    }));

    // Persist to central server
    fetch('/api/deposits/reject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ depositId: requestId, reason })
    })
    .then(() => fetchServerState(true))
    .catch(err => console.error('Error rejecting deposit on server:', err));

    sendNotification(
      '❌ Deposit Request Rejected',
      `Your deposit of ${request.amount} Birr was declined: "${reason}". Please contact Telegram @GrandVipSupport for assistance.`,
      request.userId,
      'deposit'
    );
  };

  // Daily Claim Logic (Worldwide Real-Time Synchronized)
  const claimDailyReward = () => {
    if (!currentUser) {
      return { success: false, amount: 0, message: 'Please log in to claim daily rewards.' };
    }

    if (!currentUser.totalDeposited || currentUser.totalDeposited <= 0) {
      return { success: false, amount: 0, message: 'Please select a product first to activate daily claims.' };
    }

    const calc = calculateDailyClaim(currentUser);

    if (!calc.isClaimable) {
      return { success: false, amount: 0, message: 'Daily claim is on 24-hour cooldown. Please check the timer.' };
    }

    const claimAmount = calc.totalClaimAmountToday;
    const newClaimDay = currentUser.claimDayCount + 1;
    const now = Date.now();

    const newClaimRecord: ClaimHistoryItem = {
      id: `claim_${now}_${Math.random().toString(36).substring(2, 6)}`,
      userId: currentUser.id,
      amount: claimAmount,
      baseAmount: calc.tierDailyEarn,
      rampFactor: calc.rampUpMultiplier,
      referralBonus: calc.referralBonusBirr,
      dayNumber: newClaimDay,
      timestamp: now
    };

    const updatedUser: UserProfile = {
      ...currentUser,
      balance: Number((currentUser.balance + claimAmount).toFixed(2)),
      totalClaimed: Number((currentUser.totalClaimed + claimAmount).toFixed(2)),
      claimDayCount: newClaimDay,
      lastClaimTimestamp: now
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    setClaimHistory(prev => [newClaimRecord, ...prev]);

    // Send to central server
    fetch('/api/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id })
    })
    .then(() => fetchServerState(true))
    .catch(err => console.error('Error claiming reward on server:', err));

    // Fire celebratory confetti!
    try {
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6']
      });
    } catch (e) {
      console.warn(e);
    }

    sendNotification(
      '💰 Daily Claim Success!',
      `You successfully claimed ${claimAmount.toFixed(2)} Birr for Day ${newClaimDay}! Next claim unlocks in 24 hours.`,
      currentUser.id,
      'claim'
    );

    return {
      success: true,
      amount: claimAmount,
      message: `Claimed ${claimAmount.toFixed(2)} Birr successfully! (Base: ${calc.tierDailyEarn} + Referral Bonus: ${calc.referralBonusBirr} Birr)`
    };
  };

  // Demo helper: reset 24hr cooldown
  const resetCooldownForTesting = () => {
    if (!currentUser) return;
    const updated = {
      ...currentUser,
      lastClaimTimestamp: null
    };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, updates: { lastClaimTimestamp: null } })
    }).catch(console.error);
    sendNotification('⏱️ Timer Reset (Demo)', '24-hour claim cooldown reset for instant testing!', currentUser.id, 'system');
  };

  // Admin settings update
  const updateSystemSettings = (newSettings: Partial<SystemSettings>) => {
    setSystemSettings(prev => ({
      ...prev,
      ...newSettings
    }));
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: newSettings })
    }).catch(console.error);
    sendNotification('⚙️ Settings Updated', 'System configurations & Telegram links have been updated.', 'admin');
  };

  const updatePaymentAccount = (account: PaymentAccountConfig) => {
    const updatedAccounts = systemSettings.paymentAccounts.map(a => a.id === account.id ? account : a);
    setSystemSettings(prev => ({
      ...prev,
      paymentAccounts: updatedAccounts
    }));
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { paymentAccounts: updatedAccounts } })
    }).catch(console.error);
  };

  const addPaymentAccount = (account: Omit<PaymentAccountConfig, 'id'>) => {
    const newAcc: PaymentAccountConfig = {
      ...account,
      id: `acc_${Date.now()}`
    };
    const updatedAccounts = [...systemSettings.paymentAccounts, newAcc];
    setSystemSettings(prev => ({
      ...prev,
      paymentAccounts: updatedAccounts
    }));
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { paymentAccounts: updatedAccounts } })
    }).catch(console.error);
  };

  const deletePaymentAccount = (id: string) => {
    const updatedAccounts = systemSettings.paymentAccounts.filter(a => a.id !== id);
    setSystemSettings(prev => ({
      ...prev,
      paymentAccounts: updatedAccounts
    }));
    fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ settings: { paymentAccounts: updatedAccounts } })
    }).catch(console.error);
  };

  const toggleUserLock = (userId: string) => {
    let newLockState = false;
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        newLockState = !u.isLocked;
        const updated = { ...u, isLocked: newLockState };
        if (currentUser?.id === userId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, updates: { isLocked: newLockState } })
    }).catch(console.error);
  };

  const adjustUserBalance = (userId: string, amountDiff: number) => {
    let finalBalance = 0;
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        finalBalance = Math.max(0, u.balance + amountDiff);
        const updated = { ...u, balance: finalBalance };
        if (currentUser?.id === userId) setCurrentUser(updated);
        return updated;
      }
      return u;
    }));
    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, updates: { balance: finalBalance } })
    }).catch(console.error);
  };

  const updateTier = (updatedTier: DigitalProductTier) => {
    const updatedTiers = tiers.map(t => t.id === updatedTier.id ? updatedTier : t);
    setTiers(updatedTiers);
    fetch('/api/tiers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tiers: updatedTiers })
    }).catch(console.error);
    sendNotification('📦 Product Updated', `${updatedTier.name} price set to ${updatedTier.priceBirr} Birr.`, 'admin');
  };

  const resetTiersToDefault = () => {
    setTiers(DIGITAL_PRODUCT_TIERS);
    fetch('/api/tiers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tiers: DIGITAL_PRODUCT_TIERS })
    }).catch(console.error);
    sendNotification('🔄 Products Reset', 'All 7 products have been reset to default rates.', 'admin');
  };

  const updateUserTier = (userId: string, tierId: string | null) => {
    const selectedTier = tiers.find(t => t.id === tierId);
    let newDeposit = 0;
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        newDeposit = selectedTier ? selectedTier.priceBirr : (tierId ? u.totalDeposited : 0);
        const updated = {
          ...u,
          activeTierId: tierId,
          totalDeposited: newDeposit
        };
        if (currentUser?.id === userId) setCurrentUser(updated);
        return updated;
      }
      return u;
    }));
    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, updates: { activeTierId: tierId, totalDeposited: newDeposit } })
    }).catch(console.error);
    sendNotification('👑 User Tier Modified', `Updated user tier to ${selectedTier ? selectedTier.name : 'None'}.`, 'admin');
  };

  const resetUserClaimCooldown = (userId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = { ...u, lastClaimTimestamp: null };
        if (currentUser?.id === userId) setCurrentUser(updated);
        return updated;
      }
      return u;
    }));
    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, updates: { lastClaimTimestamp: null } })
    }).catch(console.error);
    sendNotification('⏱️ Claim Timer Reset', 'User claim cooldown has been cleared by admin.', 'admin');
  };

  const markUserClaimPayoutStatus = (userId: string, status: 'paid' | 'not_paid') => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = { ...u, payoutStatus: status };
        if (currentUser?.id === userId) setCurrentUser(updated);
        return updated;
      }
      return u;
    }));

    // Also update claims history for this user
    setClaimHistory(prev => prev.map(c => {
      if (c.userId === userId) {
        return {
          ...c,
          status,
          paidAt: status === 'paid' ? Date.now() : undefined
        };
      }
      return c;
    }));

    fetch('/api/users/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, updates: { payoutStatus: status } })
    }).catch(console.error);

    const user = users.find(u => u.id === userId);
    if (status === 'paid' && user) {
      sendNotification(
        '💸 Payout Transferred!',
        `Your daily reward claims totalling ${user.totalClaimed.toFixed(2)} Birr have been processed and paid!`,
        userId,
        'claim'
      );
    }
  };

  const deleteUser = (userId: string) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
    if (currentUser?.id === userId) logout();
    fetch('/api/users/delete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    }).catch(console.error);
  };

  // Factory Wipe / Reset Database (Preserves only pristine Admin account)
  const wipeAllDataExceptAdmin = () => {
    // 1. Reset Admin profile
    const freshAdmin: UserProfile = {
      ...INITIAL_ADMIN_USER,
      balance: 0,
      totalDeposited: 0,
      totalClaimed: 0,
      claimDayCount: 0,
      lastClaimTimestamp: null,
      activeTierId: null,
      referrals: []
    };

    setUsers([freshAdmin]);
    setCurrentUser(freshAdmin);
    setDepositRequests([]);
    setClaimHistory([]);
    setForumPosts(INITIAL_FORUM_POSTS);
    setTiers(DIGITAL_PRODUCT_TIERS);
    setNotifications([
      {
        id: `notif-reset-${Date.now()}`,
        userId: 'all',
        title: '✨ Database Reset Complete',
        message: 'All test users, fake deposits, and claim records were successfully wiped. System is live and pristine for real work.',
        type: 'system',
        read: false,
        createdAt: Date.now()
      }
    ]);

    // Clear local storage
    try {
      localStorage.setItem(STORAGE_KEYS.ALL_USERS, JSON.stringify([freshAdmin]));
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(freshAdmin));
      localStorage.setItem(STORAGE_KEYS.DEPOSITS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(INITIAL_FORUM_POSTS));
      localStorage.setItem(STORAGE_KEYS.TIERS, JSON.stringify(DIGITAL_PRODUCT_TIERS));
    } catch (e) {
      console.error(e);
    }

    // Call server reset API
    fetch('/api/reset', { method: 'POST' }).catch(console.error);
  };

  // Forum Methods
  const addForumPost = (
    title: string, 
    content: string, 
    category: ForumPost['category'], 
    proofAmount?: number
  ) => {
    if (!currentUser) return;
    const newPost: ForumPost = {
      id: `post_${Date.now()}`,
      userId: currentUser.id,
      authorName: currentUser.username,
      authorTier: currentUser.activeTierId,
      category,
      title,
      content,
      likes: [currentUser.id],
      comments: [],
      createdAt: Date.now(),
      proofAmount: proofAmount || undefined,
      isVerifiedProof: category === 'proof' && (currentUser.totalDeposited > 0)
    };
    setForumPosts(prev => [newPost, ...prev]);
    sendNotification('📝 New Community Post', `${currentUser.username} posted: "${title.slice(0, 40)}..."`);
  };

  const likeForumPost = (postId: string) => {
    if (!currentUser) return;
    setForumPosts(prev => prev.map(p => {
      if (p.id === postId) {
        const hasLiked = p.likes.includes(currentUser.id);
        const newLikes = hasLiked 
          ? p.likes.filter(id => id !== currentUser.id)
          : [...p.likes, currentUser.id];
        return { ...p, likes: newLikes };
      }
      return p;
    }));
  };

  const addForumComment = (postId: string, content: string) => {
    if (!currentUser || !content.trim()) return;
    const comment: ForumPost['comments'][0] = {
      id: `comm_${Date.now()}`,
      postId,
      userId: currentUser.id,
      authorName: currentUser.username,
      authorTier: currentUser.activeTierId,
      content: content.trim(),
      createdAt: Date.now()
    };
    setForumPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, comment]
        };
      }
      return p;
    }));
  };

  const deleteForumPost = (postId: string) => {
    setForumPosts(prev => prev.filter(p => p.id !== postId));
  };

  const verifyForumProof = (postId: string) => {
    setForumPosts(prev => prev.map(p => p.id === postId ? { ...p, isVerifiedProof: !p.isVerifiedProof } : p));
  };

  const togglePinForumPost = (postId: string) => {
    setForumPosts(prev => prev.map(p => p.id === postId ? { ...p, isPinned: !p.isPinned } : p));
  };

  const markNotificationRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => {
      const isVisible = isAdmin 
        ? (n.userId === 'admin' || n.userId === 'all' || (currentUser && n.userId === currentUser.id))
        : (n.userId !== 'admin' && n.userId !== 'admin-master' && (n.userId === 'all' || (currentUser && n.userId === currentUser.id)));
      return isVisible ? { ...n, read: true } : n;
    }));
  };

  const unreadNotificationCount = notifications.filter(n => {
    if (n.read) return false;
    if (isAdmin) {
      return n.userId === 'admin' || n.userId === 'all' || (currentUser && n.userId === currentUser.id);
    }
    // Regular user
    if (n.userId === 'admin' || n.userId === 'admin-master' || n.userId === 'admin-master-root') {
      return false;
    }
    if (n.userId === 'all') return true;
    if (currentUser && n.userId === currentUser.id) return true;
    return false;
  }).length;

  return (
    <AppContext.Provider value={{
      currentUser,
      isAdmin,
      users,
      tiers,
      depositRequests,
      claimHistory,
      systemSettings,
      forumPosts,
      notifications,
      unreadNotificationCount,
      login,
      register,
      logout,
      switchUserRoleDemo,
      submitDeposit,
      approveDeposit,
      rejectDeposit,
      claimDailyReward,
      resetCooldownForTesting,
      updateSystemSettings,
      updateTier,
      resetTiersToDefault,
      updatePaymentAccount,
      addPaymentAccount,
      deletePaymentAccount,
      toggleUserLock,
      adjustUserBalance,
      updateUserTier,
      resetUserClaimCooldown,
      markUserClaimPayoutStatus,
      deleteUser,
      addForumPost,
      likeForumPost,
      addForumComment,
      deleteForumPost,
      verifyForumProof,
      togglePinForumPost,
      sendNotification,
      markNotificationRead,
      markAllNotificationsRead,
      requestPushPermission,
      wipeAllDataExceptAdmin,
      realTimeTick
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
