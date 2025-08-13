

import React from 'react';
import type { PlatformScore, LlmProvider } from '../types.ts';

const TrendIndicator: React.FC<{ change: number }> = ({ change }) => {
    const isIncrease = change >= 0;
    const color = isIncrease ? 'text-green-400' : 'text-red-400';
    const arrow = isIncrease ? '↑' : '↓';
    return (
        <span className={`flex items-center text-xs font-medium ${color}`}>
            {arrow} {Math.abs(change)}%
        </span>
    );
};

interface PlatformScoresProps {
    platformScores: PlatformScore[];
    onPlatformSelect: (platform: LlmProvider) => void;
}

const PlatformScores: React.FC<PlatformScoresProps> = ({ platformScores, onPlatformSelect }) => {
    return (
        <div className="bg-card border border-border p-4 sm:p-6 rounded-lg shadow-sm h-full">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">Platform Scores</h3>
            <ul role="list" className="divide-y divide-border">
                {platformScores.map((platform) => (
                    <li key={platform.provider}>
                        <button 
                            onClick={() => onPlatformSelect(platform.provider)}
                            className="w-full flex items-center justify-between py-3.5 text-left hover:bg-accent -mx-6 px-6 transition-colors rounded-md"
                            aria-label={`View details for ${platform.provider}`}
                        >
                            <p className="text-sm font-medium text-foreground">{platform.provider}</p>
                            <div className="flex items-center space-x-4">
                                <span className="text-sm font-semibold text-foreground">{platform.score}</span>
                                <TrendIndicator change={platform.change} />
                            </div>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default PlatformScores;