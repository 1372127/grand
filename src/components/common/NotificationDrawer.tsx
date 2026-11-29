import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Bell,
  Sparkles,
  ArrowUpRight,
  Clock,
  Send,
  CheckCheck,
  Check
} from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const {
    notifications,
    currentUser,
    isAdmin,
    markNotificationRead,
    markAllNotificationsRead,
    requestPushPermission
  } = useApp();
  const [pushStatus, setPushStatus] = useState<'idle' | 'granted' | 'denied'>('idle');

  if (!isOpen) return null;

  const userNotifs = notifications.filter(n => {
    if (isAdmin) {
      return n.userId === 'admin' || n.userId === 'all' || (currentUser && n.userId === currentUser.id);
    }
    if (n.userId === 'admin' || n.userId === 'admin-master' || n.userId === 'admin-master-root') {
      return false;
    }
    if (n.userId === 'all') return true;
    if (currentUser && n.userId === currentUser.id) return true;
    return false;
  });

  const unreadCount = userNotifs.filter(n => !n.read).length;

  const handleEnablePush = async () => {
    const granted = await requestPushPermission();
    setPushStatus(granted ? 'granted' : 'denied');
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'claim':
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
      case 'deposit':
        return <ArrowUpRight className="w-4 h-4 text-amber-400" />;
      case 'referral':
        return <Sparkles className="w-4 h-4 text-slate-300" />;
      case 'system':
        return <Send className="w-4 h-4 text-amber-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-300" />;
    }
  };

  const formatTimestamp = (ts: number) => {
    const diffMin = Math.floor((Date.now() - ts) / 60000);
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHours = Math.floor(diffMin / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div
        className="w-full max-w-md bg-[#111620] border-l border-white/[0.08] h-full flex flex-col shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between bg-[#0C1018]">
          <div>
            <h3 className="font-bold text-white text-sm font-display">Notifications</h3>
            <p className="text-xs text-slate-400">
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                id="drawer-mark-all-read-top"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-amber-400 hover:text-amber-300 px-2.5 py-1 rounded-md hover:bg-white/[0.05] transition-colors"
              >
                Mark Read
              </button>
            )}
            <button
              id="close-notifications-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#161C28] text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Alert opt-in */}
        <div className="px-5 py-3 bg-[#090C11] border-b border-white/[0.08] flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="font-semibold text-white block">24-Hour Claim Alerts</span>
            <span className="text-slate-400">Receive browser notifications when rewards unlock.</span>
          </div>
          <button
            id="enable-push-permission-btn"
            onClick={handleEnablePush}
            className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-[#090C11] font-bold text-xs shrink-0 transition-colors"
          >
            {pushStatus === 'granted' ? 'Enabled' : 'Enable'}
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto divide-y divide-white/[0.06]">
          {userNotifs.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <Bell className="w-6 h-6 text-slate-600 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-300">No notifications yet</p>
              <p className="text-xs text-slate-500 mt-1">Updates on deposits, claims, and team activity will appear here.</p>
            </div>
          ) : (
            userNotifs.map(notif => (
              <div
                key={notif.id}
                onClick={() => markNotificationRead(notif.id)}
                className={`px-5 py-4 transition-colors cursor-pointer ${
                  notif.read
                    ? 'bg-transparent text-slate-400 hover:bg-[#161C28]'
                    : 'bg-[#161C28]/60 text-slate-100 hover:bg-[#161C28]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#090C11] border border-white/[0.08] shrink-0 mt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className={`text-xs font-semibold truncate ${notif.read ? 'text-slate-300' : 'text-amber-400'}`}>
                        {notif.title}
                      </h4>
                      {!notif.read && <span className="text-[10px] font-semibold text-amber-400 shrink-0">New</span>}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed mb-2">{notif.message}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTimestamp(notif.createdAt)}</span>
                      </span>
                      {notif.read ? (
                        <span className="flex items-center gap-1">
                          <Check className="w-3 h-3" /> Read
                        </span>
                      ) : (
                        <span className="text-slate-300">Click to mark read</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {userNotifs.length > 0 && (
          <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0C1018] flex items-center justify-between">
            <button
              id="mark-all-read-btn"
              onClick={markAllNotificationsRead}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1.5 py-1 transition-colors"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark all as read</span>
            </button>
            <button
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-white px-3 py-1.5 font-medium"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
