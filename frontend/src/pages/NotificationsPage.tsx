import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FolderLock,
  Info,
  Trash2,
  Check,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import api from '../services/api';
import { NotificationItem } from '../types';
import { useAuth } from '../context/AuthContext';

export const NotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'all' | 'deadline' | 'status' | 'vault' | 'security' | 'info'>('all');

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get<any>('/api/v1/misc/notifications');
      const list = Array.isArray(res) ? res : (res?.data || res?.notifications || []);
      setNotifications(list);
      setUnreadCount(res?.unread_count || list.filter((n: any) => !n.is_read).length);
    } catch (err) {
      console.error('Failed to load notifications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (notifId: number) => {
    try {
      await api.post(`/api/v1/misc/notifications/${notifId}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notifId ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post('/api/v1/misc/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (notifId: number) => {
    try {
      await api.delete(`/api/v1/misc/notifications/${notifId}`);
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearRead = async () => {
    try {
      await api.delete('/api/v1/misc/notifications');
      setNotifications((prev) => prev.filter((n) => !n.is_read));
    } catch (err) {
      console.error(err);
    }
  };

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'deadline':
        return <Clock className="w-4 h-4 text-rose-500" />;
      case 'status':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'vault':
        return <FolderLock className="w-4 h-4 text-aurora-cyan-dark" />;
      case 'security':
        return <ShieldCheck className="w-4 h-4 text-purple-600" />;
      default:
        return <Info className="w-4 h-4 text-aurora-purple" />;
    }
  };

  const filteredNotifs = notifications.filter((n) => {
    if (activeCategory === 'all') return true;
    return n.type === activeCategory;
  });

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 pt-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-aurora-purple mb-1">
              <Bell className="w-4 h-4" />
              <span>Activity & Alerts</span>
            </div>
            <h1 className="text-3xl font-extrabold text-navy font-display tracking-tight">
              Notifications {unreadCount > 0 && <span className="text-aurora-purple text-xl">({unreadCount} new)</span>}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Stay ahead of official scheme deadlines, application verifications, and document expiry warnings.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="px-3.5 py-2 bg-white text-navy border border-slate-200 hover:border-aurora-purple text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Mark All Read</span>
              </button>
            )}
            <button
              onClick={fetchNotifications}
              className="p-2 bg-white text-slate-500 hover:text-navy rounded-xl border border-slate-200 shadow-xs"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {[
            { key: 'all', label: 'All Alerts' },
            { key: 'deadline', label: 'Deadlines' },
            { key: 'status', label: 'Applications' },
            { key: 'vault', label: 'Vault' },
            { key: 'security', label: 'Security' },
            { key: 'info', label: 'Platform' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap border ${
                activeCategory === tab.key
                  ? 'bg-aurora-purple text-white border-aurora-purple shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}

          {notifications.some((n) => n.is_read) && (
            <button
              onClick={handleClearRead}
              className="ml-auto text-xs text-slate-400 hover:text-rose-600 font-semibold whitespace-nowrap px-2"
            >
              Clear read
            </button>
          )}
        </div>

        {/* Notifications List */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-5 rounded-2xl animate-pulse space-y-2 border border-slate-200">
                <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                <div className="h-3 bg-slate-100 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : filteredNotifs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm">
            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-navy mb-1">
              No notifications in this category
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You are completely caught up. When upcoming deadlines or status changes occur, they will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifs.map((item) => (
              <div
                key={item.id}
                className={`p-4 sm:p-5 rounded-2xl transition border flex items-start gap-4 ${
                  !item.is_read
                    ? 'bg-white border-aurora-purple/40 shadow-md ring-1 ring-aurora-purple/10'
                    : 'bg-white/80 border-slate-200 text-slate-600 shadow-xs'
                }`}
              >
                {/* Category Icon */}
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                  {getCategoryIcon(item.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className={`text-sm font-bold truncate ${!item.is_read ? 'text-navy font-display' : 'text-slate-800'}`}>
                      {item.title}
                    </h3>
                    <span className="text-[10px] text-slate-400 shrink-0 font-medium">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-2.5">
                    {item.message}
                  </p>

                  {/* Deep Link Action */}
                  <div className="flex items-center justify-between">
                    {item.deep_link ? (
                      <Link
                        to={item.deep_link}
                        onClick={() => !item.is_read && handleMarkRead(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-aurora-purple hover:underline"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <div></div>
                    )}

                    <div className="flex items-center gap-2">
                      {!item.is_read && (
                        <button
                          onClick={() => handleMarkRead(item.id)}
                          className="text-[11px] font-semibold text-slate-400 hover:text-navy transition"
                        >
                          Mark as read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 transition"
                        title="Delete notification"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
