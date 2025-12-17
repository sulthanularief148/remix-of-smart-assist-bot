import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Sparkles, X, Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { Message } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { 
  detectIntent, 
  executeApiCall, 
  generateGreetingResponse, 
  generateUnknownResponse 
} from '@/services/intentDetection';
import { cn } from '@/lib/utils';

interface ChatWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { sessionToken } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen && !isMinimized && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen, isMinimized]);

  // Add welcome message on first open
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I'm your eRecharge assistant. I can help you with:\n\n• Checking your account balance\n• Viewing transaction history\n• Looking up specific transactions\n• Answering questions about our services\n\nHow can I assist you today?",
        timestamp: new Date(),
        type: 'text',
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, messages.length]);

  const processQuery = useCallback(async (query: string): Promise<Message> => {
    const intent = detectIntent(query);
    
    let content: string;
    let type: Message['type'] = 'text';
    let metadata: Message['metadata'] = {};

    switch (intent.type) {
      case 'greeting':
        content = generateGreetingResponse(query);
        break;
        
      case 'api':
        if (intent.apiFunction && sessionToken) {
          content = await executeApiCall(intent.apiFunction, sessionToken, intent.parameters || {});
          type = 'api_response';
          metadata = { source: 'API', apiCalled: intent.apiFunction };
        } else {
          content = 'Please log in to access your account information.';
        }
        break;
        
      case 'rag':
        if (intent.ragResults && intent.ragResults.length > 0) {
          content = intent.ragResults[0].answer;
          type = 'rag_response';
          metadata = { source: 'Knowledge Base' };
        } else {
          content = generateUnknownResponse();
        }
        break;
        
      default:
        content = generateUnknownResponse();
    }

    return {
      id: `msg_${Date.now()}`,
      role: 'assistant',
      content,
      timestamp: new Date(),
      type,
      metadata,
    };
  }, [sessionToken]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
      type: 'text',
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));

    const response = await processQuery(userMessage.content);
    setIsTyping(false);
    setMessages(prev => [...prev, response]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 bg-card rounded-2xl shadow-soft border border-border overflow-hidden transition-all duration-300 z-50',
        isMinimized ? 'w-72 h-14' : 'w-96 h-[32rem]'
      )}
    >
      {/* Header */}
      <div className="gradient-primary text-primary-foreground px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          <span className="font-semibold">eRecharge Assistant</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
            onClick={() => setIsMinimized(!isMinimized)}
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-primary-foreground hover:bg-primary-foreground/20"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="flex-1 h-[calc(100%-8rem)] overflow-y-auto p-4 space-y-4">
            {messages.map(message => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isTyping && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-border p-3">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1"
                disabled={isTyping}
              />
              <Button
                variant="chat"
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
