/**
 * Dashboard Service
 * 
 * Manages dashboard summary, chart trends, and budget aggregation data.
 * Currently serves mock data from src/data/mockDashboardData.js.
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - GET /api/dashboard/summary (or equivalent endpoint)
 * - Confirmation of aggregation response structure
 */

import { mockDashboardData } from '../data/mockDashboardData';
import { getTransactions } from './transactionService';
import { getBudgetForMonth } from './budgetService';

/**
 * Fetches dashboard summary and widget metrics.
 * 
 * @returns {Promise<typeof mockDashboardData>}
 */
export const getDashboardSummary = async () => {
  // Fetch transactions of the logged-in user
  const transactions = await getTransactions();

  // Get current month and year
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Filter transactions for the current month
  const monthlyTransactions = transactions.filter((tx) => {
    const date = new Date(tx.rawDate);

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    );
  });

  // Calculate total income and expenses
  const totalIncome = transactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalExpenses = transactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  // Calculate monthly income and expenses
  const monthlyIncome = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const monthlyExpenses = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const savings = monthlyIncome - monthlyExpenses;

  const savingsRate =
    monthlyIncome > 0
      ? Math.round((savings / monthlyIncome) * 100)
      : 0;

  // Generate income and expense data for the last 6 months
  const lineChartData = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i, 1);

    const month = date.getMonth();
    const year = date.getFullYear();

    const monthTransactions = transactions.filter((tx) => {
      const txDate = new Date(tx.rawDate);

      return (
        txDate.getMonth() === month &&
        txDate.getFullYear() === year
      );
    });

    const income = monthTransactions
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expense = monthTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    lineChartData.push({
      name: date.toLocaleString('en-US', { month: 'short' }),
      income,
      expense
    });
  }

  // Calculate category-wise spending for the current month
  const categoryTotals = {};

  monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .forEach((tx) => {
      const category = tx.category || 'Other';

      categoryTotals[category] =
        (categoryTotals[category] || 0) + tx.amount;
    });

  // Colors for pie chart categories
  const colors = [
    '#6B46FF',
    '#EF4444',
    '#F59E0B',
    '#3B82F6',
    '#EC4899',
    '#10B981'
  ];

  // Prepare data for the pie chart
  const pieData = Object.entries(categoryTotals)
    .map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    }))
    .sort((a, b) => b.value - a.value);

  // Get the current month for budget data
  const currentMonthName = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });

  // Fetch the current month's budget
  const budget = await getBudgetForMonth(currentMonthName);

  // Calculate remaining days in the current month
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysLeft = daysInMonth - now.getDate();

  // Prepare budget overview for Dashboard
  const budgetOverview = {
    totalBudget: budget?.totalBudget || 0,
    totalSpent: monthlyExpenses,
    daysLeft,

    categories: (budget?.categories || []).map((cat) => ({
      name: cat.name,
      spent: cat.spent,
      total: cat.budget,
      color: cat.iconColor || '#6B46FF',
      warning: cat.spent > cat.budget
    }))
  };

  return {
    ...mockDashboardData,
    lineChartData,
    
    

    summary: {
      totalBalance: totalIncome - totalExpenses,
      balanceChange: '',
      balancePeriod: '',

      monthlyIncome,
      incomeChange: '',
      incomePeriod: '',

      monthlyExpenses,
      expenseChange: '',
      expensePeriod: '',

      savingsThisMonth: savings,
      savingsRate: `${savingsRate}%`,
      savingsSubtext: 'of income saved',

      
    },

    budgetOverview,
    pieData,
  };
};

/**
 * Fetches budget overview metrics.
 * 
 * @returns {Promise<typeof mockDashboardData.budgetOverview>}
 */
export const getBudgetOverview = async () => {
  return Promise.resolve({ ...mockDashboardData.budgetOverview });
};

export default {
  getDashboardSummary,
  getBudgetOverview,
};
