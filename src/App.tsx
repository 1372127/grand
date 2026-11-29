import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { GrandVipLogo } from './components/common/GrandVipLogo';
import { BottomNav } from './components/common/BottomNav';
import { NotificationDrawer } from './components/common/NotificationDrawer';
import { AuthModal } from './components/auth/AuthModal';
import { LoginPage } from './components/auth/LoginPage';
import { UserDashboard } from './components/dashboard/UserDashboard';
import { ProductCatalog } from './components/products/ProductCatalog';
import { CheckoutModal } from './components/products/CheckoutModal';
import { DailyClaimSection } from './components/claim/DailyClaimSection';
import { ReferralProgram } from './components/referrals/ReferralProgram';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PaymentsPage } from './components/payment/PaymentsPage';
import { DigitalProductTier } from './types';
import { calculateDailyClaim } from './utils/claimCalculator';
import homeAmbientBackdropImg from './assets/images/home_ambient_backdrop_1795374122077.jpg';
import {
  Shield,
  Sparkles,
  Send,
  Coins,
  CreditCard,
  LayoutDashboard,
  Layers,
  Users,
  LogOut
} from 'lucide-react';

const MainContent: React.FC = () => {
  const { currentUser, isAdmin, tiers, systemSettings, logout } = useApp();
  const [activeTab, setActiveTab] = useState<string>(() => (isAdmin ? 'admin' : 'dashboard'));
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);
  const [selectedCheckoutTier, setSelectedCheckoutTier] = useState<DigitalProductTier | null>(null);
  const [homeBgError, setHomeBgError] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setActiveTab('admin');
    } else if (currentUser) {
      setActiveTab('dashboard');
    }
  }, [isAdmin, currentUser?.id]);

  const handleSelectTierForPurchase = (tier: DigitalProductTier) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    setSelectedCheckoutTier(tier);
  };

  if (!currentUser) {
    return <LoginPage />;
  }

  const claimInfo = !isAdmin ? calculateDailyClaim(currentUser) : null;
  const isClaimReady = Boolean(claimInfo?.isClaimable && (currentUser.totalDeposited || 0) > 0);
  const showHomeBackdrop = !isAdmin && activeTab === 'dashboard';
  const activeProductName = currentUser.activeTierId
    ? tiers.find(t => t.id === currentUser.activeTierId)?.name || currentUser.activeTierId
    : 'Starter Account';

  const sidebarItems = isAdmin
    ? [
        { id: 'admin', label: 'Control Center', icon: Shield },
        { id: 'payments', label: 'Claim Payouts', icon: Coins }
      ]
    : [
        { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
        { id: 'products', label: 'Products', icon: Layers },
        { id: 'claim', label: 'Daily Claim', icon: Sparkles, ready: isClaimReady },
        { id: 'referrals', label: 'Team', icon: Users },
        { id: 'payments', label: 'Payments', icon: CreditCard }
      ];

  return (
    <div className="min-h-screen bg-[#090C11] text-slate-100 flex font-sans selection:bg-amber-500 selection:text-[#090C11]">
      {/* Desktop Left Sidebar (240px) */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-white/[0.08] bg-[#0B0F17] sticky top-0 h-screen z-20">
        <div className="h-16 px-6 flex items-center border-b border-white/[0.08]">
          <button
            onClick={() => setActiveTab(isAdmin ? 'admin' : 'dashboard')}
            aria-label="Grand VIP Home"
            className="flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <GrandVipLogo size="md" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {sidebarItems.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#161C28] text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
                {'ready' in item && item.ready && (
                  <span className="text-[11px] font-medium text-emerald-400">Ready</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-3">
          <div className="px-2">
            <div className="text-xs font-semibold text-white truncate">{currentUser.username}</div>
            <div className="text-[11px] text-slate-400 truncate">
              {isAdmin ? 'Administrator' : activeProductName}
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative isolate">
        {/* Quiet Architectural Ambient Backdrop for Home Page */}
        {showHomeBackdrop && (
          <div className="fixed inset-0 lg:left-60 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {!homeBgError && (
              <img
                src={homeAmbientBackdropImg}
                alt=""
                referrerPolicy="no-referrer"
                onError={() => setHomeBgError(true)}
                className="w-full h-full object-cover object-center opacity-40"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-[#090C11]/75 via-[#090C11]/65 to-[#090C11]/95" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090C11]/70 via-transparent to-[#090C11]/55" />
          </div>
        )}

        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenAuth={() => setShowAuthModal(true)}
          onOpenNotifications={() => setShowNotificationDrawer(true)}
        />

        {/* Tablet/Small-Desktop Horizontal Underline Navigation (sm to lg) */}
        <div className="relative z-10 hidden sm:flex lg:hidden items-center gap-6 px-6 border-b border-white/[0.08] bg-[#0B0F17]/90 backdrop-blur-md overflow-x-auto">
          {sidebarItems.map(item => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`py-3 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6 pb-16 sm:pb-6">
          {isAdmin ? (
            <>
              {activeTab === 'payments' ? (
                <PaymentsPage
                  onNavigateToControlCenter={() => setActiveTab('admin')}
                  onNavigateToProducts={() => setActiveTab('products')}
                />
              ) : (
                <AdminDashboard
                  onNavigateToPayments={() => setActiveTab('payments')}
                />
              )}
            </>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <UserDashboard
                  onNavigate={(tab) => setActiveTab(tab)}
                  onOpenAuth={() => setShowAuthModal(true)}
                />
              )}

              {activeTab === 'products' && (
                <ProductCatalog
                  onSelectTier={handleSelectTierForPurchase}
                />
              )}

              {activeTab === 'claim' && (
                <DailyClaimSection
                  onNavigateToProducts={() => setActiveTab('products')}
                  onNavigateToReferrals={() => setActiveTab('referrals')}
                />
              )}

              {activeTab === 'referrals' && <ReferralProgram />}

              {activeTab === 'payments' && (
                <PaymentsPage
                  onNavigateToProducts={() => setActiveTab('products')}
                />
              )}
            </>
          )}
        </main>

        {/* Quiet Corporate Footer (Desktop/Tablet) */}
        <footer className="hidden sm:block relative z-10 w-full border-t border-white/[0.08] bg-[#090C11]/70 backdrop-blur-sm py-4 text-xs text-slate-400">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-300">Grand VIP</span>
              <span aria-hidden="true">·</span>
              <span>Electronic &amp; Medical Products · 24h Claims</span>
            </div>
            <a
              href={systemSettings.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-amber-400 transition-colors flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Telegram</span>
            </a>
          </div>
        </footer>
      </div>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />

      <NotificationDrawer
        isOpen={showNotificationDrawer}
        onClose={() => setShowNotificationDrawer(false)}
      />

      <CheckoutModal
        tier={selectedCheckoutTier}
        isOpen={!!selectedCheckoutTier}
        onClose={() => setSelectedCheckoutTier(null)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
