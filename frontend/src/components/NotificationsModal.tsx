import React from 'react';
import { AppNotification } from '../types';
import { Bell, CheckCircle2, Clock, ShoppingBag, Tag, X, Volume2 } from 'lucide-react';
import { speakText } from '../utils/speech';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  language: 'hi' | 'en';
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  language
}) => {
  if (!isOpen) return null;
  const isHi = language === 'hi';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
      <div className="bg-white/95 backdrop-blur-md w-full max-w-lg rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200/80 overflow-hidden max-h-[80vh] flex flex-col">
        <div className="bg-slate-900/95 backdrop-blur-sm text-white px-6 py-4 flex items-center justify-between border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center">
              <Bell className="w-4 h-4 text-teal-300" />
            </div>
            <h3 className="text-base font-bold text-white">{isHi ? 'सूचना केंद्र (Notifications)' : 'Notification Center'}</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-500">
              {isHi ? 'कोई नई सूचना नहीं है।' : 'No notifications.'}
            </div>
          ) : (
            notifications.map(n => (
              <div
                key={n.id}
                onClick={() => onMarkAsRead(n.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-3 shadow-xs ${
                  n.read
                    ? 'bg-slate-50/70 backdrop-blur-xs border-slate-200/70 text-slate-600 hover:bg-slate-100/70'
                    : 'bg-teal-50/80 backdrop-blur-xs border-teal-300/80 text-slate-900 font-medium ring-1 ring-teal-500/20 hover:bg-teal-50/90'
                }`}
              >
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{isHi ? n.titleHi || n.title : n.title}</span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-teal-600 animate-pulse shrink-0" />
                    )}
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">{isHi ? n.messageHi || n.message : n.message}</p>
                  <span className="text-[10px] text-slate-400 block pt-0.5">{n.timestamp}</span>
                </div>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    speakText(isHi ? n.messageHi || n.message : n.message, isHi ? 'hi' : 'en');
                  }}
                  className="p-1.5 text-slate-400 hover:text-teal-700 hover:bg-slate-200/60 rounded-lg shrink-0 cursor-pointer"
                  title="Read aloud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="bg-slate-50/90 backdrop-blur-sm border-t border-slate-200/80 px-6 py-3.5 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 rounded-xl cursor-pointer transition-colors"
          >
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
