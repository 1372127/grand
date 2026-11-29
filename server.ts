import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore,
  initializeFirestore,
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  deleteDoc, 
  Firestore 
} from 'firebase/firestore';
import { 
  INITIAL_ADMIN_USER, 
  INITIAL_SYSTEM_SETTINGS, 
  DIGITAL_PRODUCT_TIERS, 
  INITIAL_FORUM_POSTS,
  migrateLegacyMineralTiers,
  migrateLegacyBrandingSettings
} from './src/data/initialData';
import { 
  UserProfile, 
  DepositRequest, 
  ClaimHistoryItem, 
  SystemSettings, 
  DigitalProductTier, 
  ForumPost, 
  AppNotification 
} from './src/types';

const PORT = 3000;
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const FIREBASE_CONFIG_FILE = path.join(process.cwd(), 'firebase-applet-config.json');

// Initialize Firebase Cloud Firestore for permanent multi-device durability
let firestoreDb: Firestore | null = null;
let firestoreConnected = false;
try {
  if (fs.existsSync(FIREBASE_CONFIG_FILE)) {
    const rawConfig = JSON.parse(fs.readFileSync(FIREBASE_CONFIG_FILE, 'utf-8'));
    const fApp = getApps().length === 0 ? initializeApp(rawConfig) : getApp();
    const databaseId =
      rawConfig.firestoreDatabaseId && rawConfig.firestoreDatabaseId !== '(default)'
        ? rawConfig.firestoreDatabaseId
        : undefined;
    try {
      firestoreDb = databaseId
        ? initializeFirestore(fApp, { experimentalForceLongPolling: true }, databaseId)
        : initializeFirestore(fApp, { experimentalForceLongPolling: true });
    } catch {
      firestoreDb = databaseId ? getFirestore(fApp, databaseId) : getFirestore(fApp);
    }
    console.log('[Firestore] Permanent cloud database initialized successfully.');
  }
} catch (e) {
  console.warn('[Firestore] Could not initialize Firestore directly in server:', e);
}

interface DatabaseSchema {
  users: UserProfile[];
  depositRequests: DepositRequest[];
  claimHistory: ClaimHistoryItem[];
  systemSettings: SystemSettings;
  tiers: DigitalProductTier[];
  forumPosts: ForumPost[];
  notifications: AppNotification[];
  version: number;
}

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial Database state
function getInitialDb(): DatabaseSchema {
  return {
    users: [INITIAL_ADMIN_USER],
    depositRequests: [],
    claimHistory: [],
    systemSettings: INITIAL_SYSTEM_SETTINGS,
    tiers: DIGITAL_PRODUCT_TIERS,
    forumPosts: INITIAL_FORUM_POSTS,
    notifications: [
      {
        id: `notif-sys-init-${Date.now()}`,
        userId: 'all',
        title: '🌐 Real-Time Cloud Network Active',
        message: 'Grand VIP is connected worldwide with permanent Cloud Firestore persistence.',
        type: 'system',
        read: false,
        createdAt: Date.now()
      }
    ],
    version: 1
  };
}

// Load or initialize DB
let db: DatabaseSchema;
try {
  if (fs.existsSync(DB_FILE)) {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    db = JSON.parse(raw);
    const adminIdx = db.users.findIndex(u => u.username.toLowerCase() === 'admin' || u.role === 'admin');
    if (adminIdx === -1) {
      db.users.unshift(INITIAL_ADMIN_USER);
    } else {
      db.users[adminIdx] = { ...INITIAL_ADMIN_USER, ...db.users[adminIdx] };
    }
  } else {
    db = getInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  }
} catch (err) {
  console.error('Error loading DB file, initializing fresh DB:', err);
  db = getInitialDb();
}

// Helper to persist DB to local disk cache
function saveDb() {
  db.version = (db.version || 0) + 1;
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving DB file:', err);
  }
}

// Durable Firestore Cloud Persistence Sync Functions
async function syncUserToCloud(user: UserProfile) {
  if (!firestoreDb) return;
  try {
    await setDoc(doc(firestoreDb, 'users', user.id), user);
  } catch (err) {
    console.error('[Firestore] Error saving user to cloud:', err);
  }
}

async function removeUserFromCloud(userId: string) {
  if (!firestoreDb) return;
  try {
    await deleteDoc(doc(firestoreDb, 'users', userId));
  } catch (err) {
    console.error('[Firestore] Error deleting user from cloud:', err);
  }
}

async function syncDepositToCloud(deposit: DepositRequest) {
  if (!firestoreDb) return;
  try {
    await setDoc(doc(firestoreDb, 'deposits', deposit.id), deposit);
  } catch (err) {
    console.error('[Firestore] Error saving deposit to cloud:', err);
  }
}

async function syncClaimToCloud(claim: ClaimHistoryItem) {
  if (!firestoreDb) return;
  try {
    await setDoc(doc(firestoreDb, 'claims', claim.id), claim);
  } catch (err) {
    console.error('[Firestore] Error saving claim to cloud:', err);
  }
}

async function syncSettingsToCloud() {
  if (!firestoreDb) return;
  try {
    await setDoc(doc(firestoreDb, 'system', 'master_state'), {
      systemSettings: db.systemSettings,
      tiers: db.tiers,
      version: db.version,
      updatedAt: Date.now()
    }, { merge: true });
  } catch (err) {
    console.error('[Firestore] Error saving settings to cloud:', err);
  }
}

async function syncNotificationToCloud(notif: AppNotification) {
  if (!firestoreDb) return;
  try {
    await setDoc(doc(firestoreDb, 'notifications', notif.id), notif);
  } catch (err) {
    console.error('[Firestore] Error saving notification to cloud:', err);
  }
}

// Load permanent records from Firestore on startup
async function loadPermanentDataFromFirestore() {
  if (!firestoreDb) return;
  try {
    console.log('[Firestore] Fetching permanent cloud records...');
    
    // 1. Master state & settings
    const masterDoc = await getDoc(doc(firestoreDb, 'system', 'master_state'));
    if (masterDoc.exists()) {
      const data = masterDoc.data();
      let masterNeedsSync = false;
      if (data.systemSettings) {
        const brandRes = migrateLegacyBrandingSettings(data.systemSettings);
        db.systemSettings = brandRes.settings;
        if (brandRes.changed) masterNeedsSync = true;
      }
      if (Array.isArray(data.tiers)) {
        const res = migrateLegacyMineralTiers(data.tiers);
        db.tiers = res.tiers;
        if (res.changed) masterNeedsSync = true;
      }
      if (masterNeedsSync) {
        await syncSettingsToCloud();
      }
      if (data.version) db.version = Math.max(db.version, data.version);
    }

    // 2. Users collection
    const usersSnap = await getDocs(collection(firestoreDb, 'users'));
    if (!usersSnap.empty) {
      const cloudUsers: UserProfile[] = [];
      usersSnap.forEach(snap => {
        const u = snap.data() as UserProfile;
        if (u && u.id) cloudUsers.push(u);
      });
      if (cloudUsers.length > 0) {
        // Ensure admin user exists
        const adminIdx = cloudUsers.findIndex(u => u.username.toLowerCase() === 'admin' || u.role === 'admin');
        if (adminIdx === -1) {
          cloudUsers.unshift(INITIAL_ADMIN_USER);
        } else {
          cloudUsers[adminIdx] = { ...INITIAL_ADMIN_USER, ...cloudUsers[adminIdx] };
        }
        for (const u of cloudUsers) {
          let userChanged = false;
          if (u.email && u.email.toLowerCase().endsWith('@hero.com')) {
            u.email = u.email.replace(/@hero\.com$/i, '@grandvip.com');
            userChanged = true;
          }
          if (u.referralCode === 'HEROADMIN') {
            u.referralCode = 'GVIPADMIN';
            userChanged = true;
          }
          if (userChanged) {
            await syncUserToCloud(u);
          }
        }
        db.users = cloudUsers;
        console.log(`[Firestore] Successfully loaded ${cloudUsers.length} permanent user accounts.`);
      }
    } else {
      // First boot: store initial admin in Firestore
      await syncUserToCloud(INITIAL_ADMIN_USER);
      await syncSettingsToCloud();
    }

    // 3. Deposits collection
    const depositsSnap = await getDocs(collection(firestoreDb, 'deposits'));
    if (!depositsSnap.empty) {
      const cloudDeposits: DepositRequest[] = [];
      depositsSnap.forEach(snap => {
        const d = snap.data() as DepositRequest;
        if (d && d.id) cloudDeposits.push(d);
      });
      cloudDeposits.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      db.depositRequests = cloudDeposits;
      console.log(`[Firestore] Successfully loaded ${cloudDeposits.length} permanent deposit records.`);
    }

    // 4. Claims collection
    const claimsSnap = await getDocs(collection(firestoreDb, 'claims'));
    if (!claimsSnap.empty) {
      const cloudClaims: ClaimHistoryItem[] = [];
      claimsSnap.forEach(snap => {
        const c = snap.data() as ClaimHistoryItem;
        if (c && c.id) cloudClaims.push(c);
      });
      cloudClaims.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      db.claimHistory = cloudClaims;
      console.log(`[Firestore] Successfully loaded ${cloudClaims.length} permanent claim records.`);
    }

    // 5. Notifications
    const notifsSnap = await getDocs(collection(firestoreDb, 'notifications'));
    if (!notifsSnap.empty) {
      const cloudNotifs: AppNotification[] = [];
      notifsSnap.forEach(snap => {
        const n = snap.data() as AppNotification;
        if (n && n.id) cloudNotifs.push(n);
      });
      cloudNotifs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      db.notifications = cloudNotifs;
    }

    // Synchronize to disk cache
    saveDb();
    firestoreConnected = true;
    console.log('[Firestore] Permanent cloud database synchronization completed.');
  } catch (err) {
    firestoreConnected = false;
    console.error('[Firestore] Error loading permanent data from Firestore:', err);
  }
}

// Factory Wipe cloud collections
async function wipeCloudFirestore() {
  if (!firestoreDb) return;
  try {
    const usersSnap = await getDocs(collection(firestoreDb, 'users'));
    for (const d of usersSnap.docs) {
      if (d.id !== INITIAL_ADMIN_USER.id) {
        await deleteDoc(d.ref);
      }
    }
    const depSnap = await getDocs(collection(firestoreDb, 'deposits'));
    for (const d of depSnap.docs) {
      await deleteDoc(d.ref);
    }
    const claimSnap = await getDocs(collection(firestoreDb, 'claims'));
    for (const d of claimSnap.docs) {
      await deleteDoc(d.ref);
    }
    await syncUserToCloud(INITIAL_ADMIN_USER);
    await syncSettingsToCloud();
    console.log('[Firestore] Cloud database reset complete. Preserved pristine admin.');
  } catch (err) {
    console.error('[Firestore] Error wiping cloud database:', err);
  }
}

async function startServer() {
  // Load permanent records from Firestore cloud database before serving requests
  await loadPermanentDataFromFirestore();

  const app = express();

  // Parse JSON bodies
  app.use(express.json());

  // CORS headers if needed
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Health endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', firestore: firestoreConnected, time: Date.now(), version: db.version });
  });

  // 1. GET Full State (Worldwide Real-Time Data Tracker)
  app.get('/api/state', (req, res) => {
    const clientVersion = parseInt(req.query.version as string, 10);
    // If client provided version and nothing changed, send not modified flag
    if (clientVersion && clientVersion === db.version) {
      res.json({ modified: false, version: db.version });
      return;
    }
    res.json({
      modified: true,
      version: db.version,
      users: db.users,
      depositRequests: db.depositRequests,
      claimHistory: db.claimHistory,
      systemSettings: db.systemSettings,
      tiers: db.tiers,
      forumPosts: db.forumPosts,
      notifications: db.notifications
    });
  });

  // 2. Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const { username, phone, email, password, refCode } = req.body;
    const cleanUser = (username || '').trim();
    const cleanPhone = (phone || '').trim();
    const cleanPass = (password || '').trim();

    if (!cleanUser || !cleanPhone || !cleanPass) {
      res.status(400).json({ success: false, message: 'Username, phone, and password are required.' });
      return;
    }

    if (cleanUser.toLowerCase() === 'admin') {
      res.status(400).json({ success: false, message: 'Username "admin" is reserved.' });
      return;
    }

    if (db.users.some(u => u.username.toLowerCase() === cleanUser.toLowerCase())) {
      res.status(400).json({ success: false, message: 'Username already exists worldwide.' });
      return;
    }

    if (db.users.some(u => u.phone === cleanPhone)) {
      res.status(400).json({ success: false, message: 'Phone number is already registered.' });
      return;
    }

    let referredByUser: UserProfile | undefined;
    if (refCode) {
      referredByUser = db.users.find(u => u.referralCode.toUpperCase() === refCode.trim().toUpperCase());
    }

    const newUser: UserProfile = {
      id: `user_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      username: cleanUser,
      email: (email || '').trim() || `${cleanUser.toLowerCase()}@grandvip.com`,
      phone: cleanPhone,
      password: cleanPass,
      avatarSeed: cleanUser,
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

    if (referredByUser) {
      referredByUser.referrals.unshift({
        id: `ref_${Date.now()}`,
        username: newUser.username,
        joinedAt: Date.now(),
        activeTier: null,
        depositedAmount: 0,
        rewardEarned: 0
      });
    }

    db.users.unshift(newUser);

    const regNotif: AppNotification = {
      id: `notif-reg-${Date.now()}`,
      userId: 'admin',
      title: '👤 New Worldwide User Registered',
      message: `${newUser.username} (${newUser.phone}) joined Grand VIP.`,
      type: 'system',
      read: false,
      createdAt: Date.now()
    };
    db.notifications.unshift(regNotif);

    saveDb();
    syncUserToCloud(newUser);
    if (referredByUser) syncUserToCloud(referredByUser);
    syncNotificationToCloud(regNotif);

    res.json({ success: true, message: 'Account registered and synchronized worldwide!', user: newUser });
  });

  // 3. Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { identifier, password } = req.body;
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    if (cleanId === 'admin') {
      const adminUser = db.users.find(u => u.username.toLowerCase() === 'admin');
      const expectedPass = adminUser?.password || 'spicker';
      if (cleanPass !== expectedPass) {
        res.status(401).json({ success: false, message: 'Invalid admin password.' });
        return;
      }
      res.json({ success: true, message: 'Welcome Admin!', user: adminUser || INITIAL_ADMIN_USER });
      return;
    }

    const found = db.users.find(u => 
      u.username.toLowerCase() === cleanId || 
      u.phone === identifier.trim() || 
      u.email.toLowerCase() === cleanId
    );

    if (!found) {
      res.status(404).json({ success: false, message: 'Account not found in worldwide database.' });
      return;
    }

    if (found.password && cleanPass !== found.password) {
      res.status(401).json({ success: false, message: 'Incorrect password.' });
      return;
    }

    if (found.isLocked) {
      res.status(403).json({ success: false, message: 'Account is restricted. Contact admin.' });
      return;
    }

    res.json({ success: true, message: 'Logged in successfully!', user: found });
  });

  // 4. Submit Payment Verification Request (Worldwide Real-Time Send to Admin)
  app.post('/api/deposits', (req, res) => {
    const { userId, tierId, paymentMethodId, senderAccount, txRef } = req.body;

    const user = db.users.find(u => u.id === userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const tier = db.tiers.find(t => t.id === tierId) || DIGITAL_PRODUCT_TIERS.find(t => t.id === tierId);
    if (!tier) {
      res.status(400).json({ success: false, message: 'Invalid product.' });
      return;
    }

    const paymentMethod = db.systemSettings.paymentAccounts.find(a => a.id === paymentMethodId) || {
      name: paymentMethodId === 'bank' ? 'Commercial Bank of Ethiopia (CBE)' : 'Telebirr',
      bankOrProvider: paymentMethodId
    };

    const newDeposit: DepositRequest = {
      id: `dep_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
      userId: user.id,
      username: user.username,
      userPhone: user.phone,
      tierId: tier.id,
      tierName: tier.name,
      amount: tier.priceBirr,
      paymentMethod: paymentMethodId,
      paymentMethodTitle: paymentMethod.name,
      senderAccountOrPhone: senderAccount || user.phone,
      transactionRef: txRef || `VERIFY-${Date.now().toString().slice(-6)}`,
      status: 'pending',
      createdAt: Date.now()
    };

    db.depositRequests.unshift(newDeposit);

    // Add push notifications to Admin and User
    const notifAdmin: AppNotification = {
      id: `notif-dep-admin-${Date.now()}`,
      userId: 'admin',
      title: '📥 New Pending Deposit Received',
      message: `${user.username} sent verification for ${tier.name} (${tier.priceBirr} Birr) via ${paymentMethod.name}. Ready for approval!`,
      type: 'deposit',
      read: false,
      createdAt: Date.now()
    };
    db.notifications.unshift(notifAdmin);

    const notifUser: AppNotification = {
      id: `notif-dep-user-${Date.now()}`,
      userId: user.id,
      title: '⏳ Verification Sent to Admin',
      message: `Your deposit request for ${tier.name} has been sent to Admin for approval in real time.`,
      type: 'deposit',
      read: false,
      createdAt: Date.now()
    };
    db.notifications.unshift(notifUser);

    saveDb();
    syncDepositToCloud(newDeposit);
    syncNotificationToCloud(notifAdmin);
    syncNotificationToCloud(notifUser);

    res.json({ success: true, message: 'Deposit request sent to admin in real time!', deposit: newDeposit });
  });

  // 5. Admin Approves Deposit -> Activates User Tier and Prepares Daily Claims
  app.post('/api/deposits/approve', (req, res) => {
    const { depositId, adminNote } = req.body;
    const deposit = db.depositRequests.find(d => d.id === depositId);
    if (!deposit) {
      res.status(404).json({ success: false, message: 'Deposit request not found.' });
      return;
    }

    deposit.status = 'approved';
    deposit.approvedAt = Date.now();
    deposit.adminNote = adminNote || 'Approved by Admin';

    // Update target user's totalDeposited, activeTierId, and prepare for daily claims
    const user = db.users.find(u => u.id === deposit.userId);
    let notifApp: AppNotification | null = null;
    if (user) {
      user.totalDeposited = (user.totalDeposited || 0) + deposit.amount;
      user.activeTierId = deposit.tierId;
      // Immediately ready for daily claims!
      user.lastClaimTimestamp = null;

      notifApp = {
        id: `notif-app-${Date.now()}`,
        userId: user.id,
        title: '✅ Deposit Approved & Product Activated!',
        message: `Congratulations ${user.username}! Your ${deposit.tierName} (${deposit.amount} Birr) is approved. Daily claims are now ready!`,
        type: 'deposit',
        read: false,
        createdAt: Date.now()
      };
      db.notifications.unshift(notifApp);
    }

    saveDb();
    syncDepositToCloud(deposit);
    if (user) syncUserToCloud(user);
    if (notifApp) syncNotificationToCloud(notifApp);

    res.json({ success: true, message: 'Deposit approved and user database prepared for daily claims!', deposit });
  });

  // 6. Admin Rejects Deposit
  app.post('/api/deposits/reject', (req, res) => {
    const { depositId, reason } = req.body;
    const deposit = db.depositRequests.find(d => d.id === depositId);
    if (!deposit) {
      res.status(404).json({ success: false, message: 'Deposit request not found.' });
      return;
    }

    deposit.status = 'rejected';
    deposit.adminNote = reason || 'Payment could not be verified';

    const notifRej: AppNotification = {
      id: `notif-rej-${Date.now()}`,
      userId: deposit.userId,
      title: '❌ Deposit Request Rejected',
      message: `Your deposit of ${deposit.amount} Birr was rejected: ${deposit.adminNote}`,
      type: 'deposit',
      read: false,
      createdAt: Date.now()
    };
    db.notifications.unshift(notifRej);

    saveDb();
    syncDepositToCloud(deposit);
    syncNotificationToCloud(notifRej);

    res.json({ success: true, message: 'Deposit rejected.', deposit });
  });

  // 7. Execute Daily Reward Claim
  app.post('/api/claims', (req, res) => {
    const { userId } = req.body;
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (!user.totalDeposited || user.totalDeposited <= 0) {
      res.status(400).json({ success: false, message: 'Must purchase a product first to activate daily claims.' });
      return;
    }

    // Cooldown check (24 hours)
    const now = Date.now();
    const COOLDOWN_MS = 24 * 60 * 60 * 1000;
    if (user.lastClaimTimestamp && (now - user.lastClaimTimestamp < COOLDOWN_MS)) {
      res.status(400).json({ success: false, message: 'Claim cooldown is active. Next claim unlocks in 24 hours.' });
      return;
    }

    const tier = db.tiers.find(t => t.id === user.activeTierId) || db.tiers[0];
    const baseDaily = (user.totalDeposited || tier.priceBirr) / (db.systemSettings.paybackDays || 40);
    const day = (user.claimDayCount || 0) + 1;
    const refBonus = Math.floor((user.referrals?.length || 0) / 3) * (db.systemSettings.referralBonusPerThree || 5);
    const totalClaimToday = Number((baseDaily + refBonus).toFixed(2));

    user.balance = Number(((user.balance || 0) + totalClaimToday).toFixed(2));
    user.totalClaimed = Number(((user.totalClaimed || 0) + totalClaimToday).toFixed(2));
    user.claimDayCount = day;
    user.lastClaimTimestamp = now;

    const newClaim: ClaimHistoryItem = {
      id: `claim_${now}_${Math.random().toString(36).substring(2, 6)}`,
      userId: user.id,
      amount: totalClaimToday,
      baseAmount: Number(baseDaily.toFixed(2)),
      rampFactor: 1.0,
      referralBonus: refBonus,
      dayNumber: day,
      timestamp: now,
      status: 'not_paid'
    };

    db.claimHistory.unshift(newClaim);

    const notifClm: AppNotification = {
      id: `notif-clm-${now}`,
      userId: user.id,
      title: '💰 Daily Claim Success!',
      message: `You claimed ${totalClaimToday} Birr for Day ${day}! Next claim unlocks in 24 hours.`,
      type: 'claim',
      read: false,
      createdAt: now
    };
    db.notifications.unshift(notifClm);

    saveDb();
    syncUserToCloud(user);
    syncClaimToCloud(newClaim);
    syncNotificationToCloud(notifClm);

    res.json({ success: true, message: `Claimed ${totalClaimToday} Birr!`, claim: newClaim, user });
  });

  // 8. Admin Updates User (Cooldown reset, tier modify, lock/unlock, adjust balance)
  app.post('/api/users/update', (req, res) => {
    const { userId, updates } = req.body;
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    Object.assign(user, updates);
    saveDb();
    syncUserToCloud(user);

    res.json({ success: true, message: 'User updated in worldwide database.', user });
  });

  // 9. Admin Deletes User
  app.post('/api/users/delete', (req, res) => {
    const { userId } = req.body;
    const idx = db.users.findIndex(u => u.id === userId);
    if (idx === -1) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    if (db.users[idx].role === 'admin') {
      res.status(400).json({ success: false, message: 'Cannot delete master admin.' });
      return;
    }

    db.users.splice(idx, 1);
    saveDb();
    removeUserFromCloud(userId);

    res.json({ success: true, message: 'User deleted from worldwide database.' });
  });

  // 10. Update System Settings (Payment accounts, telegram links)
  app.post('/api/settings', (req, res) => {
    const { settings } = req.body;
    if (settings) {
      db.systemSettings = { ...db.systemSettings, ...settings };
      saveDb();
      syncSettingsToCloud();
    }
    res.json({ success: true, message: 'Settings saved worldwide.', systemSettings: db.systemSettings });
  });

  // 11. Update VIP Tiers
  app.post('/api/tiers', (req, res) => {
    const { tiers } = req.body;
    if (Array.isArray(tiers)) {
      db.tiers = tiers;
      saveDb();
      syncSettingsToCloud();
    }
    res.json({ success: true, message: 'Tiers updated.', tiers: db.tiers });
  });

  // 12. Factory Wipe (Resets everything except Admin)
  app.post('/api/reset', (req, res) => {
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

    db.users = [freshAdmin];
    db.depositRequests = [];
    db.claimHistory = [];
    db.forumPosts = INITIAL_FORUM_POSTS;
    db.tiers = DIGITAL_PRODUCT_TIERS;
    db.notifications = [
      {
        id: `notif-reset-${Date.now()}`,
        userId: 'all',
        title: '✨ Database Reset Complete',
        message: 'All test users and records wiped. System is live and pristine worldwide.',
        type: 'system',
        read: false,
        createdAt: Date.now()
      }
    ];

    saveDb();
    wipeCloudFirestore();

    res.json({ success: true, message: 'Database wiped and pristine for real work worldwide!' });
  });

  // 13. Vite Middleware (Dev) or Static Assets (Prod)
  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa'
    });

    // HMR is disabled in this environment; serve a WebSocket-free Vite client shim
    // so CSS injection and module hot-context imports work without failed WS connections.
    app.get('/@vite/client', (_req, res) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
const cspNonce = "document" in globalThis ? document.querySelector("meta[property=csp-nonce]")?.nonce : undefined;
let lastInsertedStyle;
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    if (cspNonce) style.setAttribute("nonce", cspNonce);
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement("afterend", style);
    }
    lastInsertedStyle = style;
  } else {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {}
  };
}
export function injectQuery(url, queryToInject) {
  if (url[0] !== "." && url[0] !== "/") return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return \`\${pathname}?\${queryToInject}\${search ? "&" + search.slice(1) : ""}\${hash || ""}\`;
}
export class ErrorOverlay {}
`);
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Grand VIP Worldwide Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
});
