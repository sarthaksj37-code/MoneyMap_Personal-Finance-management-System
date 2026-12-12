import { API_BASE_URL } from './apiConfig';
import { getCategoryIconConfig } from '../utils/categoryIcons';
import { formatDisplayDate } from '../utils/formatDate';

// Get the logged-in user's database ID.
const getUserId = () => {
    const user = JSON.parse(localStorage.getItem('moneymap_user') || 'null');
    return user?.id;
};

// Send a request to the transaction API.
const request = async (endpoint, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || 'Transaction request failed');
    }

    return result;
};

// Convert a database transaction into the format used by the UI.
export const normalizeTransaction = (tx) => {
    const category = tx.category || 'Other';
    const type = tx.type || 'expense';
    const title = tx.title || 'Untitled';
    const description = tx.description || '';
    const rawDate = tx.transaction_date || tx.date || new Date().toISOString().slice(0, 10);
    const { Icon, iconClass } = getCategoryIconConfig(category, type);

    return {
        ...tx,
        id: tx.id ?? tx.transactionId,
        title,
        name: title,
        description,
        desc: description,
        category,
        type,
        amount: Number(tx.amount) || 0,
        date: formatDisplayDate(rawDate),
        rawDate,
        Icon,
        iconClass,
        paymentMethod: '',
        method: '',
    };
};

// Fetch transactions belonging to the logged-in user.
export const getTransactions = async (filters = {}) => {
    const userId = getUserId();

    if (!userId) {
        throw new Error('Please sign in again to load transactions.');
    }

    const transactions = await request(
        `/api/transactions?user_id=${encodeURIComponent(userId)}`
    );

    let list = Array.isArray(transactions) ? transactions : [];

    if (filters.type && filters.type !== 'all') {
        list = list.filter((tx) => tx.type === filters.type);
    }

    if (filters.category && filters.category !== 'All Categories') {
        list = list.filter((tx) => tx.category === filters.category);
    }

    return list.map(normalizeTransaction);
};

// Fetch recent transactions.
export const getRecentTransactions = async (limit = 7) => {
    const transactions = await getTransactions();
    return transactions.sort((a,b) => new Date(b.rawDate) - new Date(a.rawDate)).slice(0, limit);
};

// Save a new transaction in the database.
export const createTransaction = async (data) => {
    const userId = getUserId();

    if (!userId) {
        throw new Error('Please sign in again before adding a transaction.');
    }

    const transactionDate =
        data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)
            ? data.date
            : new Date().toISOString().slice(0, 10);

    const result = await request('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
            user_id: userId,
            title: data.title || data.note || 'New Transaction',
            amount: Number(data.amount),
            type: data.type || 'expense',
            category: data.category || 'Other',
            description: data.description || data.note || '',
            transaction_date: transactionDate,
        }),
    });

    return normalizeTransaction({
        id: result.transactionId,
        ...data,
        title: data.title || data.note || 'New Transaction',
        amount: Number(data.amount),
        type: data.type || 'expense',
        category: data.category || 'Other',
        description: data.description || data.note || '',
        transaction_date: transactionDate,
    });
};

// Update an existing transaction.
export const updateTransaction = async (id, data) => {
    const userId = getUserId();

    if (!userId) {
        throw new Error('Please sign in again before updating a transaction.');
    }

    const transactionDate =
        data.rawDate ||
        (data.date && /^\d{4}-\d{2}-\d{2}$/.test(data.date)
            ? data.date
            : new Date().toISOString().slice(0, 10));

    const result = await request(`/api/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
            user_id: userId,
            title: data.title || data.note,
            amount: Number(data.amount),
            type: data.type || 'expense',
            category: data.category || 'Other',
            description: data.description || data.note || '',
            transaction_date: transactionDate,
        }),
    });

    return result;
};

// Delete transactions when a delete endpoint is implemented in the backend.
export const deleteTransaction = async (id) => {
    const userId = getUserId();

    if(!userId)
    {
        throw new Error('Please Sign in again before deleting a trasaction.');
    }

    if(!id)
    {
        throw new Error('Transaction id is required');
    }

    return await request(`/api/transactions/${id}`, {
        method: 'DELETE',
        body: JSON.stringify({
            user_id: userId,
        }),
    });
};

export default {
    getTransactions,
    getRecentTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
    normalizeTransaction,
};