import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChatTriggerProps {
  onClick: () => void;
  isOpen: boolean;
}

export const ChatTrigger: React.FC<ChatTriggerProps> = ({ onClick, isOpen }) => {
  if (isOpen) return null;

  return (
    <Button
      onClick={onClick}
      className="fixed bottom-4 right-4 h-14 w-14 rounded-full gradient-accent shadow-glow hover:scale-105 transition-transform duration-200 z-50"
      size="icon"
    >
      <MessageCircle className="w-6 h-6" />
    </Button>
  );
};
