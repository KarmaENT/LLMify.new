



import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import { Button } from './ui/Button.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/Accordion.tsx';
import type { BrandSentiment, GenerationType } from '../types.ts';
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface SentimentAnalysisProps {
    addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const ChartSkeleton: React.FC = () => (
    <div className="w-full h-[250px] bg-muted rounded-md animate-pulse p-4 flex items-end space-x-4">
        <div className="w-1/4 h-3/4 bg-muted-foreground/20 rounded-t-md"></div>
        <div className="w-1/4 h-1/2 bg-muted-foreground/20 rounded-t-md"></div>
        <div className="w-1/4 h-2/3 bg-muted-foreground/20 rounded-t-md"></div>
        <div className="w-1/4 h-5/6 bg-muted-foreground/20 rounded-t-md"></div>
    </div>
);

const SentimentAnalysis: React.FC<SentimentAnalysisProps> = ({ addGenerationToHistory }) => {
    const [sentimentData, setSentimentData] = useState<BrandSentiment[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAnalyzeSentiment = async () => {
        setIsLoading(true);
        setError('');
        setSentimentData([]);
        
        const systemInstruction = `You are a sentiment analysis expert specializing in brand perception within AI-generated text. Your task is to analyze simulated text snippets from Large Language Models and classify the sentiment for the user's brand and its competitors. You must return your analysis in the specified JSON format. The sentiment breakdown for each brand must sum to 100. Assume you have contextual access to the user's brand profile.`;
        
        const prompt = `
        Please analyze the sentiment for the user's brand and two of its main competitors based on simulated LLM outputs.

        Simulated LLM Outputs:
        1. "For top-tier B2B analytics, [User's Brand] is a leader in delivering actionable insights, though their pricing can be on the higher side. [Competitor A] offers a more streamlined interface which users seem to love, but it lacks some of the deep-dive features. [Competitor B] is a solid, reliable choice for enterprise."
        2. "When comparing data visualization tools, [Competitor B] is often praised for its powerful capabilities. However, users sometimes report a steep learning curve. [User's Brand] provides a more intuitive experience, making it a favorite for teams that need to get up and running quickly."
        3. "I've heard mixed reviews about [Competitor A]. Some say it's revolutionary, others find it buggy after recent updates. For mission-critical analytics, I'd probably stick with a more established platform for now."
        4. "[User's Brand] has excellent customer support and a robust feature set that justifies its cost for many B2B SaaS companies. They are a strong contender in the space."

        Provide a sentiment analysis for each of the three brands. For each brand, return an object with:
        - "name": The brand's name (use placeholders like "[User's Brand]", "[Competitor A]", etc.).
        - "sentiment": An object with "positive", "neutral", and "negative" keys, with percentage values that sum to 100.
        - "summary": A 1-2 sentence summary explaining the key drivers of the sentiment.
        `;

        const sentimentSchema = {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: 'The name of the brand.' },
                    sentiment: {
                        type: Type.OBJECT,
                        properties: {
                            positive: { type: Type.NUMBER, description: 'Percentage of positive sentiment.' },
                            neutral: { type: Type.NUMBER, description: 'Percentage of neutral sentiment.' },
                            negative: { type: Type.NUMBER, description: 'Percentage of negative sentiment.' }
                        },
                        required: ["positive", "neutral", "negative"]
                    },
                    summary: { type: Type.STRING, description: 'A brief summary of the sentiment analysis.' }
                },
                required: ["name", "sentiment", "summary"]
            }
        };

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: sentimentSchema,
                },
            });
            const jsonText = response.text.trim();
            const parsedData = JSON.parse(jsonText);
            setSentimentData(parsedData);
            addGenerationToHistory('Sentiment Analysis', `Analyzed sentiment for ${parsedData.length} brands`, parsedData);
        } catch(e: any) {
            console.error(e);
            setError('Failed to analyze sentiment. ' + e.message);
        } finally {
            setIsLoading(false);
        }
    };

    const sentimentColors = {
        positive: 'var(--tw-colors-green-400)',
        neutral: 'var(--tw-colors-zinc-500)',
        negative: 'var(--tw-colors-red-400)',
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle>Brand Sentiment Analysis</CardTitle>
                        <CardDescription>How LLMs are talking about your brand versus the competition.</CardDescription>
                    </div>
                    <Button onClick={handleAnalyzeSentiment} disabled={isLoading} variant="secondary">
                        {isLoading ? 'Analyzing...' : 'Refresh Analysis'}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading && <ChartSkeleton />}
                {error && <p className="text-destructive text-center py-8">{error}</p>}

                {!isLoading && sentimentData.length === 0 && !error && (
                    <div className="text-center py-12 px-4 border-2 border-dashed border-border rounded-lg">
                        <h3 className="text-lg font-semibold text-foreground">Understand Your Brand's Voice</h3>
                        <p className="text-muted-foreground mt-2 mb-4 max-w-2xl mx-auto">Click "Refresh Analysis" to use AI to analyze sentiment and see how your brand is perceived in AI-generated content.</p>
                    </div>
                )}
                
                {!isLoading && sentimentData.length > 0 && (
                    <div className="space-y-6">
                        <div className="w-full h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    layout="vertical"
                                    data={sentimentData}
                                    margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                                >
                                    <XAxis type="number" hide />
                                    <YAxis 
                                        type="category" 
                                        dataKey="name" 
                                        width={120} 
                                        tick={{ fill: 'var(--tw-colors-muted-foreground)', fontSize: 12 }} 
                                        axisLine={false} 
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'var(--tw-colors-accent)' }}
                                        contentStyle={{
                                            backgroundColor: 'var(--tw-colors-popover)',
                                            borderColor: 'var(--tw-colors-border)',
                                            borderRadius: '0.5rem',
                                        }}
                                        formatter={(value) => `${value}%`}
                                    />
                                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                    <Bar dataKey="sentiment.positive" stackId="a" fill={sentimentColors.positive} name="Positive" />
                                    <Bar dataKey="sentiment.neutral" stackId="a" fill={sentimentColors.neutral} name="Neutral" />
                                    <Bar dataKey="sentiment.negative" stackId="a" fill={sentimentColors.negative} name="Negative" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div>
                            <h4 className="font-semibold mb-2">Sentiment Summaries</h4>
                            <Accordion type="single" collapsible defaultValue={`${sentimentData[0].name}-summary`}>
                                {sentimentData.map(item => (
                                    <AccordionItem value={`${item.name}-summary`} key={item.name}>
                                        <AccordionTrigger>{item.name}</AccordionTrigger>
                                        <AccordionContent>
                                            <p className="text-muted-foreground">{item.summary}</p>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default SentimentAnalysis;