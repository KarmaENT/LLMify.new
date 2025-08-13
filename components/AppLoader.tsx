import React, { useState, useEffect } from 'react';

const loadingMessages = [
    "Connecting to LLMify Intelligence Engine...",
    "Analyzing your brand profile...",
    "Generating real-time analytics...",
    "Building your personalized dashboard...",
    "Just a moment, the insights are worth it...",
];

interface AppLoaderProps {
    error?: string;
}

const AppLoader: React.FC<AppLoaderProps> = ({ error }) => {
    const [currentMessage, setCurrentMessage] = useState(loadingMessages[0]);
    
    useEffect(() => {
        if (!error) {
            const interval = setInterval(() => {
                setCurrentMessage(prev => {
                    const currentIndex = loadingMessages.indexOf(prev);
                    const nextIndex = (currentIndex + 1) % loadingMessages.length;
                    return loadingMessages[nextIndex];
                });
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center h-full w-full text-center p-4">
             <div className="flex items-center justify-center mb-8">
                <h1 className="text-4xl font-bold text-foreground">
                    LLM<span className="text-primary">ify</span>
                </h1>
            </div>
            {error ? (
                 <div className="text-destructive">
                    <h3 className="text-lg font-semibold">An Error Occurred</h3>
                    <p>{error}</p>
                </div>
            ) : (
                <>
                    <div className="relative mb-6">
                         <div className="w-20 h-20 border-4 border-accent rounded-full"></div>
                         <div className="absolute inset-0 w-20 h-20 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">Loading Your Dashboard</h3>
                    <p className="text-muted-foreground mt-2 transition-opacity duration-500">{currentMessage}</p>
                </>
            )}
        </div>
    );
};

export default AppLoader;
