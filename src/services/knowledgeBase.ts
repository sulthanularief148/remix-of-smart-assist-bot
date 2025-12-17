// RAG Knowledge Base - Static FAQ and Help Documentation

export interface KnowledgeItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

export const KNOWLEDGE_BASE: KnowledgeItem[] = [
  {
    id: 'kb_001',
    category: 'Account',
    question: 'How do I create an account?',
    answer: 'To create an account on eRecharge, click on the "Sign Up" button on the login page. Enter your email address, create a secure password, and provide your name. You will receive a verification email to confirm your account.',
    keywords: ['create', 'account', 'signup', 'register', 'new'],
  },
  {
    id: 'kb_002',
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'To reset your password, click on "Forgot Password" on the login page. Enter your registered email address and we will send you a password reset link. The link is valid for 24 hours.',
    keywords: ['reset', 'password', 'forgot', 'change'],
  },
  {
    id: 'kb_003',
    category: 'Recharge',
    question: 'What types of recharges are supported?',
    answer: 'eRecharge supports mobile recharges (prepaid and postpaid), DTH recharges (Tata Sky, Dish TV, Airtel Digital TV, etc.), utility bill payments (electricity, water, gas), and broadband bill payments.',
    keywords: ['recharge', 'types', 'mobile', 'dth', 'bill', 'supported'],
  },
  {
    id: 'kb_004',
    category: 'Payments',
    question: 'What payment methods are accepted?',
    answer: 'We accept various payment methods including credit cards, debit cards, UPI, net banking, and wallet payments. All transactions are secured with 256-bit SSL encryption.',
    keywords: ['payment', 'methods', 'credit', 'debit', 'upi', 'netbanking', 'wallet'],
  },
  {
    id: 'kb_005',
    category: 'Refunds',
    question: 'How do I request a refund?',
    answer: 'If a transaction fails but the amount is debited, refunds are automatically processed within 5-7 business days. For other refund requests, contact our support team through the Help section or email support@erecharge.com.',
    keywords: ['refund', 'money', 'back', 'failed', 'transaction'],
  },
  {
    id: 'kb_006',
    category: 'Security',
    question: 'Is my data secure?',
    answer: 'Yes, we take security very seriously. All data is encrypted using industry-standard SSL/TLS protocols. We never store your complete card details. Our platform is PCI-DSS compliant and undergoes regular security audits.',
    keywords: ['security', 'secure', 'data', 'safe', 'encryption', 'privacy'],
  },
  {
    id: 'kb_007',
    category: 'Transactions',
    question: 'How can I view my transaction history?',
    answer: 'You can view your transaction history by clicking on "Transactions" in the dashboard. You can filter transactions by date, type, and status. You can also download your transaction history as a PDF or CSV file.',
    keywords: ['transaction', 'history', 'view', 'past', 'records'],
  },
  {
    id: 'kb_008',
    category: 'Support',
    question: 'How do I contact customer support?',
    answer: 'You can contact our customer support through multiple channels: Email us at support@erecharge.com, call our helpline at 1800-123-4567 (available 24/7), or use the live chat feature in the app. Our average response time is under 2 hours.',
    keywords: ['contact', 'support', 'help', 'customer', 'service', 'call'],
  },
  {
    id: 'kb_009',
    category: 'Offers',
    question: 'Are there any cashback offers?',
    answer: 'Yes! We regularly offer cashback and discounts on recharges. Check the "Offers" section in your dashboard for current promotions. New users get a 10% cashback on their first recharge (up to ₹50).',
    keywords: ['cashback', 'offer', 'discount', 'promo', 'code', 'deal'],
  },
  {
    id: 'kb_010',
    category: 'Account',
    question: 'How do I update my profile information?',
    answer: 'To update your profile, go to Settings > Profile. You can update your name, phone number, and email address. Note that changing your email will require verification of the new email address.',
    keywords: ['update', 'profile', 'information', 'edit', 'change', 'details'],
  },
];

// Simple keyword-based search for RAG simulation
export const searchKnowledge = (query: string): KnowledgeItem[] => {
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/);
  
  const scored = KNOWLEDGE_BASE.map(item => {
    let score = 0;
    
    // Check keywords
    for (const keyword of item.keywords) {
      if (queryLower.includes(keyword)) {
        score += 3;
      }
      for (const word of queryWords) {
        if (keyword.includes(word) || word.includes(keyword)) {
          score += 1;
        }
      }
    }
    
    // Check question
    if (item.question.toLowerCase().includes(queryLower)) {
      score += 5;
    }
    
    return { item, score };
  });
  
  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(s => s.item);
};
