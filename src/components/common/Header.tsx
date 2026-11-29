import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { GrandVipLogo } from './GrandVipLogo';
import {
  Bell,
  Shield,
  User,
  LogOut,
  Crown,
  Send,
  ChevronDown,
  LayoutDashboard,
  Sparkles,
  Users,
  CreditCard,
  Coins
} from 'lucide-react';

interface HeaderProps {
  onOpenAuth: () => void;
  onOpenNotifications: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TAB_LABELS: Record<string, { title: string }> = {
  dashboard: { title: 'Home' },
  products: { title: 'Products' },
  claim: { title: 'Daily Claim' },
  referrals: { title: 'Team' },
  payments: { title: 'Payments' },
  admin: { title: 'Admin' }
};

export const Header: React.FC<HeaderProps> = ({
  onOpenAuth,
  onOpenNotifications,
  activeTab,
  setActiveTab
}) => {
  const { currentUser, isAdmin, tiers, logout, unreadNotificationCount, systemSettings } = useApp();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const activeProductName = currentUser?.activeTierId
    ? tiers.find(t => t.id === currentUser.activeTierId)?.name || currentUser.activeTierId
    : 'Starter';

  const headerTitle =
    isAdmin && activeTab === 'payments'
      ? 'Claim Payouts'
      : TAB_LABELS[activeTab]?.title || 'Grand VIP';

  return (
    <header className="sticky top-0 z-30 w-full bg-[#090C11]/95 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-12 sm:h-14 flex items-center justify-between gap-3">
        {/* Mobile Iconic Brand Logo + Desktop Contextual Page Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            id="brand-logo-btn"
            onClick={() => setActiveTab(isAdmin ? 'admin' : 'dashboard')}
            aria-label="Grand VIP Home"
            className="lg:hidden flex items-center justify-center rounded-lg hover:opacity-90 transition-opacity shrink-0"
          >
            <GrandVipLogo size="sm" />
          </button>

          <span className="lg:hidden text-xs font-medium text-slate-400 truncate">
            {headerTitle}
          </span>

          <div className="hidden lg:block min-w-0">
            <h2 className="text-sm font-bold text-white font-display truncate">
              {headerTitle}
            </h2>
          </div>
        </div>

        {/* Right Utility Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={systemSettings.telegramChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.1] bg-[#111620] hover:bg-[#161C28] text-slate-300 hover:text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5 text-amber-400" />
            <span>{systemSettings.telegramHandle}</span>
          </a>

          {/* Notification Bell */}
          <button
            id="header-notifications-btn"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-lg bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-300 hover:text-white transition-colors"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-amber-500 text-[#090C11] text-[10px] font-bold font-mono tabular-nums rounded-full flex items-center justify-center">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </button>

          {/* Account Menu */}
          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button
                id="header-user-avatar-btn"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] transition-colors"
              >
                <div
                  className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-[11px] ${
                    isAdmin
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-amber-500 text-[#090C11]'
                  }`}
                >
                  {isAdmin ? <Shield className="w-3.5 h-3.5" /> : currentUser.username.slice(0, 2).toUpperCase()}
                </div>
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-200 max-w-[110px] truncate">
                  {currentUser.username}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-[#111620] border border-white/[0.1] rounded-xl shadow-2xl p-2.5 z-50">
                  <div className="px-2 py-2 mb-2 border-b border-white/[0.08] flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isAdmin ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500 text-[#090C11]'
                      }`}
                    >
                      {isAdmin ? <Shield className="w-4 h-4" /> : currentUser.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-semibold text-white text-xs truncate">
                        {currentUser.username}
                        {isAdmin && <span className="ml-1.5 text-[10px] font-mono text-rose-400">· Admin</span>}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono truncate">{currentUser.phone}</div>
                    </div>
                  </div>

                  <div className="px-2 py-1.5 mb-2 rounded-lg bg-[#090C11] border border-white/[0.06] flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                      <span>Product</span>
                    </span>
                    <span className="font-semibold text-amber-400 text-[11px] truncate max-w-[130px]">
                      {activeProductName}
                    </span>
                  </div>

                  <div className="space-y-0.5 text-xs">
                    {isAdmin ? (
                      <>
                        <button
                          id="header-nav-admin"
                          onClick={() => { setActiveTab('admin'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 font-medium transition-colors flex items-center gap-2"
                        >
                          <Shield className="w-3.5 h-3.5 text-rose-400" />
                          <span>Control Center</span>
                        </button>
                        <button
                          id="header-nav-admin-payments"
                          onClick={() => { setActiveTab('payments'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 font-medium transition-colors flex items-center gap-2"
                        >
                          <Coins className="w-3.5 h-3.5 text-amber-400" />
                          <span>Claim Payouts</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => { setActiveTab('dashboard'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 transition-colors flex items-center gap-2"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-slate-400" />
                          <span>Overview</span>
                        </button>
                        <button
                          onClick={() => { setActiveTab('claim'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 transition-colors flex items-center gap-2"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Daily Claim</span>
                        </button>
                        <button
                          onClick={() => { setActiveTab('referrals'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 transition-colors flex items-center gap-2"
                        >
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          <span>Team &amp; Referrals</span>
                        </button>
                        <button
                          onClick={() => { setActiveTab('payments'); setShowUserMenu(false); }}
                          className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#161C28] text-slate-200 transition-colors flex items-center gap-2"
                        >
                          <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                          <span>Payments &amp; Payouts</span>
                        </button>
                      </>
                    )}

                    <div className="pt-1.5 mt-1.5 border-t border-white/[0.08]">
                      <button
                        id="logout-btn"
                        onClick={() => { logout(); setShowUserMenu(false); }}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-2"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              id="header-login-btn"
              onClick={onOpenAuth}
              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-semibold text-xs transition-colors flex items-center gap-1.5 whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
