


import React, { useState, useMemo } from 'react';
import type { BrandData, UserProfile, Recommendation, GenerationType } from '../types.ts';
import { GoogleGenAI, Type } from '@google/genai';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/Accordion.tsx';

// NOTE: The coding guidelines specify to use process.env.API_KEY.
const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

// --- Icons ---
const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);
const CopyIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
);
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.5 2.5 12 8l2.5-5.5L17 5l-2.5 5.5L17 16l-2.5-2.5L12 19l-2.5-5.5L7 16l2.5-2.5L7 5l2.5 2.5Z"/></svg>
);


interface RecommendationsPageProps {
  brandData: BrandData;
  userProfile: UserProfile;
  onActionFromRecommendation: (recommendation: Recommendation) => void;
  addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const PriorityBadge: React.FC<{ priority: 'High' | 'Medium' | 'Low' }> = ({ priority }) => {
    const baseClasses = "px-2 py-0.5 text-xs font-semibold rounded-full";
    const variantClasses = {
        High: "bg-red-500/20 text-red-400",
        Medium: "bg-yellow-500/20 text-yellow-400",
        Low: "bg-green-500/20 text-green-400",
    };
    return <span className={`${baseClasses} ${variantClasses[priority]}`}>{priority}</span>;
};


const RecommendationsSkeleton: React.FC = () => (
    <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
             <div key={i} className="rounded-lg border border-border p-4 h-[58px] flex items-center justify-between animate-pulse">
                <div className="h-5 bg-muted rounded w-1/2"></div>
                <div className="h-4 bg-muted rounded w-1/4"></div>
            </div>
        ))}
    </div>
);

const RecommendationsPage: React.FC<RecommendationsPageProps> = ({ brandData, userProfile, onActionFromRecommendation, addGenerationToHistory }) => {
    const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const groupedRecommendations = useMemo(() => {
        return recommendations.reduce((acc, rec) => {
            (acc[rec.category] = acc[rec.category] || []).push(rec);
            return acc;
        }, {} as Record<string, Recommendation[]>);
    }, [recommendations]);

    const handleGenerate = async () => {
        setIsLoading(true);
        setError('');
        setRecommendations([]);

        const systemInstruction = `You are a world-class LLM Engine Optimization (LLMEO) strategist. Your task is to provide a concise, actionable set of recommendations to help a business improve its discoverability and authority on AI platforms like ChatGPT, Gemini, and Claude. The recommendations must be tailored to the user's specific brand profile. You MUST respond in the requested JSON format.`;

        const prompt = `
        Based on the following brand profile, generate a prioritized list of 4-6 actionable recommendations to improve their LLMEO score.

        Brand Profile:
        - Company Name: ${userProfile.companyName}
        - Industry: ${brandData.industry}
        - Description: ${brandData.description}
        - Core Keywords: ${brandData.keywords.join(', ')}

        For each recommendation, provide a clear title, a detailed description of the action to take, a category ('Content Strategy', 'Technical Optimization', 'Entity Management', or 'Brand Voice'), and a priority level ('High', 'Medium', or 'Low'). Focus on the highest-impact actions first.
        `;

        const recommendationsSchema = {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: 'A short, actionable title for the recommendation.' },
                description: { type: Type.STRING, description: 'A detailed explanation of the action to take and why it is important.' },
                category: { type: Type.STRING, enum: ['Content Strategy', 'Technical Optimization', 'Entity Management', 'Brand Voice'], description: 'The area of optimization.' },
                priority: { type: Type.STRING, enum: ['High', 'Medium', 'Low'], description: 'The priority level of the task.' },
              },
              required: ["title", "description", "category", "priority"]
            },
        };

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: recommendationsSchema,
                },
            });
            const jsonText = response.text.trim();
            const parsedRecommendations = JSON.parse(jsonText);
            setRecommendations(parsedRecommendations);
            addGenerationToHistory('Recommendations', `Generated ${parsedRecommendations.length} recommendations`, parsedRecommendations);
        } catch (e: any) {
            console.error(e);
            setError('Failed to generate recommendations. Please try again. ' + e.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const generateReportMarkdown = () => {
        let report = `# LLM Engine Optimization (LLMEO) Report\n\n`;
        report += `**Company:** ${userProfile.companyName}\n`;
        report += `**Date:** ${new Date().toLocaleDateString()}\n\n`;
        report += `---\n\n`;
        report += `## Introduction\n\nThis report outlines key recommendations to enhance your brand's visibility and authority on major AI platforms. By implementing these suggestions, you can improve your LLMEO score and ensure your brand is accurately and positively represented in AI-powered search and chat.\n\n`;
        report += `---\n\n## Recommendations\n\n`;

        Object.entries(groupedRecommendations).forEach(([category, recs]) => {
            report += `### ${category}\n\n`;
            recs.forEach(rec => {
                report += `- **${rec.title}** (Priority: ${rec.priority})\n`;
                report += `  > ${rec.description}\n\n`;
            });
        });

        report += `*Report generated by LLMify.*`;
        return report;
    };

    const handleDownloadReport = () => {
        const markdown = generateReportMarkdown();
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `LLMify_Report_${new Date().toISOString().split('T')[0]}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleCopyReport = () => {
        const markdown = generateReportMarkdown();
        navigator.clipboard.writeText(markdown);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <>
            <div className="space-y-6 animate-fadeInUp">
                <div>
                    <h1 className="text-3xl font-bold">Recommendations</h1>
                    <p className="text-muted-foreground mt-1">AI-powered suggestions to boost your LLMEO score and online authority.</p>
                </div>
                
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                             <div>
                                <CardTitle>Personalized Action Plan</CardTitle>
                                <CardDescription>
                                    Here are the top recommendations to improve your brand's performance in AI search.
                                </CardDescription>
                            </div>
                            {recommendations.length > 0 && !isLoading && (
                                <Button variant="secondary" onClick={() => setIsReportModalOpen(true)}>
                                    <DownloadIcon className="h-4 w-4 mr-2" />
                                    Download Report
                                </Button>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        {isLoading && <RecommendationsSkeleton />}
                        {!isLoading && error && <p className="text-destructive text-center py-8">{error}</p>}
                        {!isLoading && !error && recommendations.length === 0 && (
                            <div className="text-center py-12 px-4 border-2 border-dashed border-border rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto text-primary mb-3"><path d="M15 14c.2-1 .7-1.7 1.5-2.5C17.7 10.2 18 9 18 7c0-2.2-1.8-4-4-4S10 4.8 10 7c0 2 1.3 4.3 2.5 5.5.7.7 1.2 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
                                <h3 className="text-lg font-semibold text-foreground">Unlock Your Growth Plan</h3>
                                <p className="text-muted-foreground mt-2 mb-4 max-w-2xl mx-auto">Click the button to have our AI analyze your profile and generate a personalized, step-by-step action plan.</p>
                                <Button onClick={handleGenerate} disabled={isLoading}>
                                    {isLoading ? 'Analyzing...' : 'Generate Recommendations'}
                                </Button>
                            </div>
                        )}

                        {!isLoading && recommendations.length > 0 && (
                            <div className="space-y-6">
                                {Object.entries(groupedRecommendations).map(([category, recs]) => (
                                    <div key={category}>
                                        <h3 className="text-xl font-semibold mb-3 tracking-tight">{category}</h3>
                                        <Accordion type="single" collapsible defaultValue={`rec-${category}-0`}>
                                            {recs.map((rec, index) => (
                                                <AccordionItem key={index} value={`rec-${category}-${index}`}>
                                                    <AccordionTrigger>
                                                        <div className="flex items-center justify-between w-full text-left gap-4">
                                                            <h4 className="font-semibold text-foreground text-base flex-1 pr-4">{rec.title}</h4>
                                                            <div className="flex items-center gap-2 flex-shrink-0">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="text-primary hover:text-primary hover:bg-primary/10 h-8 px-2"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onActionFromRecommendation(rec);
                                                                    }}
                                                                    aria-label={`Create content for ${rec.title}`}
                                                                >
                                                                    <SparklesIcon className="h-4 w-4 mr-2" />
                                                                    Create with AI
                                                                </Button>
                                                                <PriorityBadge priority={rec.priority} />
                                                            </div>
                                                        </div>
                                                    </AccordionTrigger>
                                                    <AccordionContent>
                                                        <div className="prose prose-invert max-w-none text-muted-foreground pl-4">
                                                            <p>{rec.description}</p>
                                                        </div>
                                                    </AccordionContent>
                                                </AccordionItem>
                                            ))}
                                        </Accordion>
                                    </div>
                                ))}
                                <div className="text-center mt-6 pt-6 border-t border-border">
                                    <Button variant="outline" onClick={handleGenerate} disabled={isLoading}>
                                        {isLoading ? 'Regenerating...' : 'Regenerate Recommendations'}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Report Modal */}
            {isReportModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                    <Card className="w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border">
                            <div>
                                <CardTitle>Download Report</CardTitle>
                                <CardDescription>Preview your report before exporting.</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => setIsReportModalOpen(false)}><CloseIcon /></Button>
                        </CardHeader>
                        <CardContent className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-sm bg-muted/50 p-4 rounded-md whitespace-pre-wrap font-sans">
                                {generateReportMarkdown()}
                            </pre>
                        </CardContent>
                        <div className="flex justify-end gap-2 p-4 border-t border-border">
                             <Button variant="secondary" onClick={handleCopyReport}>
                                <CopyIcon className="h-4 w-4 mr-2" />
                                {isCopied ? 'Copied!' : 'Copy to Clipboard'}
                            </Button>
                            <Button onClick={handleDownloadReport}>
                                <DownloadIcon className="h-4 w-4 mr-2" />
                                Download .md File
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </>
    );
};

export default RecommendationsPage;