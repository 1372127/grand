import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { DigitalProductTier } from '../../types';
import {
  Clock,
  CheckCircle2,
  Trash2,
  Send,
  Save,
  Lock,
  Unlock,
  Building2,
  Smartphone,
  Search,
  RotateCcw,
  Radio,
  Link as LinkIcon,
  Check,
  X,
  CreditCard,
  Layers,
  Coins,
  AlertCircle,
  ArrowRight,
  Users
} from 'lucide-react';
import { formatCurrency } from '../../utils/claimCalculator';

interface AdminDashboardProps {
  onNavigateToPayments?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateToPayments }) => {
  const {
    depositRequests,
    approveDeposit,
    rejectDeposit,
    systemSettings,
    updateSystemSettings,
    updatePaymentAccount,
    users,
    tiers,
    updateTier,
    resetTiersToDefault,
    toggleUserLock,
    updateUserTier,
    resetUserClaimCooldown,
    deleteUser,
    sendNotification,
    wipeAllDataExceptAdmin
  } = useApp();

  const [activeTab, setActiveTab] = useState<'deposits' | 'accounts' | 'links' | 'tiers' | 'users' | 'broadcast'>('deposits');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [depositSearch, setDepositSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  const [showWipeModal, setShowWipeModal] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const bankConfig = systemSettings.paymentAccounts.find(a => a.id === 'bank') || {
    id: 'bank',
    name: 'Commercial Bank of Ethiopia (CBE)',
    accountNumber: '1000345678901',
    accountHolder: 'GRAND VIP',
    bankOrProvider: 'CBE',
    instructions: 'Transfer exact Birr amount via CBE Mobile or Counter. Send screenshot to Telegram.',
    badge: 'Official Bank',
    isActive: true
  };

  const telebirrConfig = systemSettings.paymentAccounts.find(a => a.id === 'telebirr') || {
    id: 'telebirr',
    name: 'Telebirr',
    accountNumber: '0911223344',
    accountHolder: 'GRAND VIP',
    bankOrProvider: 'Ethio Telecom Telebirr',
    instructions: 'Send money via Telebirr app. Send screenshot to Telegram.',
    badge: 'Instant Transfer',
    isActive: true
  };

  const [bankName, setBankName] = useState(bankConfig.name);
  const [bankNumber, setBankNumber] = useState(bankConfig.accountNumber);
  const [bankHolder, setBankHolder] = useState(bankConfig.accountHolder);

  const [telebirrNumber, setTelebirrNumber] = useState(telebirrConfig.accountNumber);
  const [telebirrHolder, setTelebirrHolder] = useState(telebirrConfig.accountHolder);

  const [telegramChannel, setTelegramChannel] = useState(systemSettings.telegramChannelUrl || 'https://t.me/+EUhqvH3oQRowYjBk');
  const [telegramHandle, setTelegramHandle] = useState(systemSettings.telegramHandle || '@GrandVipSupport');
  const [supportPhone, setSupportPhone] = useState(systemSettings.supportPhone || '+251 91 122 3344');

  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const [editingTierId, setEditingTierId] = useState<string | null>(null);
  const [tempTierPrice, setTempTierPrice] = useState<number>(0);
  const [tempTierName, setTempTierName] = useState<string>('');

  const [rejectingDepositId, setRejectingDepositId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('Receipt or Transaction ID could not be verified.');

  const pendingRequests = useMemo(() => depositRequests.filter(r => r.status === 'pending'), [depositRequests]);
  const activeVipUsers = useMemo(() => users.filter(u => u.activeTierId !== null).length, [users]);
  const nonAdminUsers = useMemo(() => users.filter(u => u.role !== 'admin' && u.username.toLowerCase() !== 'admin'), [users]);

  const totalClaimedAllUsers = useMemo(() => {
    return nonAdminUsers.reduce((sum, u) => sum + (u.totalClaimed || 0), 0);
  }, [nonAdminUsers]);

  const filteredDeposits = useMemo(() => {
    return depositRequests.filter(r => {
      if (filterStatus !== 'all' && r.status !== filterStatus) return false;
      if (depositSearch) {
        const text = `${r.username} ${r.userPhone} ${r.transactionRef} ${r.tierName} ${r.amount}`.toLowerCase();
        return text.includes(depositSearch.toLowerCase());
      }
      return true;
    });
  }, [depositRequests, filterStatus, depositSearch]);

  const filteredUsers = useMemo(() => {
    if (!userSearch) return users;
    return users.filter(u => {
      const text = `${u.username} ${u.phone} ${u.activeTierId || ''} ${u.referralCode}`.toLowerCase();
      return text.includes(userSearch.toLowerCase());
    });
  }, [users, userSearch]);

  const handleSavePaymentAccounts = (e: React.FormEvent) => {
    e.preventDefault();
    updatePaymentAccount({
      ...bankConfig,
      id: 'bank',
      name: bankName.trim(),
      accountNumber: bankNumber.trim(),
      accountHolder: bankHolder.trim(),
      isActive: true
    });

    updatePaymentAccount({
      ...telebirrConfig,
      id: 'telebirr',
      name: 'Telebirr',
      accountNumber: telebirrNumber.trim(),
      accountHolder: telebirrHolder.trim(),
      isActive: true
    });

    showToast('Payment account numbers updated on Checkout.');
  };

  const handleSaveLinks = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemSettings({
      telegramChannelUrl: telegramChannel.trim(),
      telegramSupportUrl: telegramChannel.trim(),
      telegramHandle: telegramHandle.trim(),
      supportPhone: supportPhone.trim()
    });
    showToast('Telegram links and support details saved.');
  };

  const handleStartEditTier = (tier: DigitalProductTier) => {
    setEditingTierId(tier.id);
    setTempTierPrice(tier.priceBirr);
    setTempTierName(tier.name);
  };

  const handleSaveTier = (tier: DigitalProductTier) => {
    updateTier({
      ...tier,
      name: tempTierName.trim() || tier.name,
      priceBirr: Number(tempTierPrice) || tier.priceBirr
    });
    setEditingTierId(null);
    showToast(`Updated ${tier.name} pricing to ${tempTierPrice} Birr.`);
  };

  const handleApproveDeposit = (depositId: string) => {
    approveDeposit(depositId);
    showToast('Deposit approved and product activated.');
  };

  const handleConfirmReject = () => {
    if (!rejectingDepositId) return;
    rejectDeposit(rejectingDepositId, rejectReason);
    setRejectingDepositId(null);
    showToast('Deposit submission rejected.');
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMsg.trim()) return;
    sendNotification(broadcastTitle.trim(), broadcastMsg.trim(), 'all', 'system');
    setBroadcastTitle('');
    setBroadcastMsg('');
    showToast('Broadcast notification dispatched to all users.');
  };

  return (
    <div className="space-y-6 pb-12">
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-lg bg-emerald-500 text-[#090C11] font-semibold text-xs shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Command Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Master Administrator</span>
            <span aria-hidden="true">·</span>
            <span>Worldwide Real-Time Sync</span>
            <span aria-hidden="true">·</span>
            <span title="Data stored permanently in Google Cloud Firestore unless explicitly deleted by Admin">
              Cloud Firestore Persistent
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white font-display tracking-tight">
            Admin Control Center
          </h1>
        </div>

        {onNavigateToPayments && (
          <button
            id="go-to-payments-btn"
            onClick={onNavigateToPayments}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] text-xs font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap self-start md:self-auto"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Claim Payouts Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 3-Column Real-Time KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 rounded-xl bg-[#111620] border border-white/[0.08] divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
        <div className="p-4 sm:p-5">
          <span className="text-xs text-slate-400 block">Total Claimed by Members</span>
          <span className="text-lg font-bold text-amber-400 font-mono tabular-nums mt-1 block">
            {formatCurrency(totalClaimedAllUsers)}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="text-xs text-slate-400 block">Pending Deposit Approvals</span>
          <span
            className={`text-lg font-bold font-mono tabular-nums mt-1 block ${
              pendingRequests.length > 0 ? 'text-amber-400' : 'text-white'
            }`}
          >
            {pendingRequests.length}
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <span className="text-xs text-slate-400 block">Registered Accounts</span>
          <span className="text-lg font-bold text-white font-mono tabular-nums mt-1 block">
            {users.length} <span className="text-xs font-normal text-slate-400">({activeVipUsers} active)</span>
          </span>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#111620] border border-white/[0.08] rounded-xl overflow-x-auto">
        <button
          id="admin-tab-deposits"
          onClick={() => setActiveTab('deposits')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'deposits' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Payment Approvals</span>
          {pendingRequests.length > 0 && (
            <span className="font-mono tabular-nums opacity-85">({pendingRequests.length})</span>
          )}
        </button>

        <button
          id="admin-tab-accounts"
          onClick={() => setActiveTab('accounts')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'accounts' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Bank &amp; Telebirr</span>
        </button>

        <button
          id="admin-tab-links"
          onClick={() => setActiveTab('links')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'links' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          <span>Telegram Links</span>
        </button>

        <button
          id="admin-tab-tiers"
          onClick={() => setActiveTab('tiers')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'tiers' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Products</span>
        </button>

        <button
          id="admin-tab-users"
          onClick={() => setActiveTab('users')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'users' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>User Management</span>
        </button>

        <button
          id="admin-tab-broadcast"
          onClick={() => setActiveTab('broadcast')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
            activeTab === 'broadcast' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Broadcast</span>
        </button>
      </div>

      {/* 1. PAYMENT APPROVALS */}
      {activeTab === 'deposits' && (
        <div className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
          <div className="p-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white font-display">Payment Verifications</h2>
              <p className="text-xs text-slate-400 mt-0.5">Verify transfer requests and activate user products.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center p-1 bg-[#090C11] border border-white/[0.08] rounded-lg text-xs">
                <button
                  onClick={() => setFilterStatus('pending')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                    filterStatus === 'pending' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Pending ({pendingRequests.length})
                </button>
                <button
                  onClick={() => setFilterStatus('approved')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                    filterStatus === 'approved' ? 'bg-emerald-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Approved
                </button>
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                    filterStatus === 'all' ? 'bg-[#1B2230] text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All ({depositRequests.length})
                </button>
              </div>

              <div className="relative w-full sm:w-52">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search user, ref, tier..."
                  value={depositSearch}
                  onChange={e => setDepositSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-[#090C11] border border-white/[0.1] rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {filteredDeposits.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              No deposit submissions found under this filter.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {filteredDeposits.map((req) => (
                <div
                  key={req.id}
                  className="p-4 sm:px-5 hover:bg-[#161C28] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-white">{req.username}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-semibold text-amber-400">{req.tierName}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="font-mono tabular-nums font-semibold text-white">{formatCurrency(req.amount)}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span
                        className={`font-medium capitalize ${
                          req.status === 'pending'
                            ? 'text-amber-400'
                            : req.status === 'approved'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                        }`}
                      >
                        {req.status === 'pending' ? 'Pending Approval' : req.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 font-mono">
                      <span>Method: {req.paymentMethodName || req.paymentMethodTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>User ID: {req.userId.slice(0, 8)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Submitted: {new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        id={`approve-deposit-${req.id}`}
                        onClick={() => handleApproveDeposit(req.id)}
                        className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#090C11] font-bold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>

                      <button
                        id={`reject-deposit-${req.id}`}
                        onClick={() => setRejectingDepositId(req.id)}
                        className="px-3 py-2 rounded-lg bg-[#090C11] hover:bg-rose-500/15 text-rose-300 border border-rose-500/30 font-semibold text-xs flex items-center gap-1 transition-colors whitespace-nowrap"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. BANK & TELEBIRR SETUP */}
      {activeTab === 'accounts' && (
        <form onSubmit={handleSavePaymentAccounts} className="p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-bold text-white font-display">Checkout Payment Accounts</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure the Bank and Telebirr destination numbers displayed on the member checkout screen.
              </p>
            </div>
            <button
              id="save-payment-accounts-top-btn"
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 rounded-xl bg-[#090C11] border border-white/[0.08] space-y-4">
              <div className="flex items-center gap-2 text-white font-semibold text-xs pb-2 border-b border-white/[0.08]">
                <Building2 className="w-4 h-4 text-amber-400" />
                <span>Bank Account Configuration</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Bank Name / Provider</label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={e => setBankName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#111620] border border-white/[0.1] text-white text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Bank Account Number</label>
                <input
                  type="text"
                  required
                  value={bankNumber}
                  onChange={e => setBankNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#111620] border border-white/[0.1] text-amber-400 font-mono font-bold text-sm focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Account Holder Name</label>
                <input
                  type="text"
                  required
                  value={bankHolder}
                  onChange={e => setBankHolder(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#111620] border border-white/[0.1] text-white text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#090C11] border border-white/[0.08] space-y-4">
              <div className="flex items-center gap-2 text-white font-semibold text-xs pb-2 border-b border-white/[0.08]">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>Telebirr Configuration</span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Telebirr Number</label>
                <input
                  type="text"
                  required
                  value={telebirrNumber}
                  onChange={e => setTelebirrNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#111620] border border-white/[0.1] text-emerald-400 font-mono font-bold text-sm focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300 block">Telebirr Holder Name</label>
                <input
                  type="text"
                  required
                  value={telebirrHolder}
                  onChange={e => setTelebirrHolder(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#111620] border border-white/[0.1] text-white text-xs focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <p className="text-xs text-slate-400 pt-2">
                Updates propagate immediately to all active checkout modals and the user payments portal.
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              id="save-payment-accounts-bottom-btn"
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs transition-colors"
            >
              Apply Payment Settings
            </button>
          </div>
        </form>
      )}

      {/* 3. TELEGRAM & LINKS */}
      {activeTab === 'links' && (
        <form onSubmit={handleSaveLinks} className="p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-bold text-white font-display">Telegram Routing &amp; Support</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Configure the destination channel opened when users submit payment proofs.
              </p>
            </div>
            <button
              id="save-links-top-btn"
              type="submit"
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Links</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-medium text-slate-300 flex items-center gap-2">
                <Send className="w-3.5 h-3.5 text-amber-400" />
                <span>Official Telegram Channel URL</span>
              </label>
              <input
                type="url"
                required
                value={telegramChannel}
                onChange={e => setTelegramChannel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C11] border border-white/[0.1] text-slate-200 font-mono text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="font-medium text-slate-300 block">Support Admin Handle</label>
                <input
                  type="text"
                  value={telegramHandle}
                  onChange={e => setTelegramHandle(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#090C11] border border-white/[0.1] text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-slate-300 block">Support Phone</label>
                <input
                  type="text"
                  value={supportPhone}
                  onChange={e => setSupportPhone(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#090C11] border border-white/[0.1] text-white font-mono text-xs focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              id="save-links-bottom-btn"
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs transition-colors"
            >
              Save Link Destinations
            </button>
          </div>
        </form>
      )}

      {/* 4. PRODUCT PRICING */}
      {activeTab === 'tiers' && (
        <div className="p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
            <div>
              <h2 className="text-base font-bold text-white font-display">Products ({tiers.length} Items)</h2>
              <p className="text-xs text-slate-400 mt-0.5">Adjust product names, prices, and daily yields.</p>
            </div>
            <button
              id="reset-tiers-defaults-btn"
              onClick={() => {
                resetTiersToDefault();
                showToast('Reset all products to default prices.');
              }}
              className="px-3.5 py-2 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {tiers.map(tier => {
              const isEditing = editingTierId === tier.id;
              const dailyEst = (tier.priceBirr / 40).toFixed(2);

              return (
                <div
                  key={tier.id}
                  className="p-4 rounded-xl bg-[#090C11] border border-white/[0.08] flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-white text-sm">{tier.name}</span>
                      <span className="text-xs font-mono text-slate-500">#{tier.level}</span>
                    </div>

                    {isEditing ? (
                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">Product Name</label>
                          <input
                            type="text"
                            value={tempTierName}
                            onChange={e => setTempTierName(e.target.value)}
                            className="w-full px-3 py-1.5 rounded-lg bg-[#111620] border border-white/[0.12] text-white text-xs focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-400 block mb-1">Price in Birr</label>
                          <input
                            type="number"
                            value={tempTierPrice}
                            onChange={e => setTempTierPrice(Number(e.target.value))}
                            className="w-full px-3 py-1.5 rounded-lg bg-[#111620] border border-white/[0.12] text-amber-400 font-mono font-bold text-xs focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={() => handleSaveTier(tier)}
                            className="flex-1 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingTierId(null)}
                            className="px-3 py-1.5 rounded-md bg-[#111620] border border-white/[0.1] text-slate-300 text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-white/[0.06] flex items-baseline justify-between">
                        <div>
                          <span className="text-[11px] text-slate-400 block">Deposit Price</span>
                          <span className="text-base font-bold text-white font-mono tabular-nums">
                            {formatCurrency(tier.priceBirr)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-slate-400 block">Daily Claim</span>
                          <span className="text-xs font-semibold text-emerald-400 font-mono tabular-nums">
                            {dailyEst} Birr/d
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <button
                      id={`edit-tier-btn-${tier.id}`}
                      onClick={() => handleStartEditTier(tier)}
                      className="w-full py-2 rounded-lg bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 font-medium text-xs transition-colors"
                    >
                      Edit Price Amount
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. USER MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
            <div className="p-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-white font-display">
                  User Management ({users.length})
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Assign products, reset 24-hour claim cooldowns, and manage member access.
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search username, phone..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-[#090C11] border border-white/[0.1] rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#0C1018] text-slate-400 font-medium">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4 text-right">Deposited / Claimed</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Claim Timer</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredUsers.map(u => {
                    const isLocked = u.isLocked;
                    const isReadyForClaim = u.totalDeposited > 0 && (!u.lastClaimTimestamp || (Date.now() - u.lastClaimTimestamp >= 24 * 60 * 60 * 1000));

                    return (
                      <tr key={u.id} className="hover:bg-[#161C28] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">
                            {u.username}
                            {(u.role === 'admin' || u.username.toLowerCase() === 'admin') && (
                              <span className="ml-1.5 text-[11px] font-mono text-rose-400">· Admin</span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {u.id.slice(0, 8)} · Ref {u.referralCode}
                          </div>
                        </td>

                        <td className="py-3 px-4 font-mono tabular-nums text-slate-300">{u.phone}</td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          <div className="text-white font-semibold">{formatCurrency(u.totalDeposited || 0)}</div>
                          <div className="text-[11px] text-emerald-400">
                            {formatCurrency(u.totalClaimed || 0)} · Day {u.claimDayCount || 0}/70
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <select
                            value={u.activeTierId || ''}
                            onChange={(e) => {
                              const val = e.target.value || null;
                              const selectedTier = tiers.find(t => t.id === val);
                              updateUserTier(u.id, val);
                              showToast(`Updated ${u.username}'s product to ${selectedTier ? selectedTier.name : 'None'}.`);
                            }}
                            className="bg-[#090C11] border border-white/[0.1] text-amber-400 font-semibold text-xs rounded-md px-2.5 py-1.5 focus:outline-none focus:border-amber-500"
                          >
                            <option value="">No Active Product</option>
                            {tiers.map(t => (
                              <option key={t.id} value={t.id}>
                                {t.name} ({formatCurrency(t.priceBirr)})
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                resetUserClaimCooldown(u.id);
                                showToast(`Reset claim cooldown for ${u.username}.`);
                              }}
                              className="px-2.5 py-1.5 rounded-md bg-[#090C11] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                              title="Clear 24hr timer to allow immediate reward claim"
                            >
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              <span>Reset Timer</span>
                            </button>
                            {isReadyForClaim && (
                              <span className="text-[11px] font-medium text-emerald-400">Ready</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => toggleUserLock(u.id)}
                              className={`p-1.5 rounded-md border text-xs transition-colors ${
                                isLocked
                                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                                  : 'bg-[#090C11] border-white/[0.1] text-slate-400 hover:text-white'
                              }`}
                              title={isLocked ? 'Unlock Account' : 'Lock Account'}
                            >
                              {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                            </button>

                            {u.role !== 'admin' && u.username.toLowerCase() !== 'admin' && (
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to remove user ${u.username}?`)) {
                                    deleteUser(u.id);
                                    showToast(`User ${u.username} deleted.`);
                                  }
                                }}
                                className="p-1.5 rounded-md bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 transition-colors"
                                title="Delete User"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Database Reset Control */}
          <div className="p-5 rounded-xl bg-[#111620] border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                <span>Database Reset Control</span>
              </div>
              <p className="text-xs text-slate-400">
                Wipe all non-admin users, deposit requests, and claim history while keeping the administrator account intact.
              </p>
            </div>

            <button
              id="admin-wipe-data-btn"
              onClick={() => setShowWipeModal(true)}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Wipe All Data (Except Admin)</span>
            </button>
          </div>
        </div>
      )}

      {/* WIPE CONFIRMATION MODAL */}
      {showWipeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#111620] border border-rose-500/40 rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-display">Wipe All Database Records?</h3>
                <p className="text-xs text-slate-400">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              This will purge all registered users, deposit requests, and claim histories. Only the master <strong className="text-white">Admin</strong> account will be preserved.
            </p>

            <div className="p-3 rounded-lg bg-[#090C11] border border-white/[0.08] text-xs text-slate-300 font-mono space-y-1">
              <div>Admin Username: admin</div>
              <div>Admin Password: spicker</div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowWipeModal(false)}
                className="px-4 py-2 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                id="confirm-wipe-db-btn"
                onClick={() => {
                  wipeAllDataExceptAdmin();
                  setShowWipeModal(false);
                  showToast('Database wiped successfully.');
                }}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors"
              >
                Confirm Wipe
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. BROADCAST */}
      {activeTab === 'broadcast' && (
        <form onSubmit={handleSendBroadcast} className="p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-5 max-w-2xl">
          <div className="border-b border-white/[0.08] pb-4">
            <h2 className="text-base font-bold text-white font-display">Broadcast Announcement</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Send an immediate notification to all registered user accounts.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div className="space-y-1.5">
              <label className="font-medium text-slate-300 block">Notification Title</label>
              <input
                type="text"
                required
                value={broadcastTitle}
                onChange={e => setBroadcastTitle(e.target.value)}
                placeholder="e.g. Scheduled Payout Update"
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C11] border border-white/[0.1] text-white focus:border-amber-500 focus:outline-none text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-medium text-slate-300 block">Message Body</label>
              <textarea
                rows={4}
                required
                value={broadcastMsg}
                onChange={e => setBroadcastMsg(e.target.value)}
                placeholder="Enter announcement details..."
                className="w-full px-3 py-2.5 rounded-lg bg-[#090C11] border border-white/[0.1] text-white focus:border-amber-500 focus:outline-none text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center gap-2 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Broadcast</span>
          </button>
        </form>
      )}

      {/* REJECT MODAL */}
      {rejectingDepositId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#111620] border border-white/[0.1] rounded-xl p-5 shadow-2xl space-y-4">
            <h3 className="font-bold text-white text-sm font-display">Reject Deposit Submission</h3>
            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 block">Reason for Rejection</label>
              <input
                type="text"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#090C11] border border-white/[0.1] text-white text-xs focus:outline-none focus:border-rose-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                onClick={() => setRejectingDepositId(null)}
                className="px-4 py-2 rounded-lg bg-[#0C1018] border border-white/[0.1] text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
