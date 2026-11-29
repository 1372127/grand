import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DigitalProductTier } from '../../types';
import {
  Activity,
  Thermometer,
  Headphones,
  HeartPulse,
  Watch,
  Stethoscope,
  ScanLine,
  Cpu,
  Shield,
  Sparkles,
  Flame,
  Zap,
  Gem,
  Crown,
  Award,
  ArrowRight
} from 'lucide-react';
import { formatCurrency } from '../../utils/claimCalculator';
import { getProductImage } from '../../utils/productImages';

interface ProductCatalogProps {
  onSelectTier: (tier: DigitalProductTier) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ onSelectTier }) => {
  const { tiers, currentUser } = useApp();
  const [filter, setFilter] = useState<'all' | 'popular' | 'high_yield'>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const getProductIcon = (iconName: string) => {
    switch (iconName) {
      case 'Activity': return <Activity className="w-5 h-5" />;
      case 'Thermometer': return <Thermometer className="w-5 h-5" />;
      case 'Headphones': return <Headphones className="w-5 h-5" />;
      case 'HeartPulse': return <HeartPulse className="w-5 h-5" />;
      case 'Watch': return <Watch className="w-5 h-5" />;
      case 'Stethoscope': return <Stethoscope className="w-5 h-5" />;
      case 'ScanLine': return <ScanLine className="w-5 h-5" />;
      case 'Cpu': return <Cpu className="w-5 h-5" />;
      case 'Shield': return <Shield className="w-5 h-5" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5" />;
      case 'Flame': return <Flame className="w-5 h-5" />;
      case 'Zap': return <Zap className="w-5 h-5" />;
      case 'Gem': return <Gem className="w-5 h-5" />;
      case 'Crown': return <Crown className="w-5 h-5" />;
      default: return <Award className="w-5 h-5" />;
    }
  };

  const filteredTiers = tiers.filter(tier => {
    if (filter === 'popular') return tier.priceBirr >= 1500 && tier.priceBirr <= 7500;
    if (filter === 'high_yield') return tier.priceBirr >= 13500;
    return true;
  });

  return (
    <div className="space-y-3">
      {/* Compact Header & Filter */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08]">
        <h1 className="text-lg sm:text-xl font-bold text-white font-display tracking-tight">
          Products
        </h1>

        <div className="flex items-center gap-1 p-0.5 bg-[#111620] border border-white/[0.08] rounded-lg text-[11px] shrink-0">
          <button
            id="filter-all-tiers"
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
              filter === 'all' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
            }`}
          >
            All
          </button>
          <button
            id="filter-popular-tiers"
            onClick={() => setFilter('popular')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
              filter === 'popular' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Mid
          </button>
          <button
            id="filter-high-yield-tiers"
            onClick={() => setFilter('high_yield')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
              filter === 'high_yield' ? 'bg-amber-500 text-[#090C11]' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pro
          </button>
        </div>
      </div>

      {/* Compact Small-Box Product Grid with Real Photos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {filteredTiers.map((tier) => {
          const isCurrentActive = currentUser?.activeTierId === tier.id;
          const baseDailyReturn = tier.priceBirr / 40;
          const imgSrc = getProductImage(tier.id, tier.iconName);
          const hasImgError = failedImages[tier.id];

          return (
            <div
              key={tier.id}
              id={`product-card-${tier.id}`}
              className={`rounded-xl bg-[#111620] border overflow-hidden flex flex-col justify-between transition-colors ${
                isCurrentActive
                  ? 'border-emerald-500/50'
                  : tier.recommended
                    ? 'border-amber-500/50'
                    : 'border-white/[0.08] hover:border-white/[0.16]'
              }`}
            >
              {/* Product Studio Photo */}
              <div className="relative w-full aspect-[4/3] bg-[#0C1018] overflow-hidden">
                {!hasImgError ? (
                  <img
                    src={imgSrc}
                    alt={tier.name}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() => setFailedImages(prev => ({ ...prev, [tier.id]: true }))}
                    className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#141A26] to-[#0C1018] text-amber-400">
                    {getProductIcon(tier.iconName)}
                  </div>
                )}
              </div>

              {/* Compact Details & Action */}
              <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <h3 className="font-bold text-white text-xs sm:text-sm font-display leading-tight truncate">
                      {tier.name}
                    </h3>
                    {isCurrentActive ? (
                      <span className="text-[10px] font-semibold text-emerald-400 shrink-0">Active</span>
                    ) : tier.recommended ? (
                      <span className="text-[10px] font-semibold text-amber-400 shrink-0">Popular</span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">
                    {tier.tagline}
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="pt-1.5 border-t border-white/[0.06] flex items-baseline justify-between gap-1">
                    <span className="text-xs sm:text-sm font-bold text-white font-mono tabular-nums">
                      {formatCurrency(tier.priceBirr)}
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                      +{baseDailyReturn.toFixed(0)}/d
                    </span>
                  </div>

                  <button
                    id={`buy-tier-btn-${tier.id}`}
                    onClick={() => onSelectTier(tier)}
                    className={`w-full py-1.5 sm:py-2 px-2.5 rounded-lg font-semibold text-xs flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                      isCurrentActive
                        ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                        : tier.recommended
                          ? 'bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold'
                          : 'bg-[#0C1018] hover:bg-[#161C28] text-white border border-white/[0.12]'
                    }`}
                  >
                    <span>{isCurrentActive ? 'Active' : 'Select'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
