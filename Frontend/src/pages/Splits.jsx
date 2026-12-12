import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  Heart,
  Check,
  CheckCircle2,
  AlertCircle,
  X,
  ChevronDown,
  Utensils,
  Car,
  ShoppingCart,
  Home,
  Film,
  Package,
  Calendar,
  Wallet,
  ArrowRight
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import {
  getFriends,
  addFriend,
  getSplits,
  createSplit,
  getSplitUserStatus,
  settleSplitDebt,
  settleFriendBalance,
  calculateSummaryMetrics,
  calculateSingleFriendBalance
} from '../services/splitFriendsService';
import { getCurrentUser } from '../services/userService';
import { formatCurrency } from '../utils/formatCurrency';
import './Splits.css';

/**
 * Resolves icon component based on split category
 */
const renderCategoryIcon = (category) => {
  switch (category) {
    case 'food':
      return <Utensils size={18} />;
    case 'transport':
      return <Car size={18} />;
    case 'groceries':
      return <ShoppingCart size={18} />;
    case 'supplies':
      return <Home size={18} />;
    case 'entertainment':
      return <Film size={18} />;
    default:
      return <Package size={18} />;
  }
};

const Splits = () => {
  // Navigation & Data States
  const [activeTab, setActiveTab] = useState('splits'); // 'splits' | 'friends'
  const [splits, setSplits] = useState([]);
  const [friends, setFriends] = useState([]);
  const [currentUser, setCurrentUser] = useState({ id: 'user', name: 'Sarthak Joshi' });
  const [filterStatus, setFilterStatus] = useState('all'); // 'all' | 'owed' | 'owe' | 'settled'
  const [searchQuery, setSearchQuery] = useState('');

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState(null);

  // Modal States
  const [isCreateSplitOpen, setIsCreateSplitOpen] = useState(false);
  const [isAddFriendOpen, setIsAddFriendOpen] = useState(false);
  const [viewingSplit, setViewingSplit] = useState(null);
  const [viewingFriendSplits, setViewingFriendSplits] = useState(null);
  const [settlementTarget, setSettlementTarget] = useState(null); // { type: 'split' | 'friend', id, title, amount, name }

  // Form States
  const [splitForm, setSplitForm] = useState({
    title: '',
    totalAmount: '',
    date: 'Sep 24',
    category: 'food',
    paidBy: 'user',
    participants: ['user'],
  });
  const [splitFormError, setSplitFormError] = useState('');

  const [friendForm, setFriendForm] = useState({
    name: '',
    email: '',
  });
  const [friendFormError, setFriendFormError] = useState('');

  // Initial Data Fetch
  useEffect(() => {
    let isMounted = true;

    getCurrentUser().then((usr) => {
      if (isMounted && usr) {
        setCurrentUser(usr);
      }
    });

    const loadedFriends = getFriends();
    const loadedSplits = getSplits();
    setFriends(loadedFriends);
    setSplits(loadedSplits);

    return () => {
      isMounted = false;
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // ─── Computed Metrics ────────────────────────────────────────────────────────
  const summaryMetrics = useMemo(() => {
    return calculateSummaryMetrics(splits);
  }, [splits]);

  // Map of friend ID to friend object
  const friendsMap = useMemo(() => {
    const map = {
      user: {
        id: 'user',
        name: currentUser.fullName || currentUser.name || 'You',
        initial: 'You',
        color: '#6B46FF',
      },
    };
    friends.forEach((f) => {
      map[f.id] = f;
    });
    return map;
  }, [friends, currentUser]);

  // Friend Balances list for Friends Tab
  const friendBalances = useMemo(() => {
    return friends.map((f) => {
      const balanceInfo = calculateSingleFriendBalance(f.id, splits);
      return {
        ...f,
        ...balanceInfo,
      };
    });
  }, [friends, splits]);

  // Filtered splits
  const filteredSplits = useMemo(() => {
    return splits.filter((s) => {
      const status = getSplitUserStatus(s);
      if (filterStatus === 'owed') return status.type === 'owed_to_you';
      if (filterStatus === 'owe') return status.type === 'you_owe';
      if (filterStatus === 'settled') return status.type === 'settled';
      return true;
    });
  }, [splits, filterStatus]);

  // Filtered friends based on search query
  const filteredFriends = useMemo(() => {
    if (!searchQuery.trim()) return friendBalances;
    const query = searchQuery.toLowerCase().trim();
    return friendBalances.filter(
      (f) =>
        f.name.toLowerCase().includes(query) ||
        f.email.toLowerCase().includes(query)
    );
  }, [friendBalances, searchQuery]);

  // ─── Modal Handlers ──────────────────────────────────────────────────────────

  // Open Create Split Modal
  const handleOpenCreateSplit = () => {
    // Default participants: current user and first two friends if available
    const initialParticipants = ['user'];
    if (friends.length > 0) initialParticipants.push(friends[0].id);
    if (friends.length > 1) initialParticipants.push(friends[1].id);

    setSplitForm({
      title: '',
      totalAmount: '',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      category: 'food',
      paidBy: 'user',
      participants: initialParticipants,
    });
    setSplitFormError('');
    setIsCreateSplitOpen(true);
  };

  // Toggle Participant in Create Split
  const handleToggleParticipant = (id) => {
    setSplitForm((prev) => {
      const exists = prev.participants.includes(id);
      let updated;
      if (exists) {
        if (prev.participants.length <= 2) {
          return prev; // keep at least 2 participants
        }
        updated = prev.participants.filter((p) => p !== id);
      } else {
        updated = [...prev.participants, id];
      }
      return { ...prev, participants: updated };
    });
  };

  // Submit Create Split
  const handleSaveSplit = async (e) => {
    e.preventDefault();
    setSplitFormError('');

    try {
      const newSplit = await createSplit(splitForm);
      setSplits(getSplits());
      setIsCreateSplitOpen(false);
      showToast(`Split "${newSplit.title}" created successfully!`);
    } catch (err) {
      setSplitFormError(err.message || 'Failed to create split.');
    }
  };

  // Open Add Friend Modal
  const handleOpenAddFriend = () => {
    setFriendForm({ name: '', email: '' });
    setFriendFormError('');
    setIsAddFriendOpen(true);
  };

  // Submit Add Friend
  const handleSaveFriend = async (e) => {
    e.preventDefault();
    setFriendFormError('');

    if (!friendForm.name.trim()) {
      setFriendFormError('Please enter a friend name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(friendForm.email.trim())) {
      setFriendFormError('Please enter a valid email address.');
      return;
    }

    try {
      const added = await addFriend(friendForm);
      setFriends(getFriends());
      setIsAddFriendOpen(false);
      showToast(`Added ${added.name} to friends list!`);
    } catch (err) {
      setFriendFormError(err.message || 'Failed to add friend.');
    }
  };

  // Settlement Confirmations
  const handleTriggerSplitSettlement = (split) => {
    const status = getSplitUserStatus(split);
    setSettlementTarget({
      type: 'split',
      id: split.id,
      title: split.title,
      amount: status.amount,
      name: split.paidBy === 'user' ? 'All participants' : friendsMap[split.paidBy]?.name || 'Payer',
      isUserPaying: split.paidBy !== 'user',
    });
  };

  const handleTriggerFriendSettlement = (friend) => {
    setSettlementTarget({
      type: 'friend',
      id: friend.id,
      title: `Balance with ${friend.name}`,
      amount: friend.netBalance,
      name: friend.name,
      isUserPaying: friend.status === 'you_owe',
    });
  };

  const handleConfirmSettlement = async () => {
    if (!settlementTarget) return;

    try {
      if (settlementTarget.type === 'split') {
        await settleSplitDebt(settlementTarget.id);
        showToast(`Settled share for ${settlementTarget.title}!`);
      } else if (settlementTarget.type === 'friend') {
        await settleFriendBalance(settlementTarget.id);
        showToast(`Settled full balance with ${settlementTarget.name}!`);
      }
      setSplits(getSplits());
      setSettlementTarget(null);
    } catch (err) {
      console.error(err);
      showToast('Error settling debt.', 'error');
    }
  };

  return (
    <div className="splits-layout">
      <Sidebar />

      <main className="splits-main">
        {/* Page Header */}
        <header className="splits-header">
          <div className="header-titles">
            <h1>Split & Friends</h1>
            <p>Share expenses and keep track of who owes whom.</p>
          </div>

          <button className="btn btn-primary create-split-btn" onClick={handleOpenCreateSplit}>
            <Plus size={16} />
            <span>Create Split</span>
          </button>
        </header>

        {/* Global Toast Alert */}
        {toastMessage && (
          <div className={`splits-toast toast-${toastMessage.type}`}>
            <CheckCircle2 size={16} />
            <span>{toastMessage.message}</span>
          </div>
        )}

        <div className="splits-content">
          {/* ─── Pill Tabs ──────────────────────────────────────────────────────── */}
          <div className="splits-nav-tabs">
            <button
              className={`pill-tab ${activeTab === 'splits' ? 'active' : ''}`}
              onClick={() => setActiveTab('splits')}
            >
              Splits
            </button>
            <button
              className={`pill-tab ${activeTab === 'friends' ? 'active' : ''}`}
              onClick={() => setActiveTab('friends')}
            >
              Friends
            </button>
          </div>

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB 1: SPLITS
          ═══════════════════════════════════════════════════════════════════════ */}
          {activeTab === 'splits' && (
            <>
              {/* 3 Summary Cards */}
              <section className="splits-summary-grid">
                {/* Card 1: You Are Owed */}
                <div className="card summary-card card-owed">
                  <div className="card-top-row">
                    <div className="summary-icon-box icon-green">
                      <Heart size={18} fill="#10B981" color="#10B981" />
                    </div>
                    <span className="summary-badge badge-green">+2 this month</span>
                  </div>
                  <span className="summary-card-title">You Are Owed</span>
                  <h2 className="summary-amount text-owed">
                    {formatCurrency(summaryMetrics.youAreOwed)}
                  </h2>
                  <p className="summary-card-subtext">
                    from {summaryMetrics.friendsOwingCount} {summaryMetrics.friendsOwingCount === 1 ? 'friend' : 'friends'}
                  </p>
                </div>

                {/* Card 2: You Owe */}
                <div className="card summary-card card-owe">
                  <div className="card-top-row">
                    <div className="summary-icon-box icon-pink">
                      <Heart size={18} fill="#EF4444" color="#EF4444" />
                    </div>
                    <span className="summary-badge badge-pink">pending</span>
                  </div>
                  <span className="summary-card-title">You Owe</span>
                  <h2 className="summary-amount text-owe">
                    {formatCurrency(summaryMetrics.youOwe)}
                  </h2>
                  <p className="summary-card-subtext">
                    to {summaryMetrics.friendsOwedCount} {summaryMetrics.friendsOwedCount === 1 ? 'friend' : 'friends'}
                  </p>
                </div>

                {/* Card 3: Settled */}
                <div className="card summary-card card-settled">
                  <div className="card-top-row">
                    <div className="summary-icon-box icon-square-green">
                      <Check size={18} color="#10B981" />
                    </div>
                  </div>
                  <span className="summary-card-title">Settled</span>
                  <h2 className="summary-amount text-settled">
                    {formatCurrency(summaryMetrics.settledTotal)}
                  </h2>
                  <p className="summary-card-subtext">all time</p>
                </div>
              </section>

              {/* Shared Expenses Section */}
              <section className="shared-expenses-section">
                <div className="shared-section-header">
                  <div>
                    <h2 className="shared-section-title">Shared Expenses</h2>
                    <p className="shared-section-subtitle">All splits you're involved in.</p>
                  </div>

                  <div className="filter-dropdown-wrap">
                    <select
                      className="filter-select"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All splits</option>
                      <option value="owed">Owed to you</option>
                      <option value="owe">You owe</option>
                      <option value="settled">Settled</option>
                    </select>
                    <ChevronDown size={14} className="filter-chevron" />
                  </div>
                </div>

                {/* Shared Expenses Table */}
                <div className="card shared-table-card">
                  <div className="shared-table-head">
                    <span className="col-expense">EXPENSE</span>
                    <span className="col-total">TOTAL</span>
                    <span className="col-date">DATE</span>
                    <span className="col-people">PEOPLE</span>
                    <span className="col-share">YOUR SHARE</span>
                    <span className="col-actions">ACTIONS</span>
                  </div>

                  <div className="shared-table-body">
                    {filteredSplits.map((split) => {
                      const userStatus = getSplitUserStatus(split);
                      const payerName =
                        split.paidBy === 'user'
                          ? 'You'
                          : friendsMap[split.paidBy]?.name.split(' ')[0] || 'Friend';

                      // Participants excluding payer for avatar badges
                      const otherParticipants = split.participants
                        .filter((pId) => pId !== 'user')
                        .map((pId) => friendsMap[pId])
                        .filter(Boolean);

                      return (
                        <div key={split.id} className="shared-table-row">
                          {/* Expense Details */}
                          <div className="col-expense expense-cell">
                            <div className={`expense-icon-circle icon-cat-${split.category || 'food'}`}>
                              {renderCategoryIcon(split.category)}
                            </div>
                            <div className="expense-meta">
                              <h4 className="expense-name">{split.title}</h4>
                              <span className="expense-payer">
                                Paid by {payerName} · {split.participants.length} people
                              </span>
                            </div>
                          </div>

                          {/* Total */}
                          <div className="col-total total-cell">
                            <span>{formatCurrency(split.totalAmount)}</span>
                          </div>

                          {/* Date */}
                          <div className="col-date date-cell">
                            <span>{split.date}</span>
                          </div>

                          {/* People Avatars */}
                          <div className="col-people people-cell">
                            <div className="avatar-group">
                              {otherParticipants.slice(0, 4).map((p, idx) => (
                                <span
                                  key={idx}
                                  className="mini-avatar"
                                  style={{ backgroundColor: p.color }}
                                  title={p.name}
                                >
                                  {p.initial}
                                </span>
                              ))}
                              {otherParticipants.length > 4 && (
                                <span className="mini-avatar avatar-overflow">
                                  +{otherParticipants.length - 4}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Your Share */}
                          <div className="col-share share-cell">
                            {userStatus.type === 'owed_to_you' && (
                              <span className="share-owed">
                                <strong>+{formatCurrency(userStatus.amount)}</strong> owed to you
                              </span>
                            )}
                            {userStatus.type === 'you_owe' && (
                              <span className="share-owe">
                                <strong>-{formatCurrency(userStatus.amount)}</strong> you owe
                              </span>
                            )}
                            {userStatus.type === 'settled' && (
                              <span className="badge-settled">Settled</span>
                            )}
                            {userStatus.type === 'none' && (
                              <span className="text-muted text-sm">None</span>
                            )}
                          </div>

                          {/* Actions */}
                          <div className="col-actions action-cell">
                            {userStatus.type === 'you_owe' ? (
                              <button
                                className="btn-action-settle"
                                onClick={() => handleTriggerSplitSettlement(split)}
                              >
                                Settle
                              </button>
                            ) : (
                              <button
                                className="btn-action-view"
                                onClick={() => setViewingSplit(split)}
                              >
                                View
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}

                    {filteredSplits.length === 0 && (
                      <div className="empty-splits-state">
                        <Users size={32} className="empty-icon" />
                        <p>No shared expenses found for this filter.</p>
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {/* ═══════════════════════════════════════════════════════════════════════
              TAB 2: FRIENDS
          ═══════════════════════════════════════════════════════════════════════ */}
          {activeTab === 'friends' && (
            <div className="friends-tab-wrapper">
              {/* Friends Top Bar */}
              <div className="friends-top-bar">
                <div className="friends-search-box">
                  <Search size={16} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search friends..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <button className="btn btn-primary add-friend-btn" onClick={handleOpenAddFriend}>
                  <Plus size={16} />
                  <span>Add Friend</span>
                </button>
              </div>

              {/* Friends List Card */}
              <div className="card friends-list-card">
                {filteredFriends.map((friend) => (
                  <div key={friend.id} className="friend-row">
                    {/* Friend Avatar & Info */}
                    <div className="friend-main-info">
                      <div
                        className="friend-avatar-circle"
                        style={{ backgroundColor: friend.color }}
                      >
                        {friend.initial}
                      </div>
                      <div className="friend-text-meta">
                        <h4 className="friend-name">{friend.name}</h4>
                        <span className="friend-email">{friend.email}</span>
                      </div>
                    </div>

                    {/* Friend Balance */}
                    <div className="friend-balance-col">
                      {friend.status === 'owes_you' && (
                        <>
                          <span className="balance-label">owes you</span>
                          <span className="balance-amount text-owed">
                            {formatCurrency(friend.netBalance)}
                          </span>
                        </>
                      )}
                      {friend.status === 'you_owe' && (
                        <>
                          <span className="balance-label">you owe</span>
                          <span className="balance-amount text-owe">
                            {formatCurrency(friend.netBalance)}
                          </span>
                        </>
                      )}
                      {friend.status === 'settled' && (
                        <>
                          <span className="balance-label">balance</span>
                          <span className="balance-amount text-settled">₹0</span>
                        </>
                      )}
                    </div>

                    {/* Friend Actions */}
                    <div className="friend-actions-col">
                      <button
                        className="btn-action-view"
                        onClick={() => setViewingFriendSplits(friend)}
                      >
                        View Splits
                      </button>

                      {friend.status === 'owes_you' && (
                        <button
                          className="btn-action-settle"
                          onClick={() => handleTriggerFriendSettlement(friend)}
                        >
                          Settle
                        </button>
                      )}

                      {friend.status === 'you_owe' && (
                        <button
                          className="btn-action-payback"
                          onClick={() => handleTriggerFriendSettlement(friend)}
                        >
                          Pay Back
                        </button>
                      )}

                      {friend.status === 'settled' && (
                        <span className="badge-settled">Settled</span>
                      )}
                    </div>
                  </div>
                ))}

                {filteredFriends.length === 0 && (
                  <div className="empty-friends-state">
                    <p>No friends matched your search.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ─── MODAL 1: Create Split ────────────────────────────────────────────── */}
      {isCreateSplitOpen && (
        <div className="modal-overlay" onClick={() => setIsCreateSplitOpen(false)}>
          <div className="modal-content modal-content-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Split</h2>
              <button
                className="close-btn"
                onClick={() => setIsCreateSplitOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveSplit}>
              <div className="modal-body">
                {splitFormError && (
                  <div className="modal-alert-error">
                    <AlertCircle size={16} />
                    <span>{splitFormError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="splitTitle">Expense Title</label>
                  <input
                    id="splitTitle"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Dinner with Friends"
                    value={splitForm.title}
                    onChange={(e) => setSplitForm({ ...splitForm, title: e.target.value })}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="totalAmount">Total Amount (₹)</label>
                    <input
                      id="totalAmount"
                      type="number"
                      className="form-control"
                      placeholder="e.g. 1200"
                      min="1"
                      step="any"
                      value={splitForm.totalAmount}
                      onChange={(e) =>
                        setSplitForm({ ...splitForm, totalAmount: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="splitDate">Date</label>
                    <input
                      id="splitDate"
                      type="text"
                      className="form-control"
                      value={splitForm.date}
                      onChange={(e) => setSplitForm({ ...splitForm, date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="paidBySelect">Paid By</label>
                    <select
                      id="paidBySelect"
                      className="form-control"
                      value={splitForm.paidBy}
                      onChange={(e) => setSplitForm({ ...splitForm, paidBy: e.target.value })}
                    >
                      <option value="user">You ({currentUser.fullName || currentUser.name})</option>
                      {friends.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="categorySelect">Category</label>
                    <select
                      id="categorySelect"
                      className="form-control"
                      value={splitForm.category}
                      onChange={(e) => setSplitForm({ ...splitForm, category: e.target.value })}
                    >
                      <option value="food">Food & Dining</option>
                      <option value="transport">Transport</option>
                      <option value="groceries">Groceries</option>
                      <option value="supplies">Hostel / Household</option>
                      <option value="entertainment">Entertainment</option>
                    </select>
                  </div>
                </div>

                {/* Participant Selector */}
                <div className="form-group">
                  <label>Select Participants (Equal Split)</label>
                  <div className="participants-selector-grid">
                    {/* Current User */}
                    <div
                      className={`participant-pill ${
                        splitForm.participants.includes('user') ? 'selected' : ''
                      }`}
                      onClick={() => handleToggleParticipant('user')}
                    >
                      <span className="p-avatar" style={{ backgroundColor: '#6B46FF' }}>
                        You
                      </span>
                      <span className="p-name">You</span>
                      {splitForm.participants.includes('user') && <Check size={14} />}
                    </div>

                    {/* Friends */}
                    {friends.map((f) => {
                      const isSelected = splitForm.participants.includes(f.id);
                      return (
                        <div
                          key={f.id}
                          className={`participant-pill ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleToggleParticipant(f.id)}
                        >
                          <span className="p-avatar" style={{ backgroundColor: f.color }}>
                            {f.initial}
                          </span>
                          <span className="p-name">{f.name.split(' ')[0]}</span>
                          {isSelected && <Check size={14} />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Equal Split Calculation Preview */}
                {parseFloat(splitForm.totalAmount) > 0 && splitForm.participants.length > 0 && (
                  <div className="split-calc-preview">
                    <div className="calc-preview-header">
                      <span>Equal Split Breakdown</span>
                      <strong>
                        {formatCurrency(
                          parseFloat(splitForm.totalAmount) / splitForm.participants.length
                        )}{' '}
                        / person
                      </strong>
                    </div>
                    <p className="calc-preview-text">
                      Total {formatCurrency(parseFloat(splitForm.totalAmount))} split across{' '}
                      {splitForm.participants.length} participants (including payer).
                    </p>
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsCreateSplitOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Split
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: Add Friend ──────────────────────────────────────────────── */}
      {isAddFriendOpen && (
        <div className="modal-overlay" onClick={() => setIsAddFriendOpen(false)}>
          <div className="modal-content modal-content-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Friend</h2>
              <button
                className="close-btn"
                onClick={() => setIsAddFriendOpen(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveFriend}>
              <div className="modal-body">
                {friendFormError && (
                  <div className="modal-alert-error">
                    <AlertCircle size={16} />
                    <span>{friendFormError}</span>
                  </div>
                )}

                <div className="form-group">
                  <label htmlFor="friendName">Friend Name</label>
                  <input
                    id="friendName"
                    type="text"
                    className="form-control"
                    placeholder="e.g. Rohan Mehra"
                    value={friendForm.name}
                    onChange={(e) => setFriendForm({ ...friendForm, name: e.target.value })}
                    required
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="friendEmail">Email Address</label>
                  <input
                    id="friendEmail"
                    type="email"
                    className="form-control"
                    placeholder="e.g. rohan@email.com"
                    value={friendForm.email}
                    onChange={(e) => setFriendForm({ ...friendForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setIsAddFriendOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Friend
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: View Split Details ──────────────────────────────────────── */}
      {viewingSplit && (
        <div className="modal-overlay" onClick={() => setViewingSplit(null)}>
          <div className="modal-content modal-content-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-split-title-wrap">
                <div className={`expense-icon-circle icon-cat-${viewingSplit.category || 'food'}`}>
                  {renderCategoryIcon(viewingSplit.category)}
                </div>
                <div>
                  <h2>{viewingSplit.title}</h2>
                  <span className="text-muted text-sm">{viewingSplit.date}</span>
                </div>
              </div>
              <button
                className="close-btn"
                onClick={() => setViewingSplit(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="split-detail-summary-strip">
                <div>
                  <span className="detail-label">TOTAL AMOUNT</span>
                  <h3 className="detail-amount">{formatCurrency(viewingSplit.totalAmount)}</h3>
                </div>
                <div>
                  <span className="detail-label">PAID BY</span>
                  <h3 className="detail-sub">
                    {viewingSplit.paidBy === 'user' ? 'You' : friendsMap[viewingSplit.paidBy]?.name}
                  </h3>
                </div>
                <div>
                  <span className="detail-label">PARTICIPANTS</span>
                  <h3 className="detail-sub">{viewingSplit.participants.length} people</h3>
                </div>
              </div>

              <h4 className="detail-section-title">Participants & Share Status</h4>
              <div className="split-participants-breakdown">
                {viewingSplit.participants.map((pId) => {
                  const person = friendsMap[pId] || { name: 'Unknown', color: '#94A3B8' };
                  const isPayer = pId === viewingSplit.paidBy;
                  const debt = viewingSplit.debts.find(
                    (d) => d.debtorId === pId && d.creditorId === viewingSplit.paidBy
                  );
                  const share =
                    viewingSplit.totalAmount / viewingSplit.participants.length;

                  return (
                    <div key={pId} className="participant-detail-row">
                      <div className="participant-left">
                        <span
                          className="mini-avatar"
                          style={{ backgroundColor: person.color }}
                        >
                          {pId === 'user' ? 'You' : person.initial}
                        </span>
                        <div>
                          <span className="participant-name">
                            {pId === 'user' ? 'You (Sarthak)' : person.name}
                          </span>
                          {isPayer && <span className="payer-badge">Payer</span>}
                        </div>
                      </div>

                      <div className="participant-right">
                        <span className="participant-share">{formatCurrency(share)}</span>
                        {isPayer ? (
                          <span className="badge-settled">Paid full</span>
                        ) : debt?.status === 'settled' ? (
                          <span className="badge-settled">Settled</span>
                        ) : (
                          <span className="badge-pending">Pending</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setViewingSplit(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 4: View Friend's Splits ────────────────────────────────────── */}
      {viewingFriendSplits && (
        <div className="modal-overlay" onClick={() => setViewingFriendSplits(null)}>
          <div className="modal-content modal-content-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-split-title-wrap">
                <span
                  className="friend-avatar-circle"
                  style={{ backgroundColor: viewingFriendSplits.color }}
                >
                  {viewingFriendSplits.initial}
                </span>
                <div>
                  <h2>Splits with {viewingFriendSplits.name}</h2>
                  <span className="text-muted text-sm">{viewingFriendSplits.email}</span>
                </div>
              </div>
              <button
                className="close-btn"
                onClick={() => setViewingFriendSplits(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="friend-splits-list">
                {splits
                  .filter((s) => s.participants.includes(viewingFriendSplits.id))
                  .map((s) => {
                    const debtWithFriend = s.debts.find(
                      (d) =>
                        (d.debtorId === viewingFriendSplits.id && d.creditorId === 'user') ||
                        (d.debtorId === 'user' && d.creditorId === viewingFriendSplits.id)
                    );

                    return (
                      <div key={s.id} className="friend-split-item">
                        <div className="split-item-left">
                          <div className={`expense-icon-circle icon-cat-${s.category || 'food'}`}>
                            {renderCategoryIcon(s.category)}
                          </div>
                          <div>
                            <h4 className="item-title">{s.title}</h4>
                            <span className="item-sub">
                              {s.date} · Paid by{' '}
                              {s.paidBy === 'user' ? 'You' : friendsMap[s.paidBy]?.name.split(' ')[0]}
                            </span>
                          </div>
                        </div>

                        <div className="split-item-right">
                          {debtWithFriend ? (
                            debtWithFriend.debtorId === viewingFriendSplits.id ? (
                              <span className="text-owed">
                                +{formatCurrency(debtWithFriend.amount)}
                              </span>
                            ) : (
                              <span className="text-owe">
                                -{formatCurrency(debtWithFriend.amount)}
                              </span>
                            )
                          ) : (
                            <span className="text-muted">₹0</span>
                          )}
                          <span
                            className={`badge-status ${
                              debtWithFriend?.status === 'settled'
                                ? 'badge-settled'
                                : 'badge-pending'
                            }`}
                          >
                            {debtWithFriend?.status === 'settled' ? 'Settled' : 'Pending'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setViewingFriendSplits(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 5: Settlement Confirmation ─────────────────────────────────── */}
      {settlementTarget && (
        <div className="modal-overlay" onClick={() => setSettlementTarget(null)}>
          <div className="modal-content modal-content-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirm Settlement</h2>
              <button
                className="close-btn"
                onClick={() => setSettlementTarget(null)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="modal-body">
              <div className="settlement-icon-wrap">
                <Wallet size={28} className="settle-wallet-icon" />
              </div>
              <h3 className="settlement-confirm-amount">
                {formatCurrency(settlementTarget.amount)}
              </h3>
              <p className="settlement-confirm-desc">
                {settlementTarget.isUserPaying
                  ? `Mark your pending payment of ${formatCurrency(
                      settlementTarget.amount
                    )} to ${settlementTarget.name} as paid and settled?`
                  : `Mark ${settlementTarget.name}'s debt of ${formatCurrency(
                      settlementTarget.amount
                    )} as received and settled?`}
              </p>
              <span className="settlement-note">
                Note: This updates your MoneyMap shared records. No real bank or UPI transfer is
                processed.
              </span>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setSettlementTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary btn-settle-confirm"
                onClick={handleConfirmSettlement}
              >
                Confirm Settlement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Splits;
