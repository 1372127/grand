import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Coins,
  CheckCircle2,
  Clock,
  Check,
  X,
  Search,
  Building2,
  Smartphone,
  Send,
  Copy,
  Shield,
  Crown,
  Eye
} from 'lucide-react';
import { formatCurrency } from '../../utils/claimCalculator';

interface PaymentsPageProps {
  onNavigateToProducts?: () => void;
  onNavigateToControlCenter?: () => void;
}

export const PaymentsPage: React.FC<PaymentsPageProps> = ({
  onNavigateToProducts,
  onNavigateToControlCenter
}) => {
  const {
    currentUser,
    isAdmin,
    users,
    tiers,
    depositRequests,
    systemSettings,
    markUserClaimPayoutStatus,
    claimHistory
  } = useApp();

  // Admin View State
  const [payoutFilter, setPayoutFilter] = useState<'all' | 'not_paid' | 'paid'>('all');
  const [payoutSearch, setPayoutSearch] = useState('');
  const [selectedUserDetailId, setSelectedUserDetailId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [, setCurrentTime] = useState<number>(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    showToast(`Copied ${text} to clipboard.`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const nonAdminUsers = useMemo(() => {
    return users.filter(u => u.role !== 'admin' && u.username.toLowerCase() !== 'admin');
  }, [users]);

  const totalClaimedAllUsers = useMemo(() => {
    return nonAdminUsers.reduce((sum, u) => sum + (u.totalClaimed || 0), 0);
  }, [nonAdminUsers]);

  const totalPaidOutAllUsers = useMemo(() => {
    return nonAdminUsers
      .filter(u => u.payoutStatus === 'paid')
      .reduce((sum, u) => sum + (u.totalClaimed || 0), 0);
  }, [nonAdminUsers]);

  const totalNotPaidAllUsers = useMemo(() => {
    return nonAdminUsers
      .filter(u => u.payoutStatus !== 'paid')
      .reduce((sum, u) => sum + (u.totalClaimed || 0), 0);
  }, [nonAdminUsers]);

  const activeClaimersCount = useMemo(() => {
    return nonAdminUsers.filter(u => (u.totalClaimed || 0) > 0).length;
  }, [nonAdminUsers]);

  const paidUsersCount = useMemo(() => {
    return nonAdminUsers.filter(u => u.payoutStatus === 'paid' && (u.totalClaimed || 0) > 0).length;
  }, [nonAdminUsers]);

  const notPaidUsersCount = useMemo(() => {
    return nonAdminUsers.filter(u => u.payoutStatus !== 'paid' && (u.totalClaimed || 0) > 0).length;
  }, [nonAdminUsers]);

  const filteredPayoutUsers = useMemo(() => {
    return nonAdminUsers.filter(u => {
      const isPaid = u.payoutStatus === 'paid';
      if (payoutFilter === 'paid' && !isPaid) return false;
      if (payoutFilter === 'not_paid' && isPaid) return false;

      if (payoutSearch) {
        const text = `${u.username} ${u.phone} ${u.activeTierId || ''}`.toLowerCase();
        return text.includes(payoutSearch.toLowerCase());
      }
      return true;
    });
  }, [nonAdminUsers, payoutFilter, payoutSearch]);

  const selectedUser = useMemo(() => {
    if (!selectedUserDetailId) return null;
    return users.find(u => u.id === selectedUserDetailId) || null;
  }, [users, selectedUserDetailId]);

  const selectedUserClaims = useMemo(() => {
    if (!selectedUserDetailId) return [];
    return claimHistory
      .filter(c => c.userId === selectedUserDetailId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [claimHistory, selectedUserDetailId]);

  const myDeposits = useMemo(() => {
    if (!currentUser) return [];
    return depositRequests
      .filter(d => d.userId === currentUser.id)
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [depositRequests, currentUser]);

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

  // =========================================================================
  // ADMIN VIEW: CLAIM PAYOUTS CENTER
  // =========================================================================
  if (isAdmin) {
    return (
      <div className="space-y-6 pb-12">
        {toastMsg && (
          <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-lg bg-emerald-500 text-[#090C11] font-semibold text-xs shadow-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
          <div>
            <h1 className="text-xl font-bold text-white font-display tracking-tight">
              Claim Payouts &amp; Settlement Ledger
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Monitor user claimed rewards and record settlement transfers in real time.
            </p>
          </div>

          {onNavigateToControlCenter && (
            <button
              id="back-to-control-center-btn"
              onClick={onNavigateToControlCenter}
              className="px-3.5 py-2 rounded-lg bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors self-start sm:self-auto whitespace-nowrap"
            >
              <Shield className="w-3.5 h-3.5 text-rose-400" />
              <span>Control Center</span>
            </button>
          )}
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl bg-[#111620] border border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
          <div className="p-4 sm:p-5">
            <span className="text-xs text-slate-400 block">Total Claimed</span>
            <span className="text-lg font-bold text-white font-mono tabular-nums mt-1 block">
              {formatCurrency(totalClaimedAllUsers)}
            </span>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5 block">
              {activeClaimersCount} active claimers
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <span className="text-xs text-slate-400 block">Settled (Paid)</span>
            <span className="text-lg font-bold text-emerald-400 font-mono tabular-nums mt-1 block">
              {formatCurrency(totalPaidOutAllUsers)}
            </span>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5 block">
              {paidUsersCount} accounts settled
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <span className="text-xs text-slate-400 block">Pending (Not Paid)</span>
            <span className="text-lg font-bold text-amber-400 font-mono tabular-nums mt-1 block">
              {formatCurrency(totalNotPaidAllUsers)}
            </span>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5 block">
              {notPaidUsersCount} awaiting settlement
            </span>
          </div>

          <div className="p-4 sm:p-5">
            <span className="text-xs text-slate-400 block">Member Accounts</span>
            <span className="text-lg font-bold text-white font-mono tabular-nums mt-1 block">
              {nonAdminUsers.length}
            </span>
            <span className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5 block">
              {nonAdminUsers.filter(u => u.activeTierId).length} active products
            </span>
          </div>
        </div>

        {/* Master Payouts Table */}
        <div className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
          <div className="p-4 sm:px-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#090C11] border border-white/[0.08] rounded-lg text-xs self-start">
              <button
                id="payout-filter-all"
                onClick={() => setPayoutFilter('all')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                  payoutFilter === 'all' ? 'bg-[#1B2230] text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                All ({nonAdminUsers.length})
              </button>
              <button
                id="payout-filter-not-paid"
                onClick={() => setPayoutFilter('not_paid')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                  payoutFilter === 'not_paid' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Not Paid ({notPaidUsersCount})
              </button>
              <button
                id="payout-filter-paid"
                onClick={() => setPayoutFilter('paid')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors whitespace-nowrap ${
                  payoutFilter === 'paid' ? 'bg-emerald-500 text-[#090C11]' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Paid ({paidUsersCount})
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="payout-search-input"
                type="text"
                placeholder="Search username, phone, tier..."
                value={payoutSearch}
                onChange={e => setPayoutSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#090C11] border border-white/[0.1] rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {filteredPayoutUsers.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs space-y-2">
              <Coins className="w-7 h-7 text-slate-600 mx-auto" />
              <div>No user records match the selected filter.</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-[#0C1018] text-slate-400 font-medium">
                    <th className="py-3 px-4">Member</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4 text-right">Cycle Day</th>
                    <th className="py-3 px-4 text-right">Claimed Total</th>
                    <th className="py-3 px-4 text-right">Balance</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredPayoutUsers.map(user => {
                    const isPaid = user.payoutStatus === 'paid';
                    const productName = user.activeTierId
                      ? tiers.find(t => t.id === user.activeTierId)?.name || user.activeTierId
                      : 'Starter';

                    return (
                      <tr key={user.id} className="hover:bg-[#161C28] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-white">{user.username}</div>
                          <div className="text-[11px] text-slate-400 font-mono tabular-nums">{user.phone}</div>
                        </td>

                        <td className="py-3 px-4 text-slate-300">
                          {productName}
                        </td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-300">
                          {user.claimDayCount || 0} / 70
                        </td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-amber-400">
                          {formatCurrency(user.totalClaimed || 0)}
                        </td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-200">
                          {formatCurrency(user.balance || 0)}
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              isPaid ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {isPaid ? <Check className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                            <span>{isPaid ? 'Paid' : 'Not Paid'}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              id={`mark-paid-btn-${user.id}`}
                              onClick={() => {
                                markUserClaimPayoutStatus(user.id, 'paid');
                                showToast(`Marked ${user.username} as Paid.`);
                              }}
                              className={`px-2.5 py-1.5 rounded-md font-semibold text-xs flex items-center gap-1 transition-colors whitespace-nowrap ${
                                isPaid
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-emerald-500 hover:bg-emerald-400 text-[#090C11]'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Paid</span>
                            </button>

                            <button
                              id={`mark-not-paid-btn-${user.id}`}
                              onClick={() => {
                                markUserClaimPayoutStatus(user.id, 'not_paid');
                                showToast(`Marked ${user.username} as Not Paid.`);
                              }}
                              className="px-2.5 py-1.5 rounded-md font-semibold text-xs flex items-center gap-1 bg-[#0C1018] hover:bg-rose-500/15 hover:text-rose-300 text-slate-300 border border-white/[0.1] transition-colors whitespace-nowrap"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Not Paid</span>
                            </button>

                            <button
                              id={`view-user-claims-${user.id}`}
                              onClick={() => setSelectedUserDetailId(user.id)}
                              title="View Claims Log"
                              className="p-1.5 rounded-md bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-300 hover:text-white transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* User Claim Details Modal */}
        {selectedUser && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-[#111620] border border-white/[0.1] rounded-xl p-6 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <h3 className="font-bold text-white text-base font-display">{selectedUser.username} — Claim Log</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedUser.phone}</p>
                </div>
                <button
                  onClick={() => setSelectedUserDetailId(null)}
                  className="p-1.5 rounded-lg hover:bg-[#161C28] text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 rounded-lg bg-[#090C11] border border-white/[0.08] divide-x divide-white/[0.08] text-center">
                <div className="p-3">
                  <span className="text-[11px] text-slate-400 block">Total Claimed</span>
                  <span className="font-bold text-amber-400 text-xs font-mono tabular-nums mt-0.5 block">
                    {formatCurrency(selectedUser.totalClaimed || 0)}
                  </span>
                </div>
                <div className="p-3">
                  <span className="text-[11px] text-slate-400 block">Days Claimed</span>
                  <span className="font-bold text-white text-xs font-mono tabular-nums mt-0.5 block">
                    {selectedUser.claimDayCount || 0} / 70
                  </span>
                </div>
                <div className="p-3">
                  <span className="text-[11px] text-slate-400 block">Payout Status</span>
                  <span
                    className={`font-semibold text-xs mt-0.5 block ${
                      selectedUser.payoutStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {selectedUser.payoutStatus === 'paid' ? 'Paid' : 'Not Paid'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-300">Timestamped Claim Records</h4>
                {selectedUserClaims.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-6">No individual claims logged yet.</p>
                ) : (
                  <div className="max-h-56 overflow-y-auto divide-y divide-white/[0.06] border border-white/[0.08] rounded-lg bg-[#090C11]">
                    {selectedUserClaims.map((claim, idx) => (
                      <div key={claim.id || idx} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-semibold text-white font-mono">Day {claim.dayNumber}</span>
                          <span className="text-[11px] text-slate-500 block font-mono tabular-nums">
                            {new Date(claim.timestamp).toLocaleString()}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                            +{formatCurrency(claim.amount)}
                          </span>
                          <span className="text-[11px] text-slate-400 block font-mono tabular-nums">
                            Base {claim.baseAmount} + Ref {claim.referralBonus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex justify-end gap-2.5">
                <button
                  onClick={() => {
                    markUserClaimPayoutStatus(selectedUser.id, selectedUser.payoutStatus === 'paid' ? 'not_paid' : 'paid');
                    setSelectedUserDetailId(null);
                    showToast(`Updated payout status for ${selectedUser.username}.`);
                  }}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs transition-colors"
                >
                  Mark as {selectedUser.payoutStatus === 'paid' ? 'Not Paid' : 'Paid'}
                </button>
                <button
                  onClick={() => setSelectedUserDetailId(null)}
                  className="px-4 py-2 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-300 font-semibold text-xs transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // USER VIEW: COMPACT PAYMENTS & PAYOUT PORTAL
  // =========================================================================
  return (
    <div className="space-y-3 sm:space-y-5">
      {toastMsg && (
        <div className="fixed top-16 right-4 z-50 px-3.5 py-2 rounded-lg bg-emerald-500 text-[#090C11] font-semibold text-xs shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Compact Top Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
        <h1 className="text-lg font-bold text-white font-display tracking-tight">
          Payments
        </h1>

        {onNavigateToProducts && (
          <button
            id="user-upgrade-vip-btn"
            onClick={onNavigateToProducts}
            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Crown className="w-3.5 h-3.5" />
            <span>Products</span>
          </button>
        )}
      </div>

      {/* Payout Status & Telegram Proof */}
      <section className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
        <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 border-b border-white/[0.08]">
          <div>
            <span className="text-[11px] text-slate-400 block">Payout Status</span>
            {currentUser?.payoutStatus === 'paid' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Paid</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 mt-0.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Pending</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-4 text-right">
            <div>
              <span className="text-[11px] text-slate-400 block">Claimed</span>
              <span className="text-xs sm:text-sm font-bold text-amber-400 font-mono tabular-nums">
                {formatCurrency(currentUser?.totalClaimed || 0)}
              </span>
            </div>
            <div className="pl-4 border-l border-white/[0.08]">
              <span className="text-[11px] text-slate-400 block">Balance</span>
              <span className="text-xs sm:text-sm font-bold text-white font-mono tabular-nums">
                {formatCurrency(currentUser?.balance || 0)}
              </span>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2.5 bg-[#0C1018] flex items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400 truncate">Send transfer screenshot on Telegram</span>
          <a
            href={systemSettings.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-[#111620] hover:bg-[#161C28] border border-white/[0.12] text-white font-semibold text-[11px] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3 h-3 text-amber-400" />
            <span>Send Proof</span>
          </a>
        </div>
      </section>

      {/* Compact Deposit Accounts */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="p-3.5 rounded-xl bg-[#111620] border border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>{bankConfig.name}</span>
            </span>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#090C11] border border-white/[0.08] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-bold text-amber-400 font-mono tabular-nums select-all block truncate">
                {bankConfig.accountNumber}
              </span>
              <span className="text-[11px] text-slate-400 block truncate">{bankConfig.accountHolder}</span>
            </div>
            <button
              id="copy-bank-number-btn"
              onClick={() => handleCopy(bankConfig.accountNumber, 'bank')}
              className="px-2.5 py-1.5 rounded-md bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors shrink-0"
            >
              {copiedKey === 'bank' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey === 'bank' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#111620] border border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>{telebirrConfig.name}</span>
            </span>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#090C11] border border-white/[0.08] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-bold text-emerald-400 font-mono tabular-nums select-all block truncate">
                {telebirrConfig.accountNumber}
              </span>
              <span className="text-[11px] text-slate-400 block truncate">{telebirrConfig.accountHolder}</span>
            </div>
            <button
              id="copy-telebirr-number-btn"
              onClick={() => handleCopy(telebirrConfig.accountNumber, 'telebirr')}
              className="px-2.5 py-1.5 rounded-md bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors shrink-0"
            >
              {copiedKey === 'telebirr' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedKey === 'telebirr' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Compact Product Orders */}
      <section className="rounded-xl bg-[#111620] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-white/[0.08]">
          <h2 className="text-xs font-semibold text-white">Product Orders</h2>
        </div>

        {myDeposits.length === 0 ? (
          <div className="py-5 text-center text-slate-400 text-xs">
            No orders yet. Select a product to activate daily claims.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] max-h-48 overflow-y-auto">
            {myDeposits.map(dep => (
              <div key={dep.id} className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">{dep.tierName}</div>
                  <div className="text-[11px] text-slate-400 font-mono truncate">
                    {dep.transactionRef} · {new Date(dep.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono tabular-nums font-semibold text-white">
                    {formatCurrency(dep.amount)}
                  </div>
                  <span
                    className={`text-[11px] font-medium capitalize ${
                      dep.status === 'approved'
                        ? 'text-emerald-400'
                        : dep.status === 'pending'
                          ? 'text-amber-400'
                          : 'text-rose-400'
                    }`}
                  >
                    {dep.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
