import React, { useState } from 'react';
import grandVipLogoImg from '../../assets/images/grand_vip_logo_emblem_1795644050146.jpg';

interface GrandVipLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GrandVipLogo: React.FC<GrandVipLogoProps> = ({ size = 'md', className = '' }) => {
  const [imgError, setImgError] = useState(false);

  const dimensions =
    size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : size === 'lg'
        ? 'w-14 h-14 rounded-2xl'
        : 'w-10 h-10 rounded-xl';

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-[#0E141F] border border-amber-400/35 shadow-sm shadow-amber-500/10 ${dimensions} ${className}`}
      role="img"
      aria-label="Grand VIP"
      title="Grand VIP"
    >
      {!imgError ? (
        <img
          src={grandVipLogoImg}
          alt="Grand VIP"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover object-center scale-[1.08]"
        />
      ) : (
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full p-1">
          <defs>
            <linearGradient id="gvGoldFallback" x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <path
            d="M14 5H50L59 14V50L50 59H14L5 50V14L14 5Z"
            fill="#0E141F"
            stroke="url(#gvGoldFallback)"
            strokeWidth="2.5"
          />
          <path d="M18 24L24 14L32 20L40 14L46 24H18Z" fill="url(#gvGoldFallback)" />
          <path d="M18 28H46L32 50L18 28Z" fill="url(#gvGoldFallback)" />
        </svg>
      )}
    </span>
  );
};
