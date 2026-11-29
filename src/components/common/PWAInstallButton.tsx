import React, { useState } from 'react';
import { Download, X, Share, MoreVertical, Check } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { GrandVipLogo } from './GrandVipLogo';

interface PWAInstallButtonProps {
  variant?: 'card' | 'compact';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'card' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) {
        setShowGuide(true);
      }
      return;
    }
    setShowGuide(true);
  };

  const handleCopyAppUrl = () => {
    navigator.clipboard?.writeText(window.location.origin);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          id="home-download-app-btn"
          type="button"
          onClick={handleInstallClick}
          className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download App</span>
        </button>
      ) : (
        <button
          id="home-download-app-btn"
          type="button"
          onClick={handleInstallClick}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#111620]/90 hover:bg-[#161C28] backdrop-blur-md border border-amber-500/35 flex items-center justify-between gap-3 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <GrandVipLogo size="sm" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">Download Grand VIP App</div>
              <div className="text-[11px] text-slate-400 truncate">Install on your phone home screen</div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#090C11] font-bold text-xs flex items-center gap-1.5 shrink-0 whitespace-nowrap">
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm bg-[#111620] border border-white/[0.12] rounded-xl p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <GrandVipLogo size="sm" />
                <div>
                  <h3 className="text-sm font-bold text-white font-display">Install Grand VIP</h3>
                  <p className="text-[11px] text-slate-400">Add app to your home screen</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-lg hover:bg-[#161C28] text-slate-400 hover:text-white transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="p-3.5 rounded-lg bg-[#090C11] border border-white/[0.08] space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <Share className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p>1. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</p>
                <p>2. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-[#090C11] border border-white/[0.08] space-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <MoreVertical className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>Android / Chrome</span>
                </div>
                <p>1. Open the browser menu (<strong>⋮</strong>) at top right.</p>
                <p>2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyAppUrl}
                className="flex-1 py-2 px-3 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                {copiedUrl ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Link Copied</span>
                  </>
                ) : (
                  <span>Copy App Link</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] text-xs font-bold transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
