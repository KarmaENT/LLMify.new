
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import type { VisibilityRecord } from '../types.ts';
import { LLM_PROVIDERS_LIST } from '../constants.tsx';

interface PromptTrackingHeatmapProps {
    visibilityData: VisibilityRecord[];
}

const getColorForScore = (score?: number): string => {
    if (score === undefined || score === null) {
        return 'bg-muted/10 hover:bg-muted/30 border border-transparent hover:border-border';
    }
    if (score < 10) return 'bg-primary/10 hover:bg-primary';
    if (score < 20) return 'bg-primary/20 hover:bg-primary';
    if (score < 30) return 'bg-primary/30 hover:bg-primary';
    if (score < 40) return 'bg-primary/40 hover:bg-primary';
    if (score < 50) return 'bg-primary/50 hover:bg-primary';
    if (score < 60) return 'bg-primary/60 hover:bg-primary';
    if (score < 70) return 'bg-primary/70 hover:bg-primary';
    if (score < 80) return 'bg-primary/80 hover:bg-primary';
    if (score < 90) return 'bg-primary/90 hover:bg-primary';
    return 'bg-primary hover:brightness-125';
};

const PromptTrackingHeatmap: React.FC<PromptTrackingHeatmapProps> = ({ visibilityData }) => {
    
    const platforms = LLM_PROVIDERS_LIST;
    const prompts = visibilityData.map(d => d.query);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Prompt Performance Heatmap</CardTitle>
                <CardDescription>
                    At-a-glance view of your brand's visibility for key prompts across all major AI platforms.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <div className="inline-grid gap-1.5" style={{ gridTemplateColumns: `auto repeat(${platforms.length}, minmax(40px, 1fr))` }}>
                        {/* Empty corner */}
                        <div />
                        
                        {/* Platform Headers */}
                        {platforms.map(platform => (
                            <div key={platform} className="text-xs text-muted-foreground text-center font-semibold py-2 truncate">
                                {platform}
                            </div>
                        ))}

                        {/* Prompt Rows */}
                        {prompts.map((prompt, rowIndex) => (
                            <React.Fragment key={prompt}>
                                <div className="text-sm text-foreground text-right pr-4 py-2 truncate max-w-[200px] sm:max-w-xs" title={prompt}>
                                    {prompt}
                                </div>
                                {platforms.map(platform => {
                                    const score = visibilityData[rowIndex]?.scores[platform];
                                    return (
                                        <div 
                                            key={`${prompt}-${platform}`}
                                            className={`w-full aspect-square rounded-md transition-all duration-200 cursor-pointer ${getColorForScore(score)}`}
                                            title={`${platform} - ${prompt}: ${score !== undefined ? score : 'N/A'}`}
                                        >
                                            <div className="flex items-center justify-center h-full w-full text-xs font-mono text-primary-foreground opacity-0 hover:opacity-100 transition-opacity">
                                                {score !== undefined ? score : '--'}
                                            </div>
                                        </div>
                                    );
                                })}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
                 <div className="flex items-center justify-end mt-4 text-xs text-muted-foreground space-x-4">
                    <span>Low Visibility</span>
                    <div className="flex items-center gap-1">
                        <div className="w-3 h-3 rounded-sm bg-primary/10"></div>
                        <div className="w-3 h-3 rounded-sm bg-primary/40"></div>
                        <div className="w-3 h-3 rounded-sm bg-primary/70"></div>
                        <div className="w-3 h-3 rounded-sm bg-primary"></div>
                    </div>
                    <span>High Visibility</span>
                </div>
            </CardContent>
        </Card>
    );
};

export default PromptTrackingHeatmap;
