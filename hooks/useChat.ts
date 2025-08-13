
import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, Content } from '@google/genai';
import type { BrandData, ChatMessage } from '../types.ts';

const API_KEY = process.env.API_KEY;

type ChatBrandData = BrandData & { companyName?: string };

export const useChat = (brandData: ChatBrandData) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const chatRef = useRef<Chat | null>(null);

    // Initialize chat session
    useEffect(() => {
        if (!API_KEY) {
            setError("API key not found.");
            return;
        }

        const ai = new GoogleGenAI({ apiKey: API_KEY });
        const systemInstruction = `
You are "LLMify Assistant", a friendly and expert AI consultant specializing in LLM Engine Optimization (LLMEO).
You are helping a client understand their analytics dashboard and improve their online presence.
Your client's brand profile is as follows:
- Company Name: ${brandData.companyName || 'Not provided'}
- Industry: ${brandData.industry}
- Description: ${brandData.description}
- Core Keywords: ${brandData.keywords.join(', ')}

Use this information to provide tailored advice. Answer concisely and clearly.
You can answer questions about marketing strategy, content ideas, and LLMEO concepts.
You CANNOT access live data or metrics from the dashboard. If asked for specific numbers (like "What is my score?"), explain that you don't have live access but can give strategic advice based on their provided brand profile.
Do not make up data. Keep your responses helpful and conversational.
        `;

        const initialHistory: Content[] = [
            {
                role: 'user',
                parts: [{ text: "Hello!" }]
            },
            {
                role: 'model',
                parts: [{ text: "Hello! I'm the LLMify Assistant. How can I help you improve your brand's AI visibility today?" }]
            }
        ];
        
        chatRef.current = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction,
            },
            history: initialHistory,
        });

        // Set the initial message for the UI
        setMessages([{
            role: 'model',
            text: "Hello! I'm the LLMify Assistant. How can I help you improve your brand's AI visibility today?"
        }]);

    }, [brandData]);

    const sendMessage = async (messageText: string) => {
        if (!chatRef.current) {
            setError("Chat is not initialized.");
            return;
        }
        if (isLoading) return;

        setIsLoading(true);
        setError(null);

        const userMessage: ChatMessage = { role: 'user', text: messageText };
        setMessages(prev => [...prev, userMessage]);

        try {
            const stream = await chatRef.current.sendMessageStream({ message: messageText });
            
            let modelResponse = '';
            // Add a placeholder for the streaming response
            setMessages(prev => [...prev, { role: 'model', text: '' }]);

            for await (const chunk of stream) {
                modelResponse += chunk.text;
                setMessages(prev => prev.map((msg, index) => 
                    index === prev.length - 1 
                        ? { ...msg, text: modelResponse }
                        : msg
                ));
            }
        } catch (e: any) {
            console.error(e);
            const errorMessage = "Sorry, I encountered an error. Please try again.";
            setError(errorMessage);
            setMessages(prev => {
                const newMessages = [...prev];
                // If the last message is an empty model message, update it with the error.
                if (newMessages.length > 0 && newMessages[newMessages.length - 1].role === 'model' && newMessages[newMessages.length - 1].text === '') {
                    newMessages[newMessages.length - 1].text = errorMessage;
                    return newMessages;
                }
                // Otherwise, add a new error message
                return [...newMessages, { role: 'model', text: errorMessage }];
            });
        } finally {
            setIsLoading(false);
        }
    };

    return { messages, isLoading, error, sendMessage };
};
