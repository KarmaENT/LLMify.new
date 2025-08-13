
import React from 'react';
import type { AnalysisCategory } from '../types.ts';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/Accordion.tsx';

interface AnalysisBreakdownProps {
  breakdown: AnalysisCategory[];
}

const ScoreBadge: React.FC<{ score: number }> = ({ score }) => {
    const getRingColor = (s: number) => {
        if (s >= 70) return 'bg-green-400/20 text-green-400';
        if (s >= 40) return 'bg-yellow-400/20 text-yellow-400';
        return 'bg-red-500/20 text-red-400';
    };

    return (
        <div className={`flex items-center justify-center h-8 w-12 rounded-md text-sm font-semibold ${getRingColor(score)}`}>
            {score}
        </div>
    );
};

const SuggestionIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 text-primary mt-1">
        <path d="M12 2a10 10 0 1 0 10 10" />
        <path d="m16.2 7.8-6.4 6.4" />
        <path d="M14 14H7.6V7.6" />
    </svg>
);


const AnalysisBreakdown: React.FC<AnalysisBreakdownProps> = ({ breakdown }) => {
  return (
    <Accordion type="single" collapsible defaultValue="category-0">
        {breakdown.map((item, index) => (
            <AccordionItem value={`category-${index}`} key={item.category}>
                <AccordionTrigger>
                    <div className="flex items-center justify-between w-full">
                        <span className="font-semibold text-foreground">{item.category}</span>
                        <ScoreBadge score={item.score} />
                    </div>
                </AccordionTrigger>
                <AccordionContent>
                    <ul className="space-y-3 pl-4">
                        {item.suggestions.map((suggestion, sIndex) => (
                            <li key={sIndex} className="flex items-start gap-3">
                                <SuggestionIcon />
                                <p className="text-muted-foreground text-sm">{suggestion}</p>
                            </li>
                        ))}
                    </ul>
                </AccordionContent>
            </AccordionItem>
        ))}
    </Accordion>
  );
};

export default AnalysisBreakdown;
