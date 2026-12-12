import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Check,
  AlertCircle,
  Save,
  Moon,
  Sun,
  Shield,
  Key,
  LogOut,
  Info,
  ChevronDown,
  X,
  CheckCircle2,
  Lock,
  BadgeCheck
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import {
  getCurrentUser,
  updateUserProfile,
  getUserPreferences,
  updateUserPreferences,
  DEFAULT_PREFERENCES
} from '../services/userService';
import { logout } from '../services/authService';
import './Settings.css';

const Settings = () => {
  const navigate = useNavigate();

  // Profile Form State
  const [profile, setProfile] = useState({
    fullName: '',
    email: '',
    avatar: 'U',
    id: '',
  });
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Preferences State
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [prefsSuccess, setPrefsSuccess] = useState('');
  const [prefsError, setPrefsError] = useState('');
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);

  // Modal States
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Load user data and preferences on mount
  useEffect(() => {
    let isMounted = true;

    getCurrentUser().then((userData) => {
      if (isMounted && userData) {
        setProfile({
          fullName: userData.fullName || userData.name || '',
          email: userData.email || '',
          avatar: userData.avatar || 'U',
          id: userData.id || 'usr-001',
        });
      }
    });

    getUserPreferences().then((prefs) => {
      if (isMounted && prefs) {
        setPreferences(prefs);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // ─── Profile Handlers ────────────────────────────────────────────────────────
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (!profile.fullName.trim()) {
      setProfileError('Full Name cannot be empty.');
      return;
    }

    if (!profile.email.trim()) {
      setProfileError('Email Address cannot be empty.');
      return;
    }

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(profile.email.trim())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    setIsSavingProfile(true);
    try {
      const updated = await updateUserProfile({
        fullName: profile.fullName,
        email: profile.email,
      });

      setProfile((prev) => ({
        ...prev,
        fullName: updated.fullName,
        email: updated.email,
        avatar: updated.avatar,
      }));

      setProfileSuccess('Profile updated successfully! (Saved to demo session)');
      setTimeout(() => setProfileSuccess(''), 4000);
    } catch (err) {
      console.error(err);
      setProfileError('An error occurred while updating profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // ─── Preferences Handlers ────────────────────────────────────────────────────
  const handleThemeSelect = (theme) => {
    setPreferences((prev) => ({ ...prev, theme }));
    // Immediately apply theme for instant user feedback
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  const handlePreferencesSubmit = async (e) => {
    e.preventDefault();
    setPrefsSuccess('');
    setPrefsError('');
    setIsSavingPrefs(true);

    try {
      await updateUserPreferences(preferences);
      setPrefsSuccess('Preferences saved successfully!');
      setTimeout(() => setPrefsSuccess(''), 4000);
    } catch (err) {
      console.error(err);
      setPrefsError('Failed to save preferences.');
    } finally {
      setIsSavingPrefs(false);
    }
  };

  // ─── Password Modal Handlers ─────────────────────────────────────────────────
  const handleOpenPasswordModal = () => {
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    setPasswordNotice('');
    setIsPasswordModalOpen(true);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    // Prompt requirement: "If backend does not support password changes yet, show a clear message that the feature will be available once authentication integration is complete. Do not claim success."
    setPasswordNotice(
      'Password update feature is currently in development. It will become active once backend authentication services are fully integrated.'
    );
  };

  // ─── Logout Handlers ─────────────────────────────────────────────────────────
  const handleConfirmLogout = async () => {
    try {
      await logout();
      setIsLogoutModalOpen(false);
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="settings-layout">
      <Sidebar />

      <main className="settings-main">
        {/* Page Header */}
        <header className="settings-header">
          <div className="header-titles">
            <h1>Settings</h1>
            <p>Manage your profile information, application preferences, and security settings.</p>
          </div>
        </header>

        <div className="settings-content">
          {/* ─── SECTION 1: Profile Information ──────────────────────────────────── */}
          <section className="card settings-card">
            <div className="card-top-header">
              <div className="card-top-icon icon-profile">
                <User size={20} />
              </div>
              <div>
                <h2 className="card-heading">Profile Information</h2>
                <p className="card-subheading">
                  Update your personal details and how your identity appears across MoneyMap.
                </p>
              </div>
            </div>

            {/* Profile Overview Banner */}
            <div className="profile-identity-strip">
              <div className="profile-avatar-large">
                {profile.avatar}
              </div>
              <div className="profile-identity-meta">
                <div className="profile-name-row">
                  <span className="profile-display-name">{profile.fullName || 'User'}</span>
                  <span className="verified-badge">
                    <BadgeCheck size={14} /> Active Account
                  </span>
                </div>
                <span className="profile-display-email">{profile.email || 'user@example.com'}</span>
                <span className="profile-account-id">ID: {profile.id || 'usr-001'}</span>
              </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleProfileSubmit} className="settings-form">
              {profileSuccess && (
                <div className="alert alert-success">
                  <CheckCircle2 size={16} />
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className="alert alert-error">
                  <AlertCircle size={16} />
                  <span>{profileError}</span>
                </div>
              )}

              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="fullName">Full Name</label>
                  <div className="input-with-icon">
                    <User size={16} className="input-icon" />
                    <input
                      id="fullName"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Sarthak Joshi"
                      value={profile.fullName}
                      onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="email">Email Address</label>
                  <div className="input-with-icon">
                    <Mail size={16} className="input-icon" />
                    <input
                      id="email"
                      type="email"
                      className="form-input"
                      placeholder="e.g. sarthak@email.com"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="info-banner">
                <Info size={16} className="info-icon" />
                <p>
                  <strong>Frontend Demo Phase:</strong> Changes update your active UI and local storage. No live database writes occur until backend endpoints are connected.
                </p>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingProfile}
                >
                  <Save size={16} />
                  <span>{isSavingProfile ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* ─── SECTION 2: Preferences ─────────────────────────────────────────── */}
          <section className="card settings-card">
            <div className="card-top-header">
              <div className="card-top-icon icon-prefs">
                <Sun size={20} />
              </div>
              <div>
                <h2 className="card-heading">Preferences</h2>
                <p className="card-subheading">
                  Customize your currency, regional date display, and visual theme.
                </p>
              </div>
            </div>

            <form onSubmit={handlePreferencesSubmit} className="settings-form">
              {prefsSuccess && (
                <div className="alert alert-success">
                  <CheckCircle2 size={16} />
                  <span>{prefsSuccess}</span>
                </div>
              )}

              {prefsError && (
                <div className="alert alert-error">
                  <AlertCircle size={16} />
                  <span>{prefsError}</span>
                </div>
              )}

              <div className="form-grid">
                {/* A. Currency */}
                <div className="form-field">
                  <label htmlFor="currencySelect">Currency</label>
                  <div className="select-wrapper">
                    <select
                      id="currencySelect"
                      className="form-select"
                      value={preferences.currency}
                      onChange={(e) =>
                        setPreferences({ ...preferences, currency: e.target.value })
                      }
                    >
                      <option value="INR">Indian Rupee (INR ₹) — Default</option>
                      <option value="USD" disabled>
                        US Dollar (USD $) — (Coming Soon)
                      </option>
                      <option value="EUR" disabled>
                        Euro (EUR €) — (Coming Soon)
                      </option>
                      <option value="GBP" disabled>
                        British Pound (GBP £) — (Coming Soon)
                      </option>
                    </select>
                    <ChevronDown size={16} className="select-chevron" />
                  </div>
                  <span className="field-hint">
                    Active base currency is INR ₹. Multi-currency conversion will be supported in future backend releases.
                  </span>
                </div>

                {/* B. Date Format */}
                <div className="form-field">
                  <label htmlFor="dateFormatSelect">Date Format</label>
                  <div className="select-wrapper">
                    <select
                      id="dateFormatSelect"
                      className="form-select"
                      value={preferences.dateFormat}
                      onChange={(e) =>
                        setPreferences({ ...preferences, dateFormat: e.target.value })
                      }
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 15/10/2026) — Default</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 10/15/2026)</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-10-15)</option>
                    </select>
                    <ChevronDown size={16} className="select-chevron" />
                  </div>
                  <span className="field-hint">
                    Preferred format for transaction timestamps and analytics charts.
                  </span>
                </div>
              </div>

              {/* C. Theme */}
              <div className="theme-selection-area">
                <label className="theme-group-label">Theme</label>
                <div className="theme-options-grid">
                  <div
                    className={`theme-card ${preferences.theme === 'light' ? 'selected' : ''}`}
                    onClick={() => handleThemeSelect('light')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleThemeSelect('light')}
                  >
                    <div className="theme-preview-box light-preview">
                      <Sun size={24} className="theme-icon light-icon" />
                    </div>
                    <div className="theme-card-info">
                      <div className="theme-title-row">
                        <span className="theme-name">Light</span>
                        {preferences.theme === 'light' && (
                          <span className="theme-check">
                            <Check size={14} />
                          </span>
                        )}
                      </div>
                      <span className="theme-description">Clean, crisp, high-clarity interface</span>
                    </div>
                  </div>

                  <div
                    className={`theme-card ${preferences.theme === 'dark' ? 'selected' : ''}`}
                    onClick={() => handleThemeSelect('dark')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && handleThemeSelect('dark')}
                  >
                    <div className="theme-preview-box dark-preview">
                      <Moon size={24} className="theme-icon dark-icon" />
                    </div>
                    <div className="theme-card-info">
                      <div className="theme-title-row">
                        <span className="theme-name">Dark</span>
                        {preferences.theme === 'dark' && (
                          <span className="theme-check">
                            <Check size={14} />
                          </span>
                        )}
                      </div>
                      <span className="theme-description">Comfortable contrast for low-light use</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSavingPrefs}
                >
                  <Save size={16} />
                  <span>{isSavingPrefs ? 'Saving...' : 'Save Preferences'}</span>
                </button>
              </div>
            </form>
          </section>

          {/* ─── SECTION 3: Account & Security ──────────────────────────────────── */}
          <section className="card settings-card">
            <div className="card-top-header">
              <div className="card-top-icon icon-security">
                <Shield size={20} />
              </div>
              <div>
                <h2 className="card-heading">Account & Security</h2>
                <p className="card-subheading">
                  Review your authentication status and manage credentials.
                </p>
              </div>
            </div>

            <div className="security-rows-list">
              {/* Account Status Row */}
              <div className="security-item-row">
                <div className="security-item-info">
                  <span className="security-item-title">Account Status</span>
                  <span className="security-item-subtext">
                    Your MoneyMap profile is currently verified and in good standing.
                  </span>
                </div>
                <div className="security-item-action">
                  <span className="status-badge status-active">
                    <span className="status-dot" /> Active
                  </span>
                </div>
              </div>

              {/* Password Row */}
              <div className="security-item-row">
                <div className="security-item-info">
                  <span className="security-item-title">Password</span>
                  <span className="security-item-subtext">
                    Ensure your account is protected with a secure password.
                  </span>
                </div>
                <div className="security-item-action">
                  <button
                    type="button"
                    className="btn btn-secondary-action"
                    onClick={handleOpenPasswordModal}
                  >
                    <Key size={15} />
                    <span>Change Password</span>
                  </button>
                </div>
              </div>

              {/* Log Out Row */}
              <div className="security-item-row danger-zone-row">
                <div className="security-item-info">
                  <span className="security-item-title danger-title">Log Out</span>
                  <span className="security-item-subtext">
                    End your active session on this browser. All data will remain securely intact.
                  </span>
                </div>
                <div className="security-item-action">
                  <button
                    type="button"
                    className="btn btn-danger-action"
                    onClick={() => setIsLogoutModalOpen(true)}
                  >
                    <LogOut size={15} />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* ─── MODAL: Change Password ───────────────────────────────────────────── */}
      {isPasswordModalOpen && (
        <div className="modal-overlay" onClick={() => setIsPasswordModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-with-icon">
                <Lock size={18} className="modal-icon-purple" />
                <h2>Change Password</h2>
              </div>
              <button
                className="close-btn"
                onClick={() => setIsPasswordModalOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handlePasswordSubmit}>
              <div className="modal-body">
                {passwordNotice ? (
                  <div className="modal-alert-info">
                    <Info size={18} />
                    <p>{passwordNotice}</p>
                  </div>
                ) : (
                  <>
                    <p className="modal-hint-text">
                      Enter your current password and choose a new secure password.
                    </p>

                    <div className="form-group">
                      <label htmlFor="currentPassword">Current Password</label>
                      <input
                        id="currentPassword"
                        type="password"
                        className="form-control"
                        placeholder="••••••••"
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            currentPassword: e.target.value,
                          })
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="newPassword">New Password</label>
                      <input
                        id="newPassword"
                        type="password"
                        className="form-control"
                        placeholder="••••••••"
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            newPassword: e.target.value,
                          })
                        }
                        required
                        minLength={8}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirm New Password</label>
                      <input
                        id="confirmPassword"
                        type="password"
                        className="form-control"
                        placeholder="••••••••"
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm({
                            ...passwordForm,
                            confirmPassword: e.target.value,
                          })
                        }
                        required
                        minLength={8}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsPasswordModalOpen(false)}
                >
                  {passwordNotice ? 'Close' : 'Cancel'}
                </button>
                {!passwordNotice && (
                  <button type="submit" className="btn btn-primary">
                    Update Password
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL: Logout Confirmation ───────────────────────────────────────── */}
      {isLogoutModalOpen && (
        <div className="modal-overlay" onClick={() => setIsLogoutModalOpen(false)}>
          <div className="modal-content modal-content-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-with-icon text-danger">
                <LogOut size={18} />
                <h2>Confirm Logout</h2>
              </div>
              <button
                className="close-btn"
                onClick={() => setIsLogoutModalOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-confirm-text">
                Are you sure you want to log out of MoneyMap? Your saved transactions, categories, and budgets will remain safe.
              </p>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setIsLogoutModalOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger-action"
                onClick={handleConfirmLogout}
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
