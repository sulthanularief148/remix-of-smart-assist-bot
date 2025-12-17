import { searchKnowledge } from './knowledgeBase';
import { 
  fetchUserProfile, 
  fetchTransactions, 
  fetchTransactionById, 
  fetchAccountBalance,
  fetchRecentActivity 
} from './dummyApi';

export type IntentType = 'rag' | 'api' | 'greeting' | 'unknown';

export interface IntentResult {
  type: IntentType;
  confidence: number;
  apiFunction?: string;
  parameters?: Record<string, string>;
  ragResults?: { question: string; answer: string }[];
}

// Intent patterns for API calls
const API_PATTERNS = [
  { pattern: /transaction\s*(id|number|#)?\s*[:=]?\s*([A-Z0-9]+)/i, api: 'fetchTransactionById', paramExtract: (m: RegExpMatchArray) => ({ transactionId: m[2] }) },
  { pattern: /what.*my.*transaction.*id/i, api: 'fetchTransactions', paramExtract: () => ({ limit: '5' }) },
  { pattern: /(show|get|fetch|list).*transactions?/i, api: 'fetchTransactions', paramExtract: () => ({}) },
  { pattern: /(what|check|show).*balance/i, api: 'fetchAccountBalance', paramExtract: () => ({}) },
  { pattern: /(my|show|get).*profile/i, api: 'fetchUserProfile', paramExtract: () => ({}) },
  { pattern: /(recent|last).*activity/i, api: 'fetchRecentActivity', paramExtract: () => ({}) },
  { pattern: /how much.*spent/i, api: 'fetchRecentActivity', paramExtract: () => ({}) },
  { pattern: /account.*status/i, api: 'fetchUserProfile', paramExtract: () => ({}) },
];

const GREETING_PATTERNS = [
  /^(hi|hello|hey|good\s*(morning|afternoon|evening)|greetings)/i,
  /^(thanks|thank you|bye|goodbye)/i,
];

export const detectIntent = (query: string): IntentResult => {
  const queryLower = query.toLowerCase().trim();
  
  // Check for greetings first
  for (const pattern of GREETING_PATTERNS) {
    if (pattern.test(queryLower)) {
      return { type: 'greeting', confidence: 0.95 };
    }
  }
  
  // Check for API patterns
  for (const { pattern, api, paramExtract } of API_PATTERNS) {
    const match = query.match(pattern);
    if (match) {
      return {
        type: 'api',
        confidence: 0.9,
        apiFunction: api,
        parameters: paramExtract(match),
      };
    }
  }
  
  // Check knowledge base (RAG)
  const ragResults = searchKnowledge(query);
  if (ragResults.length > 0) {
    return {
      type: 'rag',
      confidence: 0.8,
      ragResults: ragResults.map(r => ({ question: r.question, answer: r.answer })),
    };
  }
  
  return { type: 'unknown', confidence: 0.3 };
};

// Execute API call based on detected intent
export const executeApiCall = async (
  apiFunction: string, 
  sessionToken: string,
  parameters: Record<string, string>
): Promise<string> => {
  try {
    switch (apiFunction) {
      case 'fetchUserProfile': {
        const profile = await fetchUserProfile(sessionToken);
        return `Here's your profile information:\n\n**Name:** ${profile.name}\n**Email:** ${profile.email}\n**Phone:** ${profile.phone}\n**Account Status:** ${profile.accountStatus}\n**Balance:** ₹${profile.balance.toFixed(2)}\n**Member Since:** ${profile.createdAt}`;
      }
      
      case 'fetchTransactions': {
        const limit = parameters.limit ? parseInt(parameters.limit) : 5;
        const transactions = await fetchTransactions(sessionToken, limit);
        if (transactions.length === 0) {
          return 'No transactions found.';
        }
        const txList = transactions.map(t => 
          `• **${t.id}** - ₹${t.amount} - ${t.description} (${t.status})`
        ).join('\n');
        return `Here are your recent transactions:\n\n${txList}`;
      }
      
      case 'fetchTransactionById': {
        const tx = await fetchTransactionById(sessionToken, parameters.transactionId);
        if (!tx) {
          return `Transaction with ID "${parameters.transactionId}" not found. Please check the transaction ID and try again.`;
        }
        return `**Transaction Details**\n\n**ID:** ${tx.id}\n**Amount:** ₹${tx.amount}\n**Type:** ${tx.type}\n**Status:** ${tx.status}\n**Date:** ${tx.date}\n**Description:** ${tx.description}`;
      }
      
      case 'fetchAccountBalance': {
        const { balance, currency } = await fetchAccountBalance(sessionToken);
        return `Your current account balance is **₹${balance.toFixed(2)}** (${currency}).`;
      }
      
      case 'fetchRecentActivity': {
        const activity = await fetchRecentActivity(sessionToken);
        return `**Recent Activity Summary**\n\n**Completed Transactions:** ${activity.transactions}\n**Total Spent:** ₹${activity.totalSpent}\n**Last Active:** ${activity.lastActive}`;
      }
      
      default:
        return 'Sorry, I encountered an error processing your request.';
    }
  } catch (error) {
    console.error('API call error:', error);
    return 'Sorry, I encountered an error processing your request. Please try again.';
  }
};

// Generate greeting response
export const generateGreetingResponse = (query: string): string => {
  const queryLower = query.toLowerCase();
  
  if (/thank/i.test(queryLower)) {
    return "You're welcome! Is there anything else I can help you with?";
  }
  
  if (/bye|goodbye/i.test(queryLower)) {
    return "Goodbye! Have a great day. Feel free to come back if you need any assistance.";
  }
  
  return "Hello! I'm your eRecharge assistant. I can help you with:\n\n• Checking your account balance\n• Viewing transaction history\n• Looking up specific transactions\n• Answering questions about our services\n\nHow can I assist you today?";
};

// Generate unknown intent response
export const generateUnknownResponse = (): string => {
  return "I'm not sure I understand your question. Here are some things I can help with:\n\n• **Account info:** \"Show my profile\" or \"What's my balance?\"\n• **Transactions:** \"Show my transactions\" or \"Transaction ID TXN001\"\n• **Help topics:** \"How do I reset my password?\" or \"What payment methods are accepted?\"\n\nPlease try rephrasing your question or ask about one of these topics.";
};
