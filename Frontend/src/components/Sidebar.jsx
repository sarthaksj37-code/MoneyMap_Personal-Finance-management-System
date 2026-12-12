import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ReceiptText,
  BarChart3,
  Target,
  Users,
  Settings,
  LogOut,
  AlertTriangle,
  X
} from 'lucide-react';

import { getStoredUser } from '../services/userService';
import { logout } from '../services/authService';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, colorClass: 'icon-primary' },
  { to: '/expenses', label: 'Expenses', Icon: ReceiptText, colorClass: 'icon-success' },
  { to: '/analytics', label: 'Analytics', Icon: BarChart3, colorClass: 'icon-info' },
  { to: '/budget', label: 'Budget', Icon: Target, colorClass: 'icon-warning' },
  { to: '/splits', label: 'Split & Friends', Icon: Users, colorClass: 'icon-purple' },
];

const BOTTOM_ITEMS = [
  { to: '/settings', label: 'Settings', Icon: Settings, colorClass: 'icon-muted' },
];

const Sidebar = () => {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Sync state when profile is updated in Settings
  useEffect(() => {
    const handleUserUpdate = (e) => {
      if (e.detail) {
        setCurrentUser(e.detail);
      }
    };
    window.addEventListener('moneymap:user_updated', handleUserUpdate);
    return () => window.removeEventListener('moneymap:user_updated', handleUserUpdate);
  }, []);

  const handleConfirmLogout = async () => {
    try {
      await logout();
      setShowLogoutModal(false);
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <>
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">M</div>
          <span className="logo-text">MoneyMap</span>
        </div>

        {/* Main navigation */}
        <nav className="sidebar-nav" aria-label="Main navigation">
          <ul className="nav-group">
            {NAV_ITEMS.map(({ to, label, Icon, colorClass }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} className={`nav-icon ${colorClass}`} />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>

          {/* Bottom navigation */}
          <ul className="nav-group bottom-group">
            {BOTTOM_ITEMS.map(({ to, label, Icon, colorClass }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                  <Icon size={18} className={`nav-icon ${colorClass}`} />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
            <li>
              <button
                className="nav-item logout-btn"
                aria-label="Logout"
                onClick={() => setShowLogoutModal(true)}
              >
                <LogOut size={18} className="nav-icon icon-danger" />
                <span className="icon-danger">Logout</span>
              </button>
            </li>
          </ul>
        </nav>

        {/* User profile */}
        <div className="sidebar-user">
          <div className="user-avatar">
            {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <span className="user-name">{currentUser?.name || 'Guest'}</span>
            <span className="user-email">{currentUser?.email || ''}</span>
          </div>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="sidebar-modal-overlay" onClick={() => setShowLogoutModal(false)}>
          <div className="sidebar-modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="sidebar-modal-header">
              <div className="sidebar-modal-icon-wrap">
                <AlertTriangle size={22} className="warning-icon" />
              </div>
              <button
                className="sidebar-modal-close"
                onClick={() => setShowLogoutModal(false)}
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>
            <div className="sidebar-modal-body">
              <h3 className="sidebar-modal-title">Log Out Confirmation</h3>
              <p className="sidebar-modal-desc">
                Are you sure you want to log out of your MoneyMap session? You will be redirected to the sign-in page.
              </p>
            </div>
            <div className="sidebar-modal-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-confirm-logout"
                onClick={handleConfirmLogout}
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
