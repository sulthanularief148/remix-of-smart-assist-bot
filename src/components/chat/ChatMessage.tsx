import React from 'react';
import { cn } from '@/lib/utils';
import { Message } from '@/types';
import { Bot, User, Database, FileText } from 'lucide-react';

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  
  const getIcon = () => {
    if (isUser) return <User className="w-4 h-4" />;
    if (message.type === 'api_response') return <Database className="w-4 h-4" />;
    if (message.type === 'rag_response') return <FileText className="w-4 h-4" />;
    return <Bot className="w-4 h-4" />;
  };

  const getSourceBadge = () => {
    if (!message.metadata?.source) return null;
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
        {message.metadata.source}
      </span>
    );
  };

  return (
    <div
      className={cn(
        'flex gap-3 animate-slide-up',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <div
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
          isUser ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
        )}
      >
        {getIcon()}
      </div>
      
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-4 py-3',
          isUser
            ? 'bg-chat-user text-primary-foreground rounded-tr-sm'
            : 'bg-chat-assistant text-chat-assistant-foreground rounded-tl-sm'
        )}
      >
        <div className="flex items-center gap-2 mb-1">
          {getSourceBadge()}
        </div>
        <div className="text-sm whitespace-pre-wrap leading-relaxed">
          {message.content.split('\n').map((line, i) => {
            // Handle bold text
            const parts = line.split(/(\*\*[^*]+\*\*)/g);
            return (
              <React.Fragment key={i}>
                {parts.map((part, j) => {
                  if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={j}>{part.slice(2, -2)}</strong>;
                  }
                  return part;
                })}
                {i < message.content.split('\n').length - 1 && <br />}
              </React.Fragment>
            );
          })}
        </div>
        <div className="text-xs opacity-60 mt-2">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};
