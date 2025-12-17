import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Knowledge base for RAG
const KNOWLEDGE_BASE = [
  {
    category: 'Account',
    question: 'How do I create an account?',
    answer: 'To create an account on eRecharge, click on the "Sign Up" button on the login page. Enter your email address, create a secure password, and provide your name. You will receive a verification email to confirm your account.',
    keywords: ['create', 'account', 'signup', 'register', 'new'],
  },
  {
    category: 'Account',
    question: 'How do I reset my password?',
    answer: 'To reset your password, click on "Forgot Password" on the login page. Enter your registered email address and we will send you a password reset link. The link is valid for 24 hours.',
    keywords: ['reset', 'password', 'forgot', 'change'],
  },
  {
    category: 'Recharge',
    question: 'What types of recharges are supported?',
    answer: 'eRecharge supports mobile recharges (prepaid and postpaid), DTH recharges (Tata Sky, Dish TV, Airtel Digital TV, etc.), utility bill payments (electricity, water, gas), and broadband bill payments.',
    keywords: ['recharge', 'types', 'mobile', 'dth', 'bill', 'supported'],
  },
  {
    category: 'Payments',
    question: 'What payment methods are accepted?',
    answer: 'We accept various payment methods including credit cards, debit cards, UPI, net banking, and wallet payments. All transactions are secured with 256-bit SSL encryption.',
    keywords: ['payment', 'methods', 'credit', 'debit', 'upi', 'netbanking', 'wallet'],
  },
  {
    category: 'Refunds',
    question: 'How do I request a refund?',
    answer: 'If a transaction fails but the amount is debited, refunds are automatically processed within 5-7 business days. For other refund requests, contact our support team through the Help section or email support@erecharge.com.',
    keywords: ['refund', 'money', 'back', 'failed', 'transaction'],
  },
  {
    category: 'Security',
    question: 'Is my data secure?',
    answer: 'Yes, we take security very seriously. All data is encrypted using industry-standard SSL/TLS protocols. We never store your complete card details. Our platform is PCI-DSS compliant and undergoes regular security audits.',
    keywords: ['security', 'secure', 'data', 'safe', 'encryption', 'privacy'],
  },
  {
    category: 'Transactions',
    question: 'How can I view my transaction history?',
    answer: 'You can view your transaction history by clicking on "Transactions" in the dashboard. You can filter transactions by date, type, and status. You can also download your transaction history as a PDF or CSV file.',
    keywords: ['transaction', 'history', 'view', 'past', 'records'],
  },
  {
    category: 'Support',
    question: 'How do I contact customer support?',
    answer: 'You can contact our customer support through multiple channels: Email us at support@erecharge.com, call our helpline at 1800-123-4567 (available 24/7), or use the live chat feature in the app. Our average response time is under 2 hours.',
    keywords: ['contact', 'support', 'help', 'customer', 'service', 'call'],
  },
  {
    category: 'Offers',
    question: 'Are there any cashback offers?',
    answer: 'Yes! We regularly offer cashback and discounts on recharges. Check the "Offers" section in your dashboard for current promotions. New users get a 10% cashback on their first recharge (up to ₹50).',
    keywords: ['cashback', 'offer', 'discount', 'promo', 'code', 'deal'],
  },
];

// Dummy API data
const TRANSACTIONS = [
  { id: 'TXN001', amount: 500, status: 'completed', date: '2024-01-15', description: 'Mobile Recharge - Airtel', type: 'recharge' },
  { id: 'TXN002', amount: 1200, status: 'completed', date: '2024-01-14', description: 'DTH Recharge - Tata Sky', type: 'recharge' },
  { id: 'TXN003', amount: 299, status: 'pending', date: '2024-01-13', description: 'Electricity Bill Payment', type: 'payment' },
  { id: 'TXN004', amount: 150, status: 'failed', date: '2024-01-12', description: 'Mobile Recharge - Jio', type: 'recharge' },
  { id: 'TXN005', amount: 50, status: 'completed', date: '2024-01-11', description: 'Refund - Failed Transaction', type: 'refund' },
];

const USER_PROFILE = {
  name: 'Demo User',
  email: 'demo@erecharge.com',
  phone: '+91 9876543210',
  balance: 2450.75,
  accountStatus: 'active',
  createdAt: '2023-06-15',
};

// Tool definitions for LLM function calling
const tools = [
  {
    type: "function",
    function: {
      name: "get_user_profile",
      description: "Get the user's profile information including name, email, phone, balance, and account status",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "get_transactions",
      description: "Get the user's recent transactions. Optionally specify a limit.",
      parameters: {
        type: "object",
        properties: {
          limit: { type: "number", description: "Number of transactions to retrieve (default 5)" }
        },
        required: []
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_transaction_by_id",
      description: "Get details of a specific transaction by its ID",
      parameters: {
        type: "object",
        properties: {
          transaction_id: { type: "string", description: "The transaction ID to look up" }
        },
        required: ["transaction_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_account_balance",
      description: "Get the user's current account balance",
      parameters: { type: "object", properties: {}, required: [] }
    }
  },
  {
    type: "function",
    function: {
      name: "search_knowledge_base",
      description: "Search the knowledge base for FAQs and help documentation about eRecharge services",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "The search query" }
        },
        required: ["query"]
      }
    }
  }
];

// Execute tool calls
function executeTool(name: string, args: Record<string, unknown>): string {
  switch (name) {
    case "get_user_profile":
      return JSON.stringify(USER_PROFILE);
    
    case "get_transactions": {
      const limit = (args.limit as number) || 5;
      return JSON.stringify(TRANSACTIONS.slice(0, limit));
    }
    
    case "get_transaction_by_id": {
      const txId = (args.transaction_id as string)?.toUpperCase();
      const tx = TRANSACTIONS.find(t => t.id === txId);
      return tx ? JSON.stringify(tx) : JSON.stringify({ error: "Transaction not found" });
    }
    
    case "get_account_balance":
      return JSON.stringify({ balance: USER_PROFILE.balance, currency: "INR" });
    
    case "search_knowledge_base": {
      const query = (args.query as string)?.toLowerCase() || "";
      const queryWords = query.split(/\s+/);
      
      const scored = KNOWLEDGE_BASE.map(item => {
        let score = 0;
        for (const keyword of item.keywords) {
          if (query.includes(keyword)) score += 3;
          for (const word of queryWords) {
            if (keyword.includes(word) || word.includes(keyword)) score += 1;
          }
        }
        if (item.question.toLowerCase().includes(query)) score += 5;
        return { item, score };
      });
      
      const results = scored
        .filter(s => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(s => ({ question: s.item.question, answer: s.item.answer, category: s.item.category }));
      
      return JSON.stringify(results);
    }
    
    default:
      return JSON.stringify({ error: "Unknown tool" });
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an intelligent AI assistant for eRecharge, a mobile recharge and bill payment platform. You help users with their account, transactions, and general questions about the service.

You have access to tools to:
1. Get user profile information
2. Get transaction history
3. Look up specific transactions by ID
4. Check account balance
5. Search the knowledge base for FAQs

IMPORTANT GUIDELINES:
- Use the appropriate tool based on the user's query
- For account-related queries (balance, profile, transactions), use the relevant API tools
- For general questions about services, policies, or how-to guides, search the knowledge base
- Be helpful, concise, and professional
- Format monetary values with ₹ symbol
- If a transaction is not found, apologize and suggest checking the ID

When presenting transaction data, format it nicely with the following structure:
- Transaction ID
- Amount
- Status (highlight if pending or failed)
- Date
- Description`;

    // First call to determine if we need tools
    const initialResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        tools,
        tool_choice: "auto",
      }),
    });

    if (!initialResponse.ok) {
      const errorText = await initialResponse.text();
      console.error("AI gateway error:", initialResponse.status, errorText);
      
      if (initialResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (initialResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please check your plan." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${initialResponse.status}`);
    }

    const initialData = await initialResponse.json();
    const assistantMessage = initialData.choices[0].message;

    // Check if the model wants to call tools
    if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
      console.log("Tool calls requested:", assistantMessage.tool_calls.map((tc: { function: { name: string } }) => tc.function.name));
      
      // Execute all tool calls
      const toolResults = assistantMessage.tool_calls.map((toolCall: { id: string; function: { name: string; arguments: string } }) => {
        const args = JSON.parse(toolCall.function.arguments || "{}");
        const result = executeTool(toolCall.function.name, args);
        console.log(`Tool ${toolCall.function.name} result:`, result);
        return {
          role: "tool",
          tool_call_id: toolCall.id,
          content: result,
        };
      });

      // Second call with tool results
      const finalResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
            assistantMessage,
            ...toolResults,
          ],
        }),
      });

      if (!finalResponse.ok) {
        const errorText = await finalResponse.text();
        console.error("Final AI call error:", finalResponse.status, errorText);
        throw new Error(`AI gateway error: ${finalResponse.status}`);
      }

      const finalData = await finalResponse.json();
      const finalContent = finalData.choices[0].message.content;
      
      // Determine the source based on tools called
      const toolNames = assistantMessage.tool_calls.map((tc: { function: { name: string } }) => tc.function.name);
      const source = toolNames.includes("search_knowledge_base") ? "Knowledge Base" : "API";

      return new Response(JSON.stringify({ 
        content: finalContent,
        source,
        toolsCalled: toolNames,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // No tools needed, return direct response
    return new Response(JSON.stringify({ 
      content: assistantMessage.content,
      source: "AI",
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Chat function error:", error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : "An error occurred" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
