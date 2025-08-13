



import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import { Button } from './ui/Button.tsx';
import type { ContentGap, GenerationType } from '../types.ts';
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface ContentGapAnalysisProps {
    addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const PriorityBadge: React.FC<{ priority: 'High' | 'Medium' | 'Low' }> = ({ priority }) => {
    const baseClasses = "px-2 py-0.5 text-xs font-medium rounded-full inline-block";
    const variantClasses = {
        High: "bg-red-500/20 text-red-400",
        Medium: "bg-yellow-500/20 text-yellow-400",
        Low: "bg-green-500/20 text-green-400",
    };
    return <span className={`${baseClasses} ${variantClasses[priority]}`}>{priority}</span>;
};

const SkeletonRow: React.FC = () => (
    <tr className="animate-pulse">
        <td className="py-4 pr-3"><div className="h-4 bg-muted rounded w-3/4"></div></td>
        <td className="px-3 py-4"><div className="h-4 bg-muted rounded w-1/2"></div></td>
        <td className="px-3 py-4"><div className="h-4 bg-muted rounded w-full"></div></td>
        <td className="pl-3 py-4"><div className="h-6 w-16 bg-muted rounded-full"></div></td>
    </tr>
);

const ContentGapAnalysis: React.FC<ContentGapAnalysisProps> = ({ addGenerationToHistory }) => {
    const [contentGaps, setContentGaps] = useState<ContentGap[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAnalyzeGaps = async () => {
        setIsLoading(true);
        setError('');
        setContentGaps([]);

        const systemInstruction = `You are an expert SEO and LLMEO content strategist. Your goal is to identify content gaps for a client by comparing their brand against their top competitors on key topics. You must provide actionable, prioritized content ideas and respond in the specified JSON format. Assume you have access to the user's brand profile contextually.`;

        const prompt = `
        Analyze the content landscape for the user's brand.

        Based on high-value prompts like 'Best analytics for SaaS startups', 'How to improve B2B marketing funnel?', and 'Top business intelligence tools', identify 3-5 key content gaps where the user's brand is likely underrepresented compared to its competitors.

        For each gap, provide:
        - topic: The specific topic or prompt that represents the content gap.
        - leadingCompetitor: The name of the competitor who likely "owns" this topic currently.
        - contentSuggestion: A concrete suggestion for a piece of content to create (e.g., "In-depth blog post," "Comparison page," "How-to guide").
        - priority: The priority for creating this content ('High', 'Medium', or 'Low').
        `;

        const gapSchema = {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    topic: { type: Type.STRING, description: 'The specific topic or prompt for the content gap.' },
                    leadingCompetitor: { type: Type.STRING, description: 'The competitor leading on this topic.' },
                    contentSuggestion: { type: Type.STRING, description: 'A concrete content suggestion.' },
                    priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }
                },
                required: ["topic", "leadingCompetitor", "contentSuggestion", "priority"]
            }
        };

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: gapSchema,
                },
            });
            const jsonText = response.text.trim();
            const parsedData = JSON.parse(jsonText);
            setContentGaps(parsedData);
            addGenerationToHistory('Content Gaps', `Identified ${parsedData.length} content gaps`, parsedData);
        } catch(e: any) {
            console.error(e);
            setError('Failed to analyze content gaps. ' + e.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>AI-Powered Content Gap Analysis</CardTitle>
                        <CardDescription>Discover topics your competitors rank for that you're missing.</CardDescription>
                    </div>
                     <Button onClick={handleAnalyzeGaps} disabled={isLoading} variant="secondary">
                        {isLoading ? 'Analyzing...' : (contentGaps.length > 0 ? 'Re-Analyze Gaps' : 'Analyze Gaps')}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading && (
                    <table className="min-w-full">
                        <tbody className="divide-y divide-border">
                            <SkeletonRow />
                            <SkeletonRow />
                            <SkeletonRow />
                        </tbody>
                    </table>
                )}
                {error && <p className="text-destructive text-center py-8">{error}</p>}

                {!isLoading && contentGaps.length === 0 && !error && (
                    <div className="text-center py-12 px-4 border-2 border-dashed border-border rounded-lg">
                        <h3 className="text-lg font-semibold text-foreground">Find Your Next Big Content Win</h3>
                        <p className="text-muted-foreground mt-2 mb-4 max-w-2xl mx-auto">Our AI will analyze your brand against competitors to find high-value content opportunities you can capture.</p>
                    </div>
                )}
                
                {!isLoading && contentGaps.length > 0 && (
                     <div className="flow-root">
                        <div className="-mx-6 -my-6 overflow-x-auto">
                            <div className="inline-block min-w-full align-middle">
                                <table className="min-w-full divide-y divide-border">
                                    <thead>
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-6 pr-3 text-left text-sm font-semibold text-foreground">Content Gap / Topic</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Leading Competitor</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Suggested Action</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Priority</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {contentGaps.map((gap, index) => (
                                            <tr key={index} className="hover:bg-accent/50 transition-colors">
                                                <td className="whitespace-normal py-4 pl-6 pr-3 text-sm font-medium text-foreground">{gap.topic}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{gap.leadingCompetitor}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{gap.contentSuggestion}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                                                    <PriorityBadge priority={gap.priority} />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default ContentGapAnalysis;