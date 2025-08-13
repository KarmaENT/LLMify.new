
import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { useChat } from '../hooks/useChat.ts';
import type { BrandData, ChatMessage } from '../types.ts';
import { Button } from './ui/Button.tsx';
import { Textarea } from './ui/Textarea.tsx';
import { Card, CardContent, CardHeader } from './ui/Card.tsx';

const AssistantIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/>
        <path d="M15.5 8.5 14 10l1.5 1.5L14 13"/>
        <path d="m10 14 1.5-1.5L10 11l1.5-1.5"/>
    </svg>
);

const CloseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/>
        <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
);

const SendIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
       <path d="m5 12 7-7 7 7"/>
       <path d="M12 19V5"/>
    </svg>
);

const ChatMessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isModel = message.role === 'model';
    return (
        <div className={`flex items-start gap-3 ${!isModel && 'justify-end'}`}>
            <div className={`rounded-lg px-3 py-2 max-w-[80%] whitespace-pre-wrap ${isModel ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}>
                <p className="text-sm">{message.text}</p>
                 {isModel && message.text.length === 0 && (
                    <div className="flex items-center space-x-1">
                        <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                        <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                        <span className="h-1.5 w-1.5 bg-current rounded-full animate-pulse"></span>
                    </div>
                )}
            </div>
        </div>
    );
};


interface ChatAssistantProps {
  brandData: BrandData & { companyName: string };
}

const ChatAssistant: React.FC<ChatAssistantProps> = ({ brandData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const { messages, isLoading, error, sendMessage } = useChat(brandData);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages]);

    useLayoutEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [input]);

    const handleSend = () => {
        if (input.trim()) {
            sendMessage(input);
            setInput('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    return (
        <>
            <div className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${isOpen ? 'opacity-0 scale-90 pointer-events-none' : 'opacity-100 scale-100'}`}>
                <Button 
                    size="lg"
                    className="rounded-full w-16 h-16 shadow-lg"
                    onClick={() => setIsOpen(true)}
                    aria-label="Open chat assistant"
                >
                    <AssistantIcon />
                </Button>
            </div>
            
            <div className={`fixed bottom-6 right-6 z-50 w-[400px] h-[600px] transition-all duration-300 ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'}`}>
                <Card className="w-full h-full flex flex-col shadow-2xl">
                    <CardHeader className="flex-row items-center justify-between p-4 border-b border-border">
                        <div className="flex items-center gap-2">
                           <AssistantIcon />
                           <h3 className="font-semibold text-lg">LLMify Assistant</h3>
                        </div>
                        <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => setIsOpen(false)} aria-label="Close chat">
                            <CloseIcon />
                        </Button>
                    </CardHeader>
                    <CardContent className="flex-1 p-4 overflow-y-auto">
                       <div className="space-y-4">
                            {messages.map((msg, i) => <ChatMessageBubble key={i} message={msg} />)}
                            <div ref={messagesEndRef} />
                        </div>
                    </CardContent>
                    <div className="p-4 border-t border-border bg-card">
                        {error && <p className="text-destructive text-xs mb-2">{error}</p>}
                        <div className="flex items-center gap-2 relative">
                            <Textarea
                                ref={textareaRef}
                                placeholder="Ask about your brand..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                disabled={isLoading}
                                className="pr-12 resize-none max-h-28 overflow-y-auto"
                                rows={1}
                            />
                            <Button 
                                size="sm" 
                                className="absolute right-2 top-2 p-2 h-8 w-8"
                                onClick={handleSend} 
                                disabled={isLoading || !input.trim()}
                                aria-label="Send message"
                            >
                                <SendIcon />
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </>
    );
};

export default ChatAssistant;
