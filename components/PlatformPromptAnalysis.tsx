
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/Card.tsx';
import { Button } from './ui/Button.tsx';
import { GoogleGenAI, Type } from "@google/genai";
import type { LlmProvider, BrandData, UserProfile, PromptAnalysisResult, AnalyzedPrompt } from '../types.ts';

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface PlatformPromptAnalysisProps {
  platform: LlmProvider;
  brandData: BrandData;
  userProfile: UserProfile;
}

const getStatusIndicatorClasses = (score: number) => {
  if (score >= 70) return 'bg-green-500';
  if (score >= 30) return 'bg-yellow-400';
  return 'bg-red-500';
};

const SkeletonRow: React.FC = () => (
    <tr className="animate-pulse">
        <td className="py-4 pr-3 w-1/3"><div className="h-4 bg-muted rounded"></div></td>
        <td className="px-3 py-4 w-2/3"><div className="h-4 bg-muted rounded"></div></td>
        <td className="pl-3 py-4 w-16"><div className="h-6 w-12 bg-muted rounded-md"></div></td>
    </tr>
);

const PromptTable: React.FC<{ prompts: AnalyzedPrompt[] }> = ({ prompts }) => (
    <div className="flow-root">
        <div className="-mx-6 -my-6 overflow-x-auto">
            <div className="inline-block min-w-full align-middle">
                <table className="min-w-full divide-y divide-border">
                    <thead>
                        <tr>
                            <th scope="col" className="py-3.5 pl-6 pr-3 text-left text-sm font-semibold text-foreground">Prompt</th>
                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Analysis</th>
                            <th scope="col" className="relative py-3.5 pl-3 pr-6 text-right text-sm font-semibold text-foreground">Score</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {prompts.map((item) => (
                            <tr key={item.prompt} className="hover:bg-accent/50 transition-colors">
                                <td className="whitespace-normal py-4 pl-6 pr-3 text-sm font-medium text-foreground">{item.prompt}</td>
                                <td className="whitespace-normal px-3 py-4 text-sm text-muted-foreground">{item.analysis}</td>
                                <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm">
                                    <div className="flex items-center justify-end space-x-2">
                                        <span className="font-mono text-foreground">{item.score}</span>
                                        <div className={`h-2.5 w-2.5 rounded-full ${getStatusIndicatorClasses(item.score)}`}></div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
);

const PlatformPromptAnalysis: React.FC<PlatformPromptAnalysisProps> = ({ platform, brandData, userProfile }) => {
  const [analysis, setAnalysis] = useState<PromptAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyzePrompts = async () => {
    setIsLoading(true);
    setError('');
    setAnalysis(null);

    const systemInstruction = `You are an expert LLMEO (LLM Engine Optimization) analyst. Your task is to simulate how a brand performs for specific search prompts on a given AI platform. You need to generate a list of top-performing prompts and a list of prompts that are opportunities for improvement. You must provide a score and a concise analysis for each prompt. You MUST respond in the requested JSON format.`;

    const prompt = `
    Analyze prompt performance for the company "${userProfile.companyName}" on the AI platform: ${platform}.

    Brand Profile:
    - Industry: ${brandData.industry}
    - Description: ${brandData.description}
    - Core Keywords: ${brandData.keywords.join(', ')}

    Based on this profile, please generate:
    1.  A list of 3 "Top Performing Prompts" where the brand is likely to be mentioned favorably.
    2.  A list of 3 "Improvement Opportunities" - prompts where the brand is likely underperforming or not appearing at all, but should be.

    For each prompt in both lists, provide:
    - "prompt": The text of the search prompt.
    - "score": A simulated visibility score from 0-100. For top prompts, this should be high (70-95). For opportunities, it should be lower (10-40).
    - "analysis": A very brief, one-sentence explanation for the score (e.g., "Strong alignment with core brand description." or "Lacks specific content addressing this user intent.").
    `;

    const promptAnalysisSchema = {
        type: Type.OBJECT,
        properties: {
            topPerforming: {
                type: Type.ARRAY,
                description: "List of top performing prompts.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING },
                        score: { type: Type.NUMBER },
                        analysis: { type: Type.STRING }
                    },
                    required: ["prompt", "score", "analysis"]
                }
            },
            opportunities: {
                type: Type.ARRAY,
                description: "List of prompts that are improvement opportunities.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        prompt: { type: Type.STRING },
                        score: { type: Type.NUMBER },
                        analysis: { type: Type.STRING }
                    },
                    required: ["prompt", "score", "analysis"]
                }
            }
        },
        required: ["topPerforming", "opportunities"]
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: promptAnalysisSchema,
            },
        });
        const jsonText = response.text.trim();
        const parsedAnalysis = JSON.parse(jsonText);
        setAnalysis(parsedAnalysis);
    } catch (e: any) {
        console.error(e);
        setError('Failed to analyze prompts. Please try again. ' + e.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Prompt Analysis for {platform}</CardTitle>
        <CardDescription>Simulated performance for key prompts on this platform.</CardDescription>
      </CardHeader>
      <CardContent>
        {!analysis && !isLoading && !error && (
          <div className="text-center py-8 px-4 border-2 border-dashed border-border rounded-lg">
            <h3 className="text-lg font-semibold text-foreground">Discover Your Key Prompts</h3>
            <p className="text-muted-foreground mt-2 mb-4 max-w-2xl mx-auto">See which prompts are your strengths and which are opportunities for growth on {platform}.</p>
            <Button onClick={handleAnalyzePrompts} disabled={isLoading}>
              {isLoading ? 'Analyzing...' : 'Analyze Prompts'}
            </Button>
          </div>
        )}
        {isLoading && (
            <table className="min-w-full"><tbody className="divide-y divide-border"><SkeletonRow /><SkeletonRow /><SkeletonRow /></tbody></table>
        )}
        {error && <p className="text-destructive text-center py-8">{error}</p>}
        {analysis && (
          <div className="space-y-8">
            <div>
              <h4 className="font-semibold text-lg text-foreground mb-3">Top Performing Prompts</h4>
              <PromptTable prompts={analysis.topPerforming} />
            </div>
            <div>
              <h4 className="font-semibold text-lg text-foreground mb-3">Improvement Opportunities</h4>
              <PromptTable prompts={analysis.opportunities} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PlatformPromptAnalysis;