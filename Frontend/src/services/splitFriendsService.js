/**
 * Split & Friends Service
 * 
 * Manages shared expenses, participants, and debt settlements.
 * Uses localStorage persistence so state is preserved during the browser session.
 */

import { INITIAL_FRIENDS, INITIAL_SPLITS } from '../data/mockSplitData';

const FRIENDS_STORAGE_KEY = 'moneymap_friends';
const SPLITS_STORAGE_KEY = 'moneymap_splits';

/**
 * Returns list of friends from localStorage or default initial friends.
 * 
 * @returns {Array<object>}
 */
export const getFriends = () => {
  try {
    const raw = localStorage.getItem(FRIENDS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to load friends from storage:', err);
  }
  return [...INITIAL_FRIENDS];
};

/**
 * Saves friends to localStorage and dispatches event.
 */
const saveFriends = (friends) => {
  try {
    localStorage.setItem(FRIENDS_STORAGE_KEY, JSON.stringify(friends));
  } catch (err) {
    console.warn('Failed to save friends:', err);
  }
};

/**
 * Adds a new friend.
 * 
 * @param {object} param0 - { name, email }
 * @returns {Promise<object>}
 */
export const addFriend = async ({ name, email }) => {
  const friends = getFriends();
  
  // Validation for duplicate email
  const existing = friends.find(
    (f) => f.email.toLowerCase().trim() === email.toLowerCase().trim()
  );
  if (existing) {
    throw new Error('A friend with this email address already exists.');
  }

  // Pre-curated vibrant palette for avatar styling
  const colors = ['#F59E0B', '#3B82F6', '#8B5CF6', '#EC4899', '#10B981', '#06B6D4', '#6366F1'];
  const assignedColor = colors[friends.length % colors.length];

  const newFriend = {
    id: `f-${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    initial: name.trim().charAt(0).toUpperCase() || 'F',
    color: assignedColor,
  };

  const updated = [...friends, newFriend];
  saveFriends(updated);
  return Promise.resolve(newFriend);
};

/**
 * Returns list of splits from localStorage or default initial splits.
 * 
 * @returns {Array<object>}
 */
export const getSplits = () => {
  try {
    const raw = localStorage.getItem(SPLITS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.warn('Failed to load splits from storage:', err);
  }
  return [...INITIAL_SPLITS];
};

/**
 * Saves splits to localStorage.
 */
const saveSplits = (splits) => {
  try {
    localStorage.setItem(SPLITS_STORAGE_KEY, JSON.stringify(splits));
  } catch (err) {
    console.warn('Failed to save splits:', err);
  }
};

/**
 * Creates a new split expense.
 * Computes equal share: totalAmount / participants.length.
 * 
 * @param {object} splitData
 * @returns {Promise<object>}
 */
export const createSplit = async ({
  title,
  totalAmount,
  date,
  category = 'food',
  paidBy, // 'user' or friendId
  participants, // array of IDs (includes paidBy if participating)
}) => {
  const numAmount = parseFloat(totalAmount);
  if (isNaN(numAmount) || numAmount <= 0) {
    throw new Error('Please enter a valid positive amount.');
  }

  if (!participants || participants.length < 2) {
    throw new Error('Please select at least 2 participants for an equal split.');
  }

  const sharePerPerson = Math.round((numAmount / participants.length) * 100) / 100;

  // Build debts list: each participant who is not the payer owes the payer their share
  const debts = [];
  participants.forEach((pId) => {
    if (pId !== paidBy) {
      debts.push({
        debtorId: pId,
        creditorId: paidBy,
        amount: sharePerPerson,
        status: 'pending',
      });
    }
  });

  const newSplit = {
    id: `split-${Date.now()}`,
    title: title.trim(),
    category,
    totalAmount: numAmount,
    date: date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    paidBy,
    participants,
    splitMethod: 'equal',
    debts,
  };

  const splits = getSplits();
  const updated = [newSplit, ...splits];
  saveSplits(updated);
  return Promise.resolve(newSplit);
};

/**
 * Calculates current user's share and status for a given split.
 * 
 * @param {object} split
 * @returns {{ type: 'owed_to_you' | 'you_owe' | 'settled' | 'none', amount: number, text: string }}
 */
export const getSplitUserStatus = (split) => {
  if (split.paidBy === 'user') {
    // Current user paid: calculate pending amount other people owe user
    const pendingDebts = split.debts.filter(
      (d) => d.creditorId === 'user' && d.status === 'pending'
    );
    const pendingAmount = pendingDebts.reduce((sum, d) => sum + d.amount, 0);

    if (pendingAmount > 0) {
      return {
        type: 'owed_to_you',
        amount: pendingAmount,
        text: `+₹${pendingAmount.toLocaleString('en-IN')} owed to you`,
      };
    }
    return {
      type: 'settled',
      amount: 0,
      text: 'Settled',
    };
  }

  // Someone else paid
  const userDebt = split.debts.find(
    (d) => d.debtorId === 'user' && d.creditorId === split.paidBy
  );

  if (!userDebt) {
    return {
      type: 'none',
      amount: 0,
      text: 'Not involved',
    };
  }

  if (userDebt.status === 'settled') {
    return {
      type: 'settled',
      amount: 0,
      text: 'Settled',
    };
  }

  return {
    type: 'you_owe',
    amount: userDebt.amount,
    text: `-₹${userDebt.amount.toLocaleString('en-IN')} you owe`,
  };
};

/**
 * Settles a specific split's debt for the user.
 * 
 * @param {string} splitId
 * @returns {Promise<boolean>}
 */
export const settleSplitDebt = async (splitId) => {
  const splits = getSplits();
  let updatedAny = false;

  const updated = splits.map((split) => {
    if (split.id === splitId) {
      const newDebts = split.debts.map((d) => {
        // Mark user's debt or debt owed to user as settled
        if (d.debtorId === 'user' || d.creditorId === 'user') {
          updatedAny = true;
          return { ...d, status: 'settled' };
        }
        return d;
      });
      return { ...split, debts: newDebts };
    }
    return split;
  });

  if (updatedAny) {
    saveSplits(updated);
  }
  return Promise.resolve(true);
};

/**
 * Settles all pending balances between the current user and a specific friend.
 * 
 * @param {string} friendId
 * @returns {Promise<boolean>}
 */
export const settleFriendBalance = async (friendId) => {
  const splits = getSplits();
  let updatedAny = false;

  const updated = splits.map((split) => {
    const newDebts = split.debts.map((debt) => {
      const isFriendToUser = debt.debtorId === friendId && debt.creditorId === 'user';
      const isUserToFriend = debt.debtorId === 'user' && debt.creditorId === friendId;

      if ((isFriendToUser || isUserToFriend) && debt.status === 'pending') {
        updatedAny = true;
        return { ...debt, status: 'settled' };
      }
      return debt;
    });

    return { ...split, debts: newDebts };
  });

  if (updatedAny) {
    saveSplits(updated);
  }
  return Promise.resolve(true);
};

/**
 * Computes mathematical summary cards from all splits:
 * - You Are Owed (sum of pending debts owed to user)
 * - You Owe (sum of pending debts user owes)
 * - Settled (sum of settled debts involving user)
 * 
 * @param {Array<object>} splits
 * @returns {object}
 */
export const calculateSummaryMetrics = (splits) => {
  let youAreOwed = 0;
  let youOwe = 0;
  let settledTotal = 0;

  const friendsOwingSet = new Set();
  const friendsOwedSet = new Set();

  splits.forEach((split) => {
    split.debts.forEach((debt) => {
      if (debt.creditorId === 'user') {
        if (debt.status === 'pending') {
          youAreOwed += debt.amount;
          friendsOwingSet.add(debt.debtorId);
        } else if (debt.status === 'settled') {
          settledTotal += debt.amount;
        }
      } else if (debt.debtorId === 'user') {
        if (debt.status === 'pending') {
          youOwe += debt.amount;
          friendsOwedSet.add(debt.creditorId);
        } else if (debt.status === 'settled') {
          settledTotal += debt.amount;
        }
      }
    });
  });

  return {
    youAreOwed,
    friendsOwingCount: friendsOwingSet.size,
    youOwe,
    friendsOwedCount: friendsOwedSet.size,
    settledTotal,
  };
};

/**
 * Computes individual friend balance relative to the current user.
 * 
 * @param {string} friendId
 * @param {Array<object>} splits
 * @returns {{ friendOwesUser: number, userOwesFriend: number, netBalance: number, status: 'owes_you' | 'you_owe' | 'settled' }}
 */
export const calculateSingleFriendBalance = (friendId, splits) => {
  let friendOwesUser = 0;
  let userOwesFriend = 0;

  splits.forEach((split) => {
    split.debts.forEach((debt) => {
      if (debt.status === 'pending') {
        if (debt.debtorId === friendId && debt.creditorId === 'user') {
          friendOwesUser += debt.amount;
        } else if (debt.debtorId === 'user' && debt.creditorId === friendId) {
          userOwesFriend += debt.amount;
        }
      }
    });
  });

  const netBalance = friendOwesUser - userOwesFriend;

  if (netBalance > 0) {
    return {
      friendOwesUser,
      userOwesFriend,
      netBalance,
      status: 'owes_you',
    };
  } else if (netBalance < 0) {
    return {
      friendOwesUser,
      userOwesFriend,
      netBalance: Math.abs(netBalance),
      status: 'you_owe',
    };
  }

  return {
    friendOwesUser,
    userOwesFriend,
    netBalance: 0,
    status: 'settled',
  };
};

export default {
  getFriends,
  addFriend,
  getSplits,
  createSplit,
  getSplitUserStatus,
  settleSplitDebt,
  settleFriendBalance,
  calculateSummaryMetrics,
  calculateSingleFriendBalance,
};
