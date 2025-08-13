







import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import type { AlgorithmUpdate, TrendingKeyword, LlmProvider as LlmProviderType } from '../types.ts';
import { LlmProvider } from '../types.ts';

// UI Components
const ImpactBadge: React.FC<{ impact: 'High' | 'Medium' | 'Low' }> = ({ impact }) => {
    const baseClasses = "px-2 py-0.5 text-xs font-medium rounded-full";
    const variantClasses = {
        High: "bg-red-500/20 text-red-400",
        Medium: "bg-yellow-500/20 text-yellow-400",
        Low: "bg-green-500/20 text-green-400",
    };
    return <span className={`${baseClasses} ${variantClasses[impact]}`}>{impact}</span>;
};

const TrendArrow: React.FC<{ trend: 'up' | 'down' | 'stable' }> = ({ trend }) => {
    const trendClasses = {
        up: 'text-green-400',
        down: 'text-red-400',
        stable: 'text-muted-foreground rotate-90'
    };
    const arrow = {
        up: '↑',
        down: '↓',
        stable: '—'
    };
    return <span className={`mr-2 font-bold ${trendClasses[trend]}`}>{arrow[trend]}</span>;
}

const PlatformIcon: React.FC<{ platform: LlmProviderType, size?: string }> = ({ platform, size = 'w-4 h-4' }) => {
    const icons: Record<LlmProviderType, React.ReactNode> = {
        [LlmProvider.ChatGPT]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22.28 11.33c-.38-.52-.8-1-1.28-1.42a4.43 4.43 0 0 0-1.88-1.03c-.2-.04-.4-.08-.6-.11a4.4 4.4 0 0 0-3.32 0c-.2.03-.4.07-.6.11-.7.15-1.35.43-1.92.83a4.48 4.48 0 0 0-2.35 3.39c-.04.2-.07.4-.08.6a4.43 4.43 0 0 0 0 3.4c.01.2.04.4.08.6a4.48 4.48 0 0 0 2.35 3.39c.57.4 1.22.68 1.92.83.2.04.4.08.6.11a4.4 4.4 0 0 0 3.32 0c.2-.03.4-.07-.6-.11.7-.15 1.35-.43 1.92.83a4.48 4.48 0 0 0 2.35-3.39c.04-.2.07-.4.08-.6a4.43 4.43 0 0 0 0-3.4c0-.2-.03-.4-.07-.6a4.34 4.34 0 0 0-1.07-2.36M12 22.5C6.2 22.5 1.5 17.8 1.5 12S6.2 1.5 12 1.5c.83 0 1.64.1 2.42.3A10.45 10.45 0 0 1 22.2 14.42c.2.78.3 1.6.3 2.43 0 3.25-1.53 6.14-3.9 8.03A10.4 10.4 0 0 1 12 22.5Z"/></svg>,
        [LlmProvider.Gemini]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.75 12.75L15.5 6.5l-6.25 2.75l-2.75 6.25l6.25-2.75Z"/><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2m0 18a8 8 0 1 1 8-8a8 8 0 0 1-8 8"/></svg>,
        [LlmProvider.Claude]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2M8.75 8A1.25 1.25 0 1 1 7.5 9.25A1.25 1.25 0 0 1 8.75 8m6.5 0A1.25 1.25 0 1 1 14 9.25A1.25 1.25 0 0 1 15.25 8M12 18c-2.42 0-4.44-1.72-4.9-4h9.8c-.46 2.28-2.48 4-4.9 4"/></svg>,
        [LlmProvider.Perplexity]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 8h2V6h-2v2Zm-2 2h2V8h-2v2Zm-2 0h2v2H2V2h8v2H4v2h4v2H4v2h4v2H4v2h4v2H2v2h10v-2h-2v-2h2v-2h-2v-2h2v-2Zm2 0v2h2v-2h-2Zm2-2v2h2V8h-2Zm2-2v2h2V6h-2Zm-8-4v2h2V2h-2Zm-2 0v2h2V2h-2Zm-2 0v2h2V2H8Zm-2 0v2h2V2H6Zm12 14v2h2v-2h-2Zm-2 0v2h2v-2h-2Zm-2 0v2h2v-2h-2Zm-2 0v2h2v-2h-2Zm-2 0v2h2v-2H8Z"/></svg>,
        [LlmProvider.Copilot]: <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/><path d="M12 6a6 6 0 0 0-6 6h12a6 6 0 0 0-6-6Z"/></svg>,
        [LlmProvider.Deepseek]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 7v10h2.5c2.5 0 4.5-2 4.5-5s-2-5-4.5-5H9zm2 2h.5c1.38 0 2.5 1.12 2.5 2.5S12.88 14 11.5 14H11V9z"/></svg>,
        [LlmProvider.Grok]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 11v-1h-4v6h2v-4h2v4h2v-5c0-1.1-.9-2-2-2m-2-5c2.21 0 4 1.79 4 4s-1.79 4-4 4-4-1.79-4-4 1.79-4 4-4"/></svg>,
        [LlmProvider.Qwen]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14.5c-2.49 0-4.5-2.01-4.5-4.5S9.51 7.5 12 7.5s4.5 2.01 4.5 4.5-2.01 4.5-4.5 4.5zm.5-5.5H11v-2h1.5v2zm0 3H11v-1.5h1.5V12z"/></svg>,
        [LlmProvider.Mistral]: <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a9 9 0 0 0-9 9c0 4.19 2.87 7.72 6.75 8.73A8.99 8.99 0 0 0 12 21a9 9 0 0 0 9-9h-2a7 7 0 0 1-7 7 7 7 0 0 1-7-7 7 7 0 0 1 7-7v2a5 5 0 0 0-5 5 5 5 0 0 0 5 5 5 5 0 0 0 5-5h2a9 9 0 0 0-9-9z"/></svg>,
    };
    return <div className={size}>{icons[platform]}</div>;
}

interface MarketTrendsProps {
    algorithmUpdates: AlgorithmUpdate[];
    trendingKeywords: TrendingKeyword[];
}

const MarketTrends: React.FC<MarketTrendsProps> = ({ algorithmUpdates, trendingKeywords }) => {
    return (
        <Card>
            <CardHeader>
                <div>
                    <CardTitle>Market Trends & Signals</CardTitle>
                    <CardDescription>From the LLMify Alpha Intelligence Lab.</CardDescription>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold mb-3 text-card-foreground">Recent Algorithm Updates</h4>
                        <ul className="space-y-3">
                            {algorithmUpdates.map((update, index) => (
                                <li key={index} className="flex items-start space-x-3">
                                    <PlatformIcon platform={update.platform} size="w-5 h-5 mt-0.5 text-muted-foreground" />
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-medium text-foreground">{update.title}</p>
                                            <ImpactBadge impact={update.impact} />
                                        </div>
                                        <p className="text-sm text-muted-foreground">{update.summary}</p>
                                        <p className="text-xs text-muted-foreground/70">{update.date}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-semibold mb-3 text-card-foreground">Trending Industry Keywords</h4>
                        <table className="min-w-full">
                            <thead>
                                <tr>
                                    <th className="py-2 pr-2 text-left text-xs font-semibold text-muted-foreground uppercase">Keyword</th>
                                    <th className="py-2 px-2 text-right text-xs font-semibold text-muted-foreground uppercase">Velocity</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {trendingKeywords.map((kw) => (
                                    <tr key={kw.keyword}>
                                        <td className="py-2 pr-2 text-sm text-foreground">{kw.keyword}</td>
                                        <td className="py-2 px-2 text-right text-sm text-muted-foreground font-mono">
                                            <TrendArrow trend={kw.trend} />
                                            {kw.velocity > 0 ? '+' : ''}{kw.velocity}%
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default MarketTrends;