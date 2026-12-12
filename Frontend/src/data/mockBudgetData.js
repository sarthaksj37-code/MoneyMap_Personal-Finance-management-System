/**
 * Mock Budget Data
 * 
 * Illustrative frontend model for monthly and category budgets.
 * All amounts are stored as numeric values (not preformatted strings).
 * 
 * TO BE CONFIRMED BY BACKEND DEVELOPER:
 * - GET    /api/budgets?month={month}
 * - POST   /api/budgets/monthly
 * - POST   /api/budgets/category
 * - PUT    /api/budgets/category/:id
 */

export const mockBudgetData = {
  'October 2026': {
    month: 'October 2026',
    totalBudget: 12000,
    categories: [
      {
        id: 'bcat-01',
        name: 'Food & Dining',
        spent: 1800,
        budget: 2500,
        iconKey: 'food',
        iconBg: '#FEF3C7',
        iconColor: '#D97706',
      },
      {
        id: 'bcat-02',
        name: 'Hostel',
        spent: 2500,
        budget: 4000,
        iconKey: 'hostel',
        iconBg: '#F3E8FF',
        iconColor: '#8B5CF6',
      },
      {
        id: 'bcat-03',
        name: 'Transport',
        spent: 700,
        budget: 1500,
        iconKey: 'transport',
        iconBg: '#E0F2FE',
        iconColor: '#0284C7',
      },
      {
        id: 'bcat-04',
        name: 'Education',
        spent: 500,
        budget: 1000,
        iconKey: 'education',
        iconBg: '#D1FAE5',
        iconColor: '#10B981',
      },
      {
        id: 'bcat-05',
        name: 'Shopping',
        spent: 780,
        budget: 1000,
        iconKey: 'shopping',
        iconBg: '#FCE7F3',
        iconColor: '#EC4899',
      },
      {
        id: 'bcat-06',
        name: 'Other',
        spent: 500,
        budget: 2000,
        iconKey: 'other',
        iconBg: '#F1F5F9',
        iconColor: '#64748B',
      },
    ],
  },
  'September 2026': {
    month: 'September 2026',
    totalBudget: 14000,
    categories: [
      {
        id: 'bcat-sep-01',
        name: 'Food & Dining',
        spent: 2200,
        budget: 3000,
        iconKey: 'food',
        iconBg: '#FEF3C7',
        iconColor: '#D97706',
      },
      {
        id: 'bcat-sep-02',
        name: 'Hostel',
        spent: 4000,
        budget: 4000,
        iconKey: 'hostel',
        iconBg: '#F3E8FF',
        iconColor: '#8B5CF6',
      },
      {
        id: 'bcat-sep-03',
        name: 'Transport',
        spent: 1100,
        budget: 1500,
        iconKey: 'transport',
        iconBg: '#E0F2FE',
        iconColor: '#0284C7',
      },
      {
        id: 'bcat-sep-04',
        name: 'Education',
        spent: 900,
        budget: 1500,
        iconKey: 'education',
        iconBg: '#D1FAE5',
        iconColor: '#10B981',
      },
      {
        id: 'bcat-sep-05',
        name: 'Shopping',
        spent: 1200,
        budget: 1500,
        iconKey: 'shopping',
        iconBg: '#FCE7F3',
        iconColor: '#EC4899',
      },
    ],
  },
};

export const AVAILABLE_MONTHS = [
  'October 2026',
  'September 2026',
  'August 2026',
  'November 2026',
];

export default mockBudgetData;
