import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { ChatTrigger } from '@/components/chat/ChatTrigger';
import { Button } from '@/components/ui/button';
import { 
  Zap, 
  LogOut, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownRight,
  Clock,
  TrendingUp,
  User,
  CreditCard
} from 'lucide-react';
import { fetchTransactions, fetchAccountBalance, fetchRecentActivity } from '@/services/dummyApi';
import { Transaction } from '@/types';

const Dashboard: React.FC = () => {
  const { user, logout, isAuthenticated, sessionToken } = useAuth();
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activity, setActivity] = useState<{ transactions: number; totalSpent: number } | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const loadData = async () => {
      if (sessionToken) {
        const [balanceData, txData, activityData] = await Promise.all([
          fetchAccountBalance(sessionToken),
          fetchTransactions(sessionToken, 5),
          fetchRecentActivity(sessionToken),
        ]);
        setBalance(balanceData.balance);
        setTransactions(txData);
        setActivity(activityData);
      }
    };
    loadData();
  }, [sessionToken]);

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (!isAuthenticated) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-secondary';
      case 'pending': return 'text-amber-500';
      case 'failed': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'recharge': return <ArrowUpRight className="w-4 h-4" />;
      case 'refund': return <ArrowDownRight className="w-4 h-4" />;
      default: return <CreditCard className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">eRecharge</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="text-foreground font-medium hidden sm:inline">{user?.name}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your account activity.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-card rounded-xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Wallet className="w-5 h-5 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Balance</span>
            </div>
            <div className="text-3xl font-bold text-foreground">₹{balance.toFixed(2)}</div>
            <p className="text-sm text-muted-foreground mt-1">Available balance</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-secondary" />
              </div>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Spent</span>
            </div>
            <div className="text-3xl font-bold text-foreground">₹{activity?.totalSpent || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">Total this month</p>
          </div>

          <div className="bg-card rounded-xl p-6 border border-border shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                <Clock className="w-5 h-5 text-accent" />
              </div>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">Activity</span>
            </div>
            <div className="text-3xl font-bold text-foreground">{activity?.transactions || 0}</div>
            <p className="text-sm text-muted-foreground mt-1">Transactions completed</p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-card rounded-xl border border-border shadow-soft">
          <div className="p-6 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Recent Transactions</h2>
          </div>
          <div className="divide-y divide-border">
            {transactions.map(tx => (
              <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    tx.type === 'refund' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'
                  }`}>
                    {getTypeIcon(tx.type)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{tx.description}</p>
                    <p className="text-sm text-muted-foreground">{tx.id} • {tx.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${tx.type === 'refund' ? 'text-secondary' : 'text-foreground'}`}>
                    {tx.type === 'refund' ? '+' : '-'}₹{tx.amount}
                  </p>
                  <p className={`text-sm capitalize ${getStatusColor(tx.status)}`}>{tx.status}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Assistant CTA */}
        <div className="mt-8 gradient-hero rounded-xl p-8 text-center">
          <h3 className="text-xl font-bold text-primary-foreground mb-2">
            Need Help? Ask Our AI Assistant
          </h3>
          <p className="text-primary-foreground/80 mb-4">
            Get instant answers about your transactions, account, and more.
          </p>
          <Button
            variant="hero"
            size="lg"
            onClick={() => setIsChatOpen(true)}
          >
            Start Chatting
          </Button>
        </div>
      </main>

      {/* Chat Components */}
      <ChatTrigger onClick={() => setIsChatOpen(true)} isOpen={isChatOpen} />
      <ChatWindow isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
    </div>
  );
};

export default Dashboard;
