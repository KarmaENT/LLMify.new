





import React, { useState, useEffect } from 'react';
import type { LlmProvider, BrandData, PlaybookStep, UserProfile, PlatformScore } from '../types.ts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/Accordion.tsx';
import { GoogleGenAI, Type } from "@google/genai";
import PlatformPromptAnalysis from '../components/PlatformPromptAnalysis.tsx';

interface PlatformDetailPageProps {
  platform: LlmProvider;
  onBackToDashboard: () => void;
  brandData: BrandData;
  userProfile: UserProfile;
  platformData?: PlatformScore;
}

// NOTE: The coding guidelines specify to use process.env.API_KEY.
const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

const MetricCard: React.FC<{ title: string; value: string | number; description: string }> = ({ title, value, description }) => (
  <Card>
    <CardHeader className="pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
    </CardHeader>
    <CardContent>
      <div className="text-4xl font-bold">{value}%</div>
      <p className="text-xs text-muted-foreground">{description}</p>
    </CardContent>
  </Card>
);

const PlaybookSkeleton: React.FC = () => (
    <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
             <div key={i} className="rounded-lg border border-border p-4 h-[58px] flex items-center justify-between animate-pulse">
                <div className="h-5 bg-muted rounded w-1/2"></div>
                <div className="h-4 bg-muted rounded w-1/4"></div>
            </div>
        ))}
    </div>
);

const PlatformDetailPage: React.FC<PlatformDetailPageProps> = ({ platform, onBackToDashboard, brandData, userProfile, platformData }) => {
  const [playbook, setPlaybook] = useState<PlaybookStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGeneratePlaybook = async () => {
    if (!platformData) return;
    setIsLoading(true);
    setError('');
    setPlaybook([]);

    const systemInstruction = `You are an expert in LLM Engine Optimization (LLMEO). Your goal is to provide specific, actionable advice for a company to improve its visibility on a specific Large Language Model. You must respond in the requested JSON format.`;

    const prompt = `
    A company needs an optimization playbook for the LLM platform: ${platform}.

    Company Profile:
    - Industry: ${brandData.industry}
    - Description: ${brandData.description}
    - Key Keywords: ${brandData.keywords.join(', ')}

    Current Performance on ${platform}:
    - Overall Score: ${platformData.score}/100
    - Prompt Surfacing Frequency: ${platformData.promptSurfacingFrequency}%
    - Contextual Consistency: ${platformData.contextualConsistency}%
    - Named Entity Coverage: ${platformData.namedEntityCoverage}%

    Based on this, generate a step-by-step optimization playbook. Provide 3-5 concrete, actionable steps. Categorize each step as 'Content Strategy', 'Technical Optimization', or 'Entity Management'.
    `;

    const playbookSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: 'The area of optimization.', enum: ['Content Strategy', 'Technical Optimization', 'Entity Management', 'General'] },
            title: { type: Type.STRING, description: 'A short, actionable title for the optimization step.' },
            description: { type: Type.STRING, description: 'A detailed explanation of how to implement this step, written in a clear and helpful tone.' },
          },
          required: ["category", "title", "description"]
        },
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: playbookSchema,
            },
        });
        
        const jsonText = response.text.trim();
        const parsedPlaybook = JSON.parse(jsonText);
        setPlaybook(parsedPlaybook);

    } catch (e: any) {
        console.error(e);
        setError('Failed to generate playbook. Please try again. ' + e.message);
    } finally {
        setIsLoading(false);
    }
  };

  if (!platformData) {
    return (
      <div className="text-center">
        <p>Could not find data for {platform}.</p>
        <Button onClick={onBackToDashboard} variant="link">Go back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div>
        <div className="mb-4">
          <button onClick={onBackToDashboard} className="text-sm text-muted-foreground hover:text-foreground transition-colors">&larr; Back to Dashboard</button>
        </div>
        <div className="flex justify-between items-start">
            <div>
                 <h1 className="text-3xl font-bold">Performance: {platformData.provider}</h1>
                 <p className="text-muted-foreground mt-1">Detailed metrics and optimization playbook.</p>
            </div>
            <div className="bg-card border-border border rounded-lg px-6 py-3 text-center">
                <div className="text-sm text-muted-foreground">Overall Score</div>
                <div className="text-4xl font-bold text-primary">{platformData.score}</div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard title="Prompt Surfacing" value={platformData.promptSurfacingFrequency} description="How often you appear in relevant queries."/>
          <MetricCard title="Context Consistency" value={platformData.contextualConsistency} description="Accuracy of your brand info."/>
          <MetricCard title="Named Entity Coverage" value={platformData.namedEntityCoverage} description="Recognition of your brand as an entity."/>
      </div>
      
      <PlatformPromptAnalysis platform={platform} brandData={brandData} userProfile={userProfile} />

      <Card>
        <CardHeader>
            <CardTitle>Optimization Playbook</CardTitle>
            <CardDescription>A step-by-step guide to improve your score on {platform}.</CardDescription>
        </CardHeader>
        <CardContent>
            {!playbook.length && !isLoading && !error && (
                <div className="text-center py-8 px-4 border-2 border-dashed border-border rounded-lg">
                    <h3 className="text-lg font-semibold text-foreground">Ready to improve your score?</h3>
                    <p className="text-muted-foreground mt-2 mb-4 max-w-2xl mx-auto">Get a personalized, step-by-step playbook powered by AI to enhance your brand's visibility on {platform}.</p>
                    <Button onClick={handleGeneratePlaybook} disabled={isLoading}>
                    {isLoading ? 'Generating...' : 'Generate Playbook'}
                    </Button>
                </div>
            )}

            {isLoading && <PlaybookSkeleton />}
            {error && <p className="text-destructive text-center py-4">{error}</p>}
            
            {playbook.length > 0 && (
            <Accordion type="single" collapsible defaultValue="step-0">
                {playbook.map((step, index) => (
                        <AccordionItem key={index} value={`step-${index}`}>
                        <AccordionTrigger>
                            <div className="flex items-center text-left">
                                <span className="text-primary font-bold text-lg mr-4">{index + 1}</span>
                                <div>
                                    <span className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">{step.category}</span>
                                    <h4 className="font-semibold text-foreground text-base">{step.title}</h4>
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent>
                            <div className="prose prose-invert max-w-none text-muted-foreground ml-10">
                                <p>{step.description}</p>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
            )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PlatformDetailPage;