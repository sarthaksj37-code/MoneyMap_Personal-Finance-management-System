/**
 * Mock Transactions Data Source
 * 
 * Illustrative frontend model for transactions.
 * NOTE: When the backend API contract is finalized, map these field names to the backend's response schema.
 * 
 * Schema:
 * - id: string | number
 * - title: string
 * - description: string
 * - type: 'expense' | 'income'
 * - amount: number (numeric, not preformatted string)
 * - category: string
 * - date: string (ISO 8601 YYYY-MM-DD or display date)
 * - paymentMethod: string ('UPI' | 'Card' | 'NetBanking' | 'Cash')
 */

export const mockTransactions = [
  {
    id: 'txn-001',
    title: 'Swiggy',
    description: 'Food delivery',
    type: 'expense',
    amount: 640,
    category: 'Food & Dining',
    date: '2026-09-27',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-002',
    title: 'Salary Credit',
    description: 'September salary',
    type: 'income',
    amount: 68000,
    category: 'Salary',
    date: '2026-09-26',
    paymentMethod: 'NetBanking',
  },
  {
    id: 'txn-003',
    title: 'Ola Cabs',
    description: 'Office commute',
    type: 'expense',
    amount: 180,
    category: 'Transport',
    date: '2026-09-26',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-004',
    title: 'Netflix India',
    description: 'Monthly subscription',
    type: 'expense',
    amount: 649,
    category: 'Entertainment',
    date: '2026-09-25',
    paymentMethod: 'Card',
  },
  {
    id: 'txn-005',
    title: 'Amazon',
    description: 'Home essentials',
    type: 'expense',
    amount: 2340,
    category: 'Shopping',
    date: '2026-09-24',
    paymentMethod: 'Card',
  },
  {
    id: 'txn-006',
    title: 'Apollo Pharmacy',
    description: 'Medicine',
    type: 'expense',
    amount: 890,
    category: 'Health',
    date: '2026-09-23',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-007',
    title: 'Rent — October',
    description: 'Monthly rent',
    type: 'expense',
    amount: 14500,
    category: 'Housing',
    date: '2026-09-21',
    paymentMethod: 'NetBanking',
  },
  {
    id: 'txn-008',
    title: 'Zomato',
    description: 'Lunch order',
    type: 'expense',
    amount: 310,
    category: 'Food & Dining',
    date: '2026-09-20',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-009',
    title: 'Cashback',
    description: 'Credit card rewards',
    type: 'income',
    amount: 1500,
    category: 'Other',
    date: '2026-09-18',
    paymentMethod: '',
  },
  {
    id: 'txn-010',
    title: 'Spotify Premium',
    description: 'Music subscription',
    type: 'expense',
    amount: 119,
    category: 'Entertainment',
    date: '2026-09-17',
    paymentMethod: 'Card',
  },
  {
    id: 'txn-011',
    title: 'MSEDCL Bill',
    description: 'Electricity bill',
    type: 'expense',
    amount: 750,
    category: 'Utilities',
    date: '2026-09-15',
    paymentMethod: 'NetBanking',
  },
  {
    id: 'txn-012',
    title: 'Gym Membership',
    description: 'Monthly plan',
    type: 'expense',
    amount: 800,
    category: 'Health',
    date: '2026-09-14',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-013',
    title: 'BigBasket',
    description: 'Groceries',
    type: 'expense',
    amount: 1240,
    category: 'Food & Dining',
    date: '2026-09-13',
    paymentMethod: 'UPI',
  },
  {
    id: 'txn-014',
    title: 'Scholarship',
    description: 'Semester grant',
    type: 'income',
    amount: 50000,
    category: 'Education',
    date: '2026-09-10',
    paymentMethod: 'NetBanking',
  },
  {
    id: 'txn-015',
    title: 'Freelance UI Design',
    description: 'Client project',
    type: 'income',
    amount: 25000,
    category: 'Freelance',
    date: '2026-09-05',
    paymentMethod: 'NetBanking',
  },
  {
    id: 'txn-016',
    title: 'Monthly Allowance',
    description: 'From parents',
    type: 'income',
    amount: 15000,
    category: 'Allowance',
    date: '2026-09-01',
    paymentMethod: 'NetBanking',
  },
];

export default mockTransactions;
