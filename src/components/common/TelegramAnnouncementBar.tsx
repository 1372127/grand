import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Send, CheckCircle2, Copy, ExternalLink, Sparkles } from 'lucide-react';

export const TelegramAnnouncementBar: React.FC = () => {
  const { systemSettings } = useApp();
  const [copied, setCopied] = useState(false);

  const handleCopyHandle = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(systemSettings.telegramHandle);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const telegramUrl = systemSettings.telegramChannelUrl || `https://t.me/${systemSettings.telegramHandle.replace('@', '')}`;

  return (
    <div className="w-full bg-gradient-to-r from-blue-950/70 via-indigo-950/70 to-slate-900 border-y sm:border sm:rounded-2xl border-blue-500/30 p-3 sm:p-4 shadow-lg shadow-blue-950/40 relative overflow-hidden">
      {/* Glow highlight */}
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center shrink-0 text-blue-400">
            <Send className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Telegram Payment Verification
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                REQUIRED AFTER DEPOSIT
              </span>
            </div>
            <p className="text-xs text-slate-200 font-medium mt-0.5">
              {systemSettings.announcePaidMessage || "Please message 'I HAVE PAID' on Telegram with your Transaction ID to get verified in 5 mins!"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
          <button
            id="copy-telegram-handle-btn"
            onClick={handleCopyHandle}
            className="flex-1 sm:flex-none px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-700 text-xs font-mono text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400 font-sans font-bold">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>{systemSettings.telegramHandle}</span>
              </>
            )}
          </button>

          <a
            id="open-telegram-btn"
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 transition-transform active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Open Telegram</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>
        </div>
      </div>
    </div>
  );
};
