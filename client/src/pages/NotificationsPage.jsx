import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Bell, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/memberApi.js';
import { setUnreadNotifications } from '../store/slices/authSlice.js';
import { Button } from '../components/common/Button.jsx';

export function NotificationsPage() {
  const dispatch = useDispatch();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchNotifications();
      setNotifications(data.notifications);
      dispatch(setUnreadNotifications(data.unreadCount || 0));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkOne = async (id) => {
    try {
      await markNotificationAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      dispatch(
        setUnreadNotifications(
          notifications.filter((n) => !n.isRead && n._id !== id).length
        )
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      dispatch(setUnreadNotifications(0));
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-cream-300 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
              Activity Alerts
            </span>
            <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">Notifications</h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleMarkAll}>
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </Button>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-20 rounded-2xl" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-2xl border border-cream-300 bg-white p-12 text-center shadow-card">
            <Bell className="mx-auto h-10 w-10 text-maroon-300" />
            <h2 className="mt-3 font-display text-2xl font-bold text-maroon-900">
              All Caught Up
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              You will be notified here about interests, messages, verification, and membership updates.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 shadow-sm sm:flex-row sm:items-center ${
                  n.isRead
                    ? 'border-cream-300 bg-white'
                    : 'border-gold-300 bg-gold-50/50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-maroon-700" />}
                    <p className="text-sm font-semibold text-maroon-900">{n.title}</p>
                  </div>
                  <p className="mt-0.5 text-xs text-stone-600">{n.body}</p>
                  <p className="mt-1 text-[11px] text-stone-400">
                    {new Date(n.createdAt).toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {n.link && (
                    <Link to={n.link} onClick={() => !n.isRead && handleMarkOne(n._id)}>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </Link>
                  )}
                  {!n.isRead && (
                    <Button variant="ghost" size="sm" onClick={() => handleMarkOne(n._id)}>
                      Mark Read
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
