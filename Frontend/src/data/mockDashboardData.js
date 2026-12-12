/**
 * Mock Dashboard Data Source
 * 
 * Provides mock aggregates for the Dashboard view.
 * Kept separate from presentation and transaction list to preserve existing UI numbers.
 * TO BE CONFIRMED BY BACKEND DEVELOPER: Dashboard aggregation endpoints and summary contracts.
 */

export const mockDashboardData = {
  summary: {
    totalBalance: 42500,
    balanceChange: '+2.4%',
    balancePeriod: 'vs last month',
    monthlyIncome: 68000,
    incomeChange: '+12%',
    incomePeriod: 'vs last month',
    monthlyExpenses: 32600,
    expenseChange: '+4.1%',
    expensePeriod: 'vs last month',
    savingsThisMonth: 35400,
    savingsRate: '52%',
    savingsSubtext: 'of income saved',
  },

  lineChartData: [
    { name: 'Apr', income: 40000, expense: 24000 },
    { name: 'May', income: 30000, expense: 13980 },
    { name: 'Jun', income: 40000, expense: 38000 },
    { name: 'Jul', income: 27800, expense: 39080 },
    { name: 'Aug', income: 58900, expense: 48000 },
    { name: 'Sep', income: 68000, expense: 32600 },
  ],

  categorySpending: [
    { name: 'Housing', value: 14500, color: '#6B46FF' },
    { name: 'Shopping', value: 5400, color: '#EF4444' },
    { name: 'Food & Dining', value: 6200, color: '#F59E0B' },
    { name: 'Transport', value: 3150, color: '#3B82F6' },
    { name: 'Entertainment', value: 1800, color: '#EC4899' },
  ],

  budgetOverview: {
    totalBudget: 40000,
    totalSpent: 32600,
    daysLeft: 9,
    categories: [
      { name: 'Food & Dining', spent: 6200, total: 8000, color: '#F59E0B', warning: false },
      { name: 'Shopping', spent: 5400, total: 5000, color: '#EF4444', warning: true },
      { name: 'Housing', spent: 14500, total: 15000, color: '#6B46FF', warning: false },
    ],
  },

  pendingSplits: [
    { id: 1, name: 'Rahul Sharma', desc: 'Dinner with Friends', date: 'Sep 20', amount: 300, avatar: 'RS', color: '#F59E0B' },
    { id: 2, name: 'Rohit Singh', desc: 'Dinner with Friends', date: 'Sep 20', amount: 300, avatar: 'RS', color: '#6B46FF' },
    { id: 3, name: 'Priya Gupta', desc: 'Goa Trip', date: 'Sep 10', amount: 2000, avatar: 'PG', color: '#EC4899' },
  ],
};

export default mockDashboardData;
