import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Home,
  ShoppingBag,
  Sparkles,
  Users,
  Shield,
  Coins,
  CreditCard
} from 'lucide-react';
import { calculateDailyClaim } from '../../utils/claimCalculator';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, setActiveTab }) => {
  const { currentUser, isAdmin } = useApp();
  const claimInfo = currentUser ? calculateDailyClaim(currentUser) : null;
  const isClaimReady = claimInfo?.isClaimable && (currentUser?.totalDeposited || 0) > 0;

  interface NavItem {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    readyIndicator?: boolean;
  }

  const navItems: NavItem[] = isAdmin
    ? [
        { id: 'admin', label: 'Control', icon: Shield },
        { id: 'payments', label: 'Payouts', icon: Coins }
      ]
    : [
        { id: 'dashboard', label: 'Home', icon: Home },
        { id: 'products', label: 'Products', icon: ShoppingBag },
        { id: 'claim', label: 'Claim', icon: Sparkles, readyIndicator: Boolean(isClaimReady) },
        { id: 'referrals', label: 'Team', icon: Users },
        { id: 'payments', label: 'Pay', icon: CreditCard }
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#090C11]/95 backdrop-blur-lg border-t border-white/[0.08] px-1.5 py-1 sm:hidden">
      <div className="flex items-center justify-around max-w-md mx-auto">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              id={`bottom-nav-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-2 rounded-lg transition-colors min-w-[52px] min-h-[44px] ${
                isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-4 h-4 ${isActive ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} />
                {item.readyIndicator && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-emerald-400"
                    title="Claim Ready"
                  />
                )}
              </div>
              <span className="text-[10px] mt-0.5 font-medium whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
