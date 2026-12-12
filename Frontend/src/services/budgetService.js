/**
 * Budget Service
 * 
 * Manages monthly budget targets and category-level spending limits.
 * Currently serves and mutates in-memory data seeded from src/data/mockBudgetData.js.
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - GET    /api/budgets?month={month}
 * - POST   /api/budgets/monthly
 * - POST   /api/budgets/category
 * - PUT    /api/budgets/category/:id
 */
import { API_BASE_URL } from './apiConfig';
import { mockBudgetData } from '../data/mockBudgetData.js';

// In-memory cache for session updates (set budget, add category, edit category)
let inMemoryBudgets = JSON.parse(JSON.stringify(mockBudgetData));

/**
 * Returns icon config (component name, background, color) for a category.
 * 
 * @param {string} categoryName 
 * @returns {{ iconKey: string, iconBg: string, iconColor: string }}
 */


// Convert display month into YYYY-MM format
const formatBudgetMonth = (month) => {
    const date = new Date(`${month} 1`);
    const year = date.getFullYear();
    const monthNumber = String(date.getMonth() + 1).padStart(2, '0');

    return `${year}-${monthNumber}`;
};
export const getBudgetCategoryTheme = (categoryName = '') => {
    const norm = categoryName.toLowerCase().trim();

    if (norm.includes('food') || norm.includes('dining')) {
        return { iconKey: 'food', iconBg: '#FEF3C7', iconColor: '#D97706' };
    }
    if (norm.includes('hostel') || norm.includes('rent') || norm.includes('housing')) {
        return { iconKey: 'hostel', iconBg: '#F3E8FF', iconColor: '#8B5CF6' };
    }
    if (norm.includes('transport') || norm.includes('commute')) {
        return { iconKey: 'transport', iconBg: '#E0F2FE', iconColor: '#0284C7' };
    }
    if (norm.includes('education') || norm.includes('books') || norm.includes('course')) {
        return { iconKey: 'education', iconBg: '#D1FAE5', iconColor: '#10B981' };
    }
    if (norm.includes('shopping')) {
        return { iconKey: 'shopping', iconBg: '#FCE7F3', iconColor: '#EC4899' };
    }
    if (norm.includes('health') || norm.includes('medicine')) {
        return { iconKey: 'health', iconBg: '#FEE2E2', iconColor: '#DC2626' };
    }
    return { iconKey: 'other', iconBg: '#F1F5F9', iconColor: '#64748B' };
};

/**
 * Normalizes budget metrics to guarantee mathematical consistency:
 * - totalSpent = sum of category spent amounts
 * - remaining = totalBudget - totalSpent
 * - percentageUsed = (totalSpent / totalBudget) * 100
 * - category remaining and percentage
 * 
 * @param {object} budget 
 * @returns {object}
 */
export const normalizeBudgetData = (budget) => {
    if (!budget) return null;

    const categories = (budget.categories || []).map((cat) => {
        const spent = Number(cat.spent) || 0;
        const limit = Number(cat.budget) || 0;
        const remaining = Math.max(0, limit - spent);
        const percentage = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        const theme = getBudgetCategoryTheme(cat.name);

        return {
            ...cat,
            spent,
            budget: limit,
            remaining,
            percentage,
            iconKey: cat.iconKey || theme.iconKey,
            iconBg: cat.iconBg || theme.iconBg,
            iconColor: cat.iconColor || theme.iconColor,
        };
    });

    const totalSpent = categories.reduce((sum, c) => sum + c.spent, 0);
    const totalBudget = Number(budget.totalBudget) || categories.reduce((sum, c) => sum + c.budget, 0);
    const remainingBudget = Math.max(0, totalBudget - totalSpent);
    const percentageUsed = totalBudget > 0 ? ((totalSpent / totalBudget) * 100).toFixed(1) : '0.0';

    return {
        ...budget,
        totalBudget,
        totalSpent,
        remainingBudget,
        percentageUsed,
        categories,
    };
};

/**
 * Fetches budget data for a specific month.
 * If data is not configured for the month, returns null (to show empty state).
 * 
 * @param {string} month 
 * @returns {Promise<object|null>}
 */

const getCurrentMonth = ()=>{
    return new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata'
    });
};

export const getBudgetForMonth = async (month = getCurrentMonth) => {
    const user = JSON.parse(localStorage.getItem('moneymap_user'));

    if (!user?.id) {
        throw new Error('User not logged in');
    }

    const formattedMonth = formatBudgetMonth(month);

    // Fetch monthly budget
    const monthlyResponse = await fetch(
        `${API_BASE_URL}/api/budgets/monthly?user_id=${user.id}&month=${formattedMonth}`
    );

    if (!monthlyResponse.ok) {
        throw new Error('Failed to fetch monthly budget');
    }

    const monthlyBudget = await monthlyResponse.json();

    if (!monthlyBudget) {
        return null;
    }

    // Fetch category budgets
    const categoryResponse = await fetch(
        `${API_BASE_URL}/api/budgets?user_id=${user.id}`
    );

    if (!categoryResponse.ok) {
        throw new Error('Failed to fetch category budgets');
    }

    const categories = await categoryResponse.json();
    console.log("Category month:", categories[0]?.month);
    console.log("Selected month:", formattedMonth);

    // Fetch user transactions
    const transactionResponse = await fetch(
        `${API_BASE_URL}/api/transactions?user_id=${user.id}`
    );

    if (!transactionResponse.ok) {
        throw new Error('Failed to fetch transactions');
    }

    const transactions = await transactionResponse.json();

    const selectedCategories = categories
        .filter((cat) => String(cat.month).slice(0, 7) === formattedMonth)
        .map((cat) => {
            const spent = transactions
                .filter((tx) => {
                    const transactionMonth = new Date(tx.transaction_date)
                        .toLocaleDateString('en-CA', {
                            timeZone: 'Asia/Kolkata',
                            year: 'numeric',
                            month: '2-digit'
                        })
                        .slice(0, 7);

                    return (
                        tx.type === 'expense' &&
                        tx.category?.trim().toLowerCase() === cat.category.trim().toLowerCase() &&
                        transactionMonth === formattedMonth
                    );
                })
                .reduce((total, tx) => total + Number(tx.amount), 0);

        return {
            id: cat.id,
            name: cat.category,
            budget: Number(cat.amount),
            spent
        };
    });


    return normalizeBudgetData({
        month,
        totalBudget: Number(monthlyBudget.amount),
        categories: selectedCategories
    });
};

/**
 * Sets or updates the monthly budget limit for a specific month.
 * 
 * @param {string} month 
 * @param {number} totalBudget 
 * @returns {Promise<object>}
 */
export const setMonthlyBudget = async (month, totalBudget) => {
    const user = JSON.parse(localStorage.getItem('moneymap_user'));

    if (!user?.id) {
        throw new Error('User not logged in');
    }

    const response = await fetch(`${API_BASE_URL}/api/budgets/monthly`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            user_id: user.id,
            amount: totalBudget,
            month: formatBudgetMonth(month)
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to save monthly budget');
    }

    // Reload saved budget from database
    return await getBudgetForMonth(month);
};
/**
 * Adds a new category budget limit to a month.
 * 
 * @param {string} month 
 * @param {{ name: string, budget: number, spent?: number }} categoryData 
 * @returns {Promise<object>}
 */
export const addCategoryBudget = async (month, categoryData) => {
    const user = JSON.parse(localStorage.getItem('moneymap_user'));

    if (!user?.id) {
        throw new Error('User not logged in');
    }

    const response = await fetch(`${API_BASE_URL}/api/budgets`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            user_id: user.id,
            category: categoryData.name,
            amount: categoryData.budget,
            month: formatBudgetMonth(month)
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to add category budget');
    }

    // Reload category budgets from database
    return await getBudgetForMonth(month);
};

/**
 * Updates an existing category budget limit.
 * 
 * @param {string} month 
 * @param {string} categoryId 
 * @param {number} newBudgetLimit 
 * @returns {Promise<object>}
 */
export const updateCategoryBudget = async (month, categoryId, newBudgetLimit) => {
    const user = JSON.parse(localStorage.getItem('moneymap_user'));

    if (!user?.id) {
        throw new Error('User not logged in');
    }

    const formattedMonth = formatBudgetMonth(month);

    // Get the existing category name
    const currentBudget = await getBudgetForMonth(month);

    const category = currentBudget?.categories.find(
        (cat) => Number(cat.id) === Number(categoryId)
    );

    if (!category) {
        throw new Error('Category budget not found');
    }

    // Update category budget in database
    const response = await fetch(`${API_BASE_URL}/api/budgets/${categoryId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            user_id: user.id,
            category: category.name,
            amount: newBudgetLimit,
            month: formattedMonth
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to update category budget');
    }

    // Reload updated budget from database
    return await getBudgetForMonth(month);
};

export const deleteCategoryBudget = async (categoryId) => {
    const user = JSON.parse(localStorage.getItem('moneymap_user'));

    if (!user?.id) {
        throw new Error('User not logged in');
    }

    const response = await fetch(
        `${API_BASE_URL}/api/budgets/${categoryId}`,
        {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: user.id
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to delete category budget');
    }

    return data;
};

export default {
    getBudgetForMonth,
    setMonthlyBudget,
    addCategoryBudget,
    updateCategoryBudget,
    normalizeBudgetData,
    getBudgetCategoryTheme,
};
