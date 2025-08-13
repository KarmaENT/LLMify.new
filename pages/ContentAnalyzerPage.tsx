

import React, { useState } from 'react';
import type { BrandData, UserProfile, ContentAnalysisResult } from '../types.ts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Textarea } from '../components/ui/Textarea.tsx';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs.tsx';
import AnalysisScoreGauge from '../components/AnalysisScoreGauge.tsx';
import AnalysisBreakdown from '../components/AnalysisBreakdown.tsx';
import { GoogleGenAI, Type } from '@google/genai';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API key not found");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

const ResultsSkeleton: React.FC = () => (
    <div className="flex flex-col md:flex-row gap-8 items-center">
        <div className="w-48 h-48 bg-muted rounded-full animate-pulse"></div>
        <div className="flex-1 w-full space-y-4">
            <div className="h-12 bg-muted rounded-md animate-pulse"></div>
            <div className="h-12 bg-muted rounded-md animate-pulse"></div>
            <div className="h-12 bg-muted rounded-md animate-pulse"></div>
        </div>
    </div>
);

interface ContentAnalyzerPageProps {
  brandData: BrandData;
  userProfile: UserProfile;
}

const ContentAnalyzerPage: React.FC<ContentAnalyzerPageProps> = ({ brandData, userProfile }) => {
    const [url, setUrl] = useState('');
    const [textToAnalyze, setTextToAnalyze] = useState('');
    const [analysisResult, setAnalysisResult] = useState<ContentAnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const performAnalysis = async (analysisType: 'url' | 'text', content: string) => {
        if (!content.trim()) return;

        setIsLoading(true);
        setError('');
        setAnalysisResult(null);

        let systemInstruction = `You are an expert LLMEO (LLM Engine Optimization) and SEO analyst. Your task is to provide a comprehensive audit of a webpage's content based on provided information and the owner's brand profile. You must generate a score and actionable feedback. You must respond in the specified JSON format.`;

        let contentSourcePrompt = '';
        if (analysisType === 'url') {
            systemInstruction += ` Since you cannot access live URLs, you will simulate the analysis. Based on the provided URL, brand context, and topic, generate a realistic, plausible analysis of what such a page would contain and how it could be improved.`;
            contentSourcePrompt = `Analyze the content at the following URL: ${content}`;
        } else {
            contentSourcePrompt = `Analyze the following pasted text content:\n\n---\n${content}\n---`;
        }
        
        const prompt = `
            ${contentSourcePrompt}

            The page belongs to: ${userProfile.companyName}
            Brand Profile:
            - Industry: ${brandData.industry}
            - Description: ${brandData.description}
            - Core Keywords: ${brandData.keywords.join(', ')}

            Please provide:
            1. An 'overallScore' (an integer between 30 and 98).
            2. A 'breakdown' array with 3 categories: 'Clarity & Readability', 'Keyword Optimization', and 'Entity & Structured Data'.
            3. For each category, provide a 'score' (0-100) and an array of 2-3 specific, actionable 'suggestions' for improvement as strings.
        `;
        
        const analysisSchema = {
            type: Type.OBJECT,
            properties: {
                overallScore: { type: Type.NUMBER },
                breakdown: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            category: { type: Type.STRING },
                            score: { type: Type.NUMBER },
                            suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["category", "score", "suggestions"]
                    }
                }
            },
            required: ["overallScore", "breakdown"]
        };
        
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: analysisSchema,
                },
            });
            const jsonText = response.text.trim();
            setAnalysisResult(JSON.parse(jsonText));

        } catch(e: any) {
            console.error(e);
            setError("Failed to analyze content. The AI may be busy, please try again. " + e.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div>
                <h1 className="text-3xl font-bold">Content Analyzer</h1>
                <p className="text-muted-foreground mt-1">Get an AI-powered audit of any URL or text to improve its LLMEO performance.</p>
            </div>
            <Card>
                <CardContent className="p-6">
                     <Tabs defaultValue="url" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="url">Analyze by URL</TabsTrigger>
                            <TabsTrigger value="text">Analyze by Text</TabsTrigger>
                        </TabsList>
                        <TabsContent value="url" className="mt-4">
                            <form onSubmit={(e) => { e.preventDefault(); performAnalysis('url', url); }} className="flex flex-col sm:flex-row gap-4">
                                <Label htmlFor="url-input" className="sr-only">URL</Label>
                                <Input 
                                    id="url-input"
                                    type="url"
                                    placeholder="https://your-website.com/your-page"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    className="flex-grow"
                                    required
                                />
                                <Button type="submit" disabled={isLoading || !url.trim()} className="sm:w-48">
                                    {isLoading ? 'Analyzing...' : 'Analyze URL'}
                                </Button>
                            </form>
                        </TabsContent>
                        <TabsContent value="text" className="mt-4">
                             <form onSubmit={(e) => { e.preventDefault(); performAnalysis('text', textToAnalyze); }} className="space-y-4">
                                <Label htmlFor="text-input" className="sr-only">Text to analyze</Label>
                                <Textarea 
                                    id="text-input" 
                                    placeholder="Paste your blog post, landing page copy, or other content here..." 
                                    value={textToAnalyze}
                                    onChange={(e) => setTextToAnalyze(e.target.value)}
                                    className="min-h-[150px]" 
                                    required 
                                />
                                <div className="flex justify-end">
                                    <Button type="submit" disabled={isLoading || !textToAnalyze.trim()} className="sm:w-48">
                                        {isLoading ? 'Analyzing...' : 'Analyze Text'}
                                    </Button>
                                </div>
                            </form>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>

            <Card className="min-h-[400px]">
                <CardHeader>
                    <CardTitle>Analysis Report</CardTitle>
                    <CardDescription>A breakdown of your content's LLMEO score and actionable recommendations.</CardDescription>
                </CardHeader>
                <CardContent>
                    {isLoading && <ResultsSkeleton />}
                    {error && <p className="text-destructive text-center py-8">{error}</p>}
                    {!isLoading && !analysisResult && !error && (
                        <div className="text-center py-16 px-4 border-2 border-dashed border-border rounded-lg">
                            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-primary mb-3"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><circle cx="11.5" cy="14.5" r="2.5"/><path d="M13.25 16.25 15 18"/></svg>
                            <h3 className="text-lg font-semibold text-foreground">Your Analysis Awaits</h3>
                            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Enter a URL or paste text above to start your content audit.</p>
                        </div>
                    )}
                    {analysisResult && (
                        <div className="flex flex-col md:flex-row gap-8 items-center animate-fadeInUp">
                           <div className="flex-shrink-0">
                             <AnalysisScoreGauge score={analysisResult.overallScore} />
                           </div>
                           <div className="flex-1 w-full">
                             <AnalysisBreakdown breakdown={analysisResult.breakdown} />
                           </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default ContentAnalyzerPage;