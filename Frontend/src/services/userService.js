/**
 * User Service
 * 
 * Manages user profile information and authentication state.
 * Currently returns mock user data from src/data/mockUser.js with localStorage persistence
 * for demo and frontend editing functionality.
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - GET /api/user/profile (or /api/auth/me)
 * - PUT /api/user/profile (update name, email, etc.)
 * - User authentication session handling (JWT / cookies)
 */

import { mockUser } from '../data/mockUser';

const USER_STORAGE_KEY = 'moneymap_user_profile';
const PREFS_STORAGE_KEY = 'moneymap_user_preferences';

export const DEFAULT_PREFERENCES = {
  currency: 'INR',
  dateFormat: 'DD/MM/YYYY',
};

/**
 * Returns stored user profile from localStorage or defaults to mockUser.
 * 
 * @returns {typeof mockUser}
 */
export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('moneymap_user');
    
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Failed to parse stored user :', err);
  }
  return null;
};

/**
 * Returns the currently signed-in user's profile.
 * 
 * @returns {Promise<typeof mockUser>}
 */
export const getCurrentUser = async () => {
  return Promise.resolve(getStoredUser());
};

/**
 * Updates user profile locally and broadcasts changes.
 * 
 * @param {Partial<typeof mockUser>} updates
 * @returns {Promise<typeof mockUser>}
 */
export const updateUserProfile = async (updates) => {
  const current = getStoredUser();
  const fullName = updates.fullName !== undefined ? updates.fullName.trim() : current.fullName;
  const email = updates.email !== undefined ? updates.email.trim() : current.email;

  // Generate initials for avatar from full name
  const initials = fullName
    ? fullName
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : current.avatar || 'U';

  const updated = {
    ...current,
    fullName,
    name: fullName.split(' ')[0] || current.name,
    email,
    avatar: initials || current.avatar,
  };

  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save user profile to localStorage:', err);
  }

  // Dispatch custom event so Sidebar and other components update immediately
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('moneymap:user_updated', { detail: updated }));
  }

  return Promise.resolve(updated);
};

/**
 * Retrieves user preferences (currency, date format).
 * 
 * @returns {Promise<typeof DEFAULT_PREFERENCES>}
 */
export const getUserPreferences = async () => {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const { theme: _ignoredTheme, ...storedPrefs } = JSON.parse(raw);
      return Promise.resolve({ ...DEFAULT_PREFERENCES, ...storedPrefs });
    }
  } catch (err) {
    console.warn('Failed to read user preferences from localStorage:', err);
  }
  return Promise.resolve({ ...DEFAULT_PREFERENCES });
};

/**
 * Updates and persists user preferences.
 * 
 * @param {Partial<typeof DEFAULT_PREFERENCES>} newPrefs
 * @returns {Promise<typeof DEFAULT_PREFERENCES>}
 */
export const updateUserPreferences = async (newPrefs) => {
  try {
    const current = await getUserPreferences();
    const { theme: _ignoredTheme, ...cleanNewPrefs } = newPrefs || {};
    const updated = { ...current, ...cleanNewPrefs };
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(updated));

    if (typeof document !== 'undefined') {
      document.documentElement.removeAttribute('data-theme');
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('moneymap:preferences_updated', { detail: updated })
      );
    }

    return Promise.resolve(updated);
  } catch (err) {
    console.warn('Failed to save user preferences:', err);
    const { theme: _ignoredTheme, ...cleanNewPrefs } = newPrefs || {};
    return Promise.resolve({ ...DEFAULT_PREFERENCES, ...cleanNewPrefs });
  }
};

export default {
  getCurrentUser,
  getStoredUser,
  updateUserProfile,
  getUserPreferences,
  updateUserPreferences,
  DEFAULT_PREFERENCES,
};
