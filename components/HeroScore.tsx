



import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button.tsx';

const RecalculateIcon: React.FC<{className?: string}> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
        <path d="M21 3v5h-5"/>
        <path d="M3 12a9 9 0 0 1 9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/>
        <path d="M3 21v-5h5"/>
    </svg>
);


interface HeroScoreProps {
  score: number;
  summary: string;
  isLoading: boolean;
  onViewFullReport: (score: number, summary: string) => void;
  onRecalculate: () => void;
}

const HeroScore: React.FC<HeroScoreProps> = ({ score, summary, isLoading, onViewFullReport, onRecalculate }) => {
    const [animatedScore, setAnimatedScore] = useState(0);
    const [strokeDash, setStrokeDash] = useState('0, 100');

    useEffect(() => {
        setAnimatedScore(0); // Reset animation on score change
    }, [score]);

    useEffect(() => {
        // Animate the score number
        if (animatedScore < score) {
            const timer = setTimeout(() => {
                setAnimatedScore(prev => Math.min(prev + 1, score));
            }, 15);
            return () => clearTimeout(timer);
        } else if (animatedScore > score) {
             const timer = setTimeout(() => {
                setAnimatedScore(prev => Math.max(prev - 1, score));
            }, 15);
            return () => clearTimeout(timer);
        }
    }, [animatedScore, score]);

    useEffect(() => {
        // Animate the SVG ring
        const timer = setTimeout(() => {
            setStrokeDash(`${score}, 100`);
        }, 100); // Small delay to ensure it animates on load
        return () => clearTimeout(timer);
    }, [score]);
    
    const getRingColor = (s: number) => {
        if (s >= 70) return 'text-green-400';
        if (s >= 40) return 'text-yellow-400';
        return 'text-red-500';
    };

    return (
        <div className="bg-card border border-border rounded-lg shadow-sm p-6 flex flex-col sm:flex-row items-center justify-between">
            <div className="flex items-center">
                <div className="relative w-28 h-28">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            className="text-accent"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                        />
                        <path
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            className={`${getRingColor(score)} transition-all duration-1000 ease-out`}
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeDasharray={strokeDash}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        {isLoading ? (
                             <div className="flex items-center justify-center">
                                <span className="h-3 w-3 bg-primary rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                <span className="h-3 w-3 bg-primary rounded-full animate-pulse [animation-delay:-0.15s] mx-1"></span>
                                <span className="h-3 w-3 bg-primary rounded-full animate-pulse"></span>
                            </div>
                        ) : (
                           <span className="text-4xl font-bold text-foreground">{animatedScore}</span>
                        )}
                    </div>
                </div>
                <div className="ml-6">
                    <h2 className="text-2xl font-bold text-foreground">Overall LLMEO Score</h2>
                    <p className="text-muted-foreground mt-1 max-w-md">{summary}</p>
                </div>
            </div>
            <div className="mt-6 sm:mt-0 flex space-x-2">
                 <Button onClick={onRecalculate} variant="secondary" disabled={isLoading}>
                    <RecalculateIcon className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                    {isLoading ? 'Recalculating...' : 'Recalculate'}
                 </Button>
                 <Button className="px-5 py-2.5" disabled={isLoading} onClick={() => onViewFullReport(score, summary)}>
                    View Full Report
                </Button>
            </div>
        </div>
    );
};

export default HeroScore;