import { Transaction, UserProfile } from '@/types';

// Simulated delay for API calls
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Dummy data
const TRANSACTIONS: Transaction[] = [
  { id: 'TXN001', amount: 500, status: 'completed', date: '2024-01-15', description: 'Mobile Recharge - Airtel', type: 'recharge' },
  { id: 'TXN002', amount: 1200, status: 'completed', date: '2024-01-14', description: 'DTH Recharge - Tata Sky', type: 'recharge' },
  { id: 'TXN003', amount: 299, status: 'pending', date: '2024-01-13', description: 'Electricity Bill Payment', type: 'payment' },
  { id: 'TXN004', amount: 150, status: 'failed', date: '2024-01-12', description: 'Mobile Recharge - Jio', type: 'recharge' },
  { id: 'TXN005', amount: 50, status: 'completed', date: '2024-01-11', description: 'Refund - Failed Transaction', type: 'refund' },
];

const USER_PROFILE: UserProfile = {
  id: 'user_001',
  name: 'Demo User',
  email: 'demo@erecharge.com',
  phone: '+91 9876543210',
  balance: 2450.75,
  accountStatus: 'active',
  createdAt: '2023-06-15',
};

// API Functions
export const fetchUserProfile = async (sessionToken: string): Promise<UserProfile> => {
  await delay(300);
  if (!sessionToken) throw new Error('Unauthorized');
  return USER_PROFILE;
};

export const fetchTransactions = async (sessionToken: string, limit?: number): Promise<Transaction[]> => {
  await delay(400);
  if (!sessionToken) throw new Error('Unauthorized');
  return limit ? TRANSACTIONS.slice(0, limit) : TRANSACTIONS;
};

export const fetchTransactionById = async (sessionToken: string, transactionId: string): Promise<Transaction | null> => {
  await delay(300);
  if (!sessionToken) throw new Error('Unauthorized');
  return TRANSACTIONS.find(t => t.id.toLowerCase() === transactionId.toLowerCase()) || null;
};

export const fetchAccountBalance = async (sessionToken: string): Promise<{ balance: number; currency: string }> => {
  await delay(200);
  if (!sessionToken) throw new Error('Unauthorized');
  return { balance: USER_PROFILE.balance, currency: 'INR' };
};

export const fetchRecentActivity = async (sessionToken: string): Promise<{ transactions: number; totalSpent: number; lastActive: string }> => {
  await delay(250);
  if (!sessionToken) throw new Error('Unauthorized');
  const completed = TRANSACTIONS.filter(t => t.status === 'completed');
  return {
    transactions: completed.length,
    totalSpent: completed.reduce((sum, t) => sum + t.amount, 0),
    lastActive: '2024-01-15',
  };
};
