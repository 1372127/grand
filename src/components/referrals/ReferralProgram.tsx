import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  Copy,
  CheckCircle2,
  Send
} from 'lucide-react';

export const ReferralProgram: React.FC = () => {
  const { currentUser } = useApp();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  if (!currentUser) {
    return (
      <div className="py-12 text-center space-y-3 max-w-sm mx-auto">
        <h3 className="text-lg font-bold text-white font-display">Sign in to view team referrals</h3>
        <p className="text-sm text-slate-400">Invite friends and earn +5 Birr/day permanently on your daily claims.</p>
      </div>
    );
  }

  const referralUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/?ref=${currentUser.referralCode}`;
  const totalInvites = currentUser.referrals.length;
  const currentBonusSets = Math.floor(totalInvites / 3);
  const currentDailyBoostBirr = currentBonusSets * 5;
  const invitesUntilNextBonus = 3 - (totalInvites % 3);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(currentUser.referralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const shareTelegram = () => {
    const text = encodeURIComponent(`Join Grand VIP and earn 24h daily rewards! Use my link: ${referralUrl}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(referralUrl)}&text=${text}`, '_blank');
  };

  return (
    <div className="space-y-3 sm:space-y-4 max-w-2xl mx-auto">
      <div className="p-4 sm:p-6 rounded-xl bg-[#111620] border border-white/[0.08] space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
          <div>
            <h1 className="text-lg font-bold text-white font-display">Team &amp; Referrals</h1>
            <p className="text-[11px] text-slate-400">+5 Birr/day per 3 invites</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-slate-400">Boost</div>
            <div className="text-base font-bold text-emerald-400 font-mono tabular-nums">
              +{currentDailyBoostBirr} B/d
            </div>
          </div>
        </div>

        {/* 3-Col Summary Strip */}
        <div className="grid grid-cols-3 rounded-lg bg-[#090C11] border border-white/[0.08] divide-x divide-white/[0.08] text-center">
          <div className="py-2.5 px-2">
            <span className="text-[11px] text-slate-400 block">Invited</span>
            <span className="text-sm font-bold text-white font-mono tabular-nums">{totalInvites}</span>
          </div>
          <div className="py-2.5 px-2">
            <span className="text-[11px] text-slate-400 block">Sets</span>
            <span className="text-sm font-bold text-white font-mono tabular-nums">{currentBonusSets}</span>
          </div>
          <div className="py-2.5 px-2">
            <span className="text-[11px] text-slate-400 block">Next +5</span>
            <span className="text-sm font-semibold text-amber-400 font-mono tabular-nums">{invitesUntilNextBonus} left</span>
          </div>
        </div>

        {/* Invite Link */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-slate-400 block">Invite Link</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={referralUrl}
              className="flex-1 px-3 py-2 rounded-lg bg-[#090C11] border border-white/[0.1] text-xs text-slate-200 font-mono focus:outline-none truncate"
            />
            <button
              id="copy-referral-link-btn"
              onClick={handleCopyLink}
              className="px-3 py-2 rounded-lg bg-[#0C1018] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Referral Code */}
        <div className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#090C11] border border-white/[0.1]">
          <div>
            <span className="text-[11px] text-slate-400 block">Code</span>
            <span className="text-sm font-bold text-amber-400 font-mono tracking-wider">
              {currentUser.referralCode}
            </span>
          </div>
          <button
            id="copy-referral-code-btn"
            onClick={handleCopyCode}
            className="px-3 py-1.5 rounded-md bg-[#111620] hover:bg-[#161C28] border border-white/[0.1] text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            {copiedCode ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCode ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        <button
          id="share-telegram-referral-btn"
          onClick={shareTelegram}
          className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>Share on Telegram</span>
        </button>
      </div>
    </div>
  );
};
