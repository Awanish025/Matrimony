import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, Lock, Shield, Trash2, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  changeUserPassword,
  deleteUserAccount,
  updateNotificationPrefs,
} from '../services/authApi.js';
import {
  fetchBlockedMembers,
  fetchMyProfile,
  unblockMember,
  updateMyPrivacy,
} from '../services/memberApi.js';
import {
  clearSessionState,
  setAuthProfile,
  setAuthToken,
  setAuthUser,
} from '../store/slices/authSlice.js';
import { Button } from '../components/common/Button.jsx';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Select.jsx';
import { ConfirmDialog } from '../components/common/ConfirmDialog.jsx';

export function AccountSettingsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    contactVisibility: 'accepted_only',
    showProfileViews: true,
  });
  const [notifPrefs, setNotifPrefs] = useState({
    emailOnInterest: true,
    emailOnMessage: true,
    inAppProfileViews: true,
  });
  const [blocked, setBlocked] = useState([]);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  useEffect(() => {
    fetchMyProfile()
      .then((p) => {
        if (p?.privacySettings) {
          setPrivacy({
            profileVisible: p.privacySettings.profileVisible !== false,
            contactVisibility: p.privacySettings.contactVisibility || 'accepted_only',
            showProfileViews: p.privacySettings.showProfileViews !== false,
          });
        }
      })
      .catch(() => {});

    fetchBlockedMembers()
      .then(setBlocked)
      .catch(() => {});

    if (user?.notificationPreferences) {
      setNotifPrefs({
        emailOnInterest: user.notificationPreferences.emailOnInterest !== false,
        emailOnMessage: user.notificationPreferences.emailOnMessage !== false,
        inAppProfileViews: user.notificationPreferences.inAppProfileViews !== false,
      });
    }
  }, [user]);

  const savePrivacy = async (e) => {
    e.preventDefault();
    try {
      const updated = await updateMyPrivacy(privacy);
      dispatch(setAuthProfile(updated));
      toast.success('Privacy settings updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const saveNotifications = async (e) => {
    e.preventDefault();
    try {
      const res = await updateNotificationPrefs(notifPrefs);
      dispatch(setAuthUser(res.user));
      toast.success('Notification preferences updated.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      const res = await changeUserPassword(passwords);
      dispatch(setAuthToken(res.token));
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password changed securely.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUnblock = async (targetUserId) => {
    try {
      const res = await unblockMember(targetUserId);
      toast.success(res.message);
      setBlocked((prev) => prev.filter((b) => b.blockedUserId !== targetUserId));
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUserAccount(deletePassword);
      dispatch(clearSessionState());
      toast.success('Your account has been deleted.');
      navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setDeleteConfirmOpen(false);
    }
  };

  return (
    <section className="bg-cream-50 py-10 sm:py-14">
      <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-700">
            Account & Privacy Controls
          </span>
          <h1 className="mt-1 font-display text-3xl font-bold text-maroon-900">
            Settings & Security
          </h1>
        </div>

        {/* Privacy Controls */}
        <form
          onSubmit={savePrivacy}
          className="space-y-4 rounded-2xl border border-cream-300 bg-white p-6 shadow-card"
        >
          <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <Shield className="h-5 w-5 text-gold-700" />
            Profile & Contact Privacy
          </div>
          <label className="flex items-center justify-between rounded-xl border border-cream-200 p-3.5 text-sm">
            <span>Show my profile in community search & recommendations</span>
            <input
              type="checkbox"
              checked={privacy.profileVisible}
              onChange={(e) =>
                setPrivacy((p) => ({ ...p, profileVisible: e.target.checked }))
              }
              className="h-4 w-4 accent-maroon-800"
            />
          </label>
          <Select
            label="Contact Number & Email Visibility"
            value={privacy.contactVisibility}
            onChange={(e) =>
              setPrivacy((p) => ({ ...p, contactVisibility: e.target.value }))
            }
            options={[
              {
                value: 'accepted_only',
                label: 'Unlock only after mutually accepted interest (Recommended)',
              },
              {
                value: 'private',
                label: 'Always keep private (Communicate via in-app chat only)',
              },
            ]}
          />
          <label className="flex items-center justify-between rounded-xl border border-cream-200 p-3.5 text-sm">
            <span>Notify other members when I view their profile</span>
            <input
              type="checkbox"
              checked={privacy.showProfileViews}
              onChange={(e) =>
                setPrivacy((p) => ({ ...p, showProfileViews: e.target.checked }))
              }
              className="h-4 w-4 accent-maroon-800"
            />
          </label>
          <Button type="submit" variant="primary" size="sm">
            Save Privacy Settings
          </Button>
        </form>

        {/* Notification Preferences */}
        <form
          onSubmit={saveNotifications}
          className="space-y-3 rounded-2xl border border-cream-300 bg-white p-6 shadow-card"
        >
          <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <Bell className="h-5 w-5 text-gold-700" />
            Notification Preferences
          </div>
          <label className="flex items-center justify-between rounded-xl border border-cream-200 p-3 text-sm">
            <span>Email alerts on new interest & acceptance</span>
            <input
              type="checkbox"
              checked={notifPrefs.emailOnInterest}
              onChange={(e) =>
                setNotifPrefs((p) => ({ ...p, emailOnInterest: e.target.checked }))
              }
              className="h-4 w-4 accent-maroon-800"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-cream-200 p-3 text-sm">
            <span>Receive profile view notifications</span>
            <input
              type="checkbox"
              checked={notifPrefs.inAppProfileViews}
              onChange={(e) =>
                setNotifPrefs((p) => ({ ...p, inAppProfileViews: e.target.checked }))
              }
              className="h-4 w-4 accent-maroon-800"
            />
          </label>
          <Button type="submit" variant="outline" size="sm">
            Save Notification Preferences
          </Button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-4 rounded-2xl border border-cream-300 bg-white p-6 shadow-card"
        >
          <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <Lock className="h-5 w-5 text-gold-700" />
            Change Password
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Current Password"
              type="password"
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
              }
              required
            />
            <Input
              label="New Password"
              type="password"
              minLength={8}
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, newPassword: e.target.value }))
              }
              required
            />
          </div>
          <Button type="submit" variant="outline" size="sm">
            Update Password
          </Button>
        </form>

        {/* Blocked Users */}
        <div className="rounded-2xl border border-cream-300 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-maroon-900">
            <UserX className="h-5 w-5 text-gold-700" />
            Blocked Members ({blocked.length})
          </div>
          {blocked.length === 0 ? (
            <p className="mt-2 text-sm text-stone-500">You have not blocked any members.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {blocked.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-cream-200 p-3 text-sm"
                >
                  <span>
                    {b.profile?.displayName || 'Member'} ({b.profile?.profileCode || b.blockedUserId})
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUnblock(b.blockedUserId)}
                  >
                    Unblock
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Deletion */}
        <div className="rounded-2xl border border-red-200 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-red-900">
            <Trash2 className="h-5 w-5 text-red-700" />
            Delete Account
          </div>
          <p className="mt-1 text-sm text-stone-600">
            Permanently deactivate your account, hide your matrimonial profile, and revoke all active sessions.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-72">
              <Input
                label="Confirm Password"
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>
            <Button
              variant="outline"
              className="border-red-300 text-red-700 hover:bg-red-50"
              disabled={!deletePassword}
              onClick={() => setDeleteConfirmOpen(true)}
            >
              Delete My Account
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
        title="Confirm Account Deletion"
        description="This action cannot be undone. Your profile will be hidden immediately and all active tokens will be invalidated."
        confirmLabel="Yes, Delete Account"
      />
    </section>
  );
}
