/**
 * Mock Data for Split & Friends
 * 
 * Provides initial friends and shared expenses.
 * All summary cards and friend balances are computed dynamically from these records.
 */

export const INITIAL_FRIENDS = [
  {
    id: 'f1',
    name: 'Rahul Sharma',
    email: 'rahul@email.com',
    initial: 'R',
    color: '#F59E0B', // Orange
  },
  {
    id: 'f2',
    name: 'Aman Verma',
    email: 'aman@email.com',
    initial: 'A',
    color: '#3B82F6', // Blue
  },
  {
    id: 'f3',
    name: 'Rohit Singh',
    email: 'rohit@email.com',
    initial: 'R',
    color: '#8B5CF6', // Purple
  },
  {
    id: 'f4',
    name: 'Priya Gupta',
    email: 'priya@email.com',
    initial: 'P',
    color: '#EC4899', // Pink
  },
  {
    id: 'f5',
    name: 'Neha Joshi',
    email: 'neha@email.com',
    initial: 'N',
    color: '#10B981', // Green
  },
];

export const INITIAL_SPLITS = [
  {
    id: 'split-1',
    title: 'Dinner with Friends',
    category: 'food',
    totalAmount: 1200,
    date: 'Sep 20',
    paidBy: 'user', // Paid by current user
    participants: ['user', 'f1', 'f2', 'f3'], // 4 people: You, Rahul, Aman, Rohit
    splitMethod: 'equal',
    debts: [
      { debtorId: 'f1', creditorId: 'user', amount: 300, status: 'pending' },
      { debtorId: 'f2', creditorId: 'user', amount: 300, status: 'settled' },
      { debtorId: 'f3', creditorId: 'user', amount: 300, status: 'pending' },
    ],
  },
  {
    id: 'split-2',
    title: 'Cab to Airport',
    category: 'transport',
    totalAmount: 800,
    date: 'Sep 22',
    paidBy: 'f2', // Paid by Aman (or Rahul)
    participants: ['f2', 'user'], // 2 people
    splitMethod: 'equal',
    debts: [
      { debtorId: 'user', creditorId: 'f2', amount: 400, status: 'pending' },
    ],
  },
  {
    id: 'split-3',
    title: 'Hostel Groceries',
    category: 'groceries',
    totalAmount: 1500,
    date: 'Sep 18',
    paidBy: 'user',
    participants: ['user', 'f4', 'f5'], // 3 people: You, Priya, Neha
    splitMethod: 'equal',
    debts: [
      { debtorId: 'f4', creditorId: 'user', amount: 500, status: 'pending' },
      { debtorId: 'f5', creditorId: 'user', amount: 500, status: 'settled' },
    ],
  },
  {
    id: 'split-4',
    title: 'Hostel Supplies',
    category: 'supplies',
    totalAmount: 2400,
    date: 'Sep 10',
    paidBy: 'user',
    participants: ['user', 'f1', 'f3', 'f4'], // 4 people: You, Rahul, Rohit, Priya
    splitMethod: 'equal',
    debts: [
      { debtorId: 'f1', creditorId: 'user', amount: 600, status: 'pending' },
      { debtorId: 'f3', creditorId: 'user', amount: 300, status: 'pending' },
      { debtorId: 'f4', creditorId: 'user', amount: 500, status: 'pending' },
    ],
  },
  {
    id: 'split-5',
    title: 'Movie Tickets',
    category: 'entertainment',
    totalAmount: 1200,
    date: 'Sep 15',
    paidBy: 'f2',
    participants: ['f2', 'user', 'f5'],
    splitMethod: 'equal',
    debts: [
      { debtorId: 'user', creditorId: 'f2', amount: 400, status: 'settled' },
      { debtorId: 'f5', creditorId: 'f2', amount: 400, status: 'settled' },
    ],
  },
  {
    id: 'split-6',
    title: 'Weekend Brunch',
    category: 'food',
    totalAmount: 1600,
    date: 'Aug 28',
    paidBy: 'user',
    participants: ['user', 'f1', 'f3', 'f4'],
    splitMethod: 'equal',
    debts: [
      { debtorId: 'f1', creditorId: 'user', amount: 400, status: 'settled' },
      { debtorId: 'f3', creditorId: 'user', amount: 400, status: 'settled' },
      { debtorId: 'f4', creditorId: 'user', amount: 400, status: 'settled' },
    ],
  },
];
