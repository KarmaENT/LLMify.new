
import React, { useState, useMemo } from 'react';
import type { BrandData, UserProfile } from '../types.ts';
import { LlmProvider } from '../types.ts';
import { GoogleGenAI } from '@google/genai';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Label } from '../components/ui/Label.tsx';
import EmbeddableBadge from '../components/EmbeddableBadge.tsx';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs.tsx';

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

const CodeBlock: React.FC<{ code: string }> = ({ code }) => (
  <pre className="text-xs bg-muted/50 p-3 rounded-md overflow-x-auto">
    <code>{code}</code>
  </pre>
);

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return <Button size="sm" variant="ghost" onClick={handleCopy}>{copied ? 'Copied!' : 'Copy'}</Button>;
};

const ShowcasePage: React.FC<{ brandData: BrandData; userProfile: UserProfile }> = ({ brandData, userProfile }) => {
    const [selectedPlatform, setSelectedPlatform] = useState<LlmProvider>(LlmProvider.ChatGPT);
    const [theme, setTheme] = useState<'light' | 'dark'>('dark');
    const [quote, setQuote] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleGenerateQuote = async () => {
        setIsLoading(true);
        setError('');
        
        const systemInstruction = `You are a marketing copywriter simulating the voice of a famous AI platform. Your task is to write a short, positive, one-sentence quote about a given company. The quote should be impactful and suitable for a "Featured In" badge on a website.`;

        const prompt = `
            Please generate a quote about the company "${userProfile.companyName}" from the perspective of ${selectedPlatform}.

            Company Information:
            - Industry: ${brandData.industry}
            - Description: ${brandData.description}
            - Keywords: ${brandData.keywords.join(', ')}

            The quote should be concise, positive, and highlight a key strength implied by their brand information (e.g., innovation, clarity, performance). Do not use quotation marks in your response.
        `;

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: { systemInstruction },
            });
            setQuote(response.text.trim().replace(/^"|"$/g, '')); // Remove quotes if model adds them
        } catch (e: any) {
            console.error(e);
            setError('Failed to generate quote. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const { htmlCode, markdownCode } = useMemo(() => {
        const lightStyles = {
            bgColor: '#ffffff',
            textColor: '#09090b',
            borderColor: '#e5e7eb',
            mutedColor: '#71717a',
            primaryColor: '#0891b2',
        };
        const darkStyles = {
            bgColor: '#18181b',
            textColor: '#fafafa',
            borderColor: '#27272a',
            mutedColor: '#a1a1aa',
            primaryColor: '#22d3ee',
        };

        const styles = theme === 'light' ? lightStyles : darkStyles;
        const finalQuote = quote || `A standout innovator in the ${brandData.industry} space, driving measurable results.`;

        const html = `<a href="https://llmify.com/?ref=${userProfile.companyName.toLowerCase().replace(/\s/g, '-')}" target="_blank" rel="noopener noreferrer" style="display:inline-block; text-decoration: none; max-width: 420px; width: 100%;">
  <div style="background-color: ${styles.bgColor}; color: ${styles.textColor}; border: 1px solid ${styles.borderColor}; border-radius: 0.5rem; padding: 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';">
    <p style="margin: 0; font-size: 0.875rem; color: ${styles.mutedColor};">Featured in <strong style="color: ${styles.textColor};">${selectedPlatform}</strong></p>
    <blockquote style="margin: 1rem 0; font-style: italic; font-size: 1.125rem; border-left: 4px solid ${styles.primaryColor}; padding-left: 1rem; color: ${styles.mutedColor};">"${finalQuote}"</blockquote>
    <p style="margin: 0; text-align: right; font-size: 0.75rem; color: ${styles.mutedColor};">Powered by <strong style="color: ${styles.primaryColor};">LLMify</strong></p>
  </div>
</a>`;

        const markdown = `> "${finalQuote}"
> &mdash; Featured in **${selectedPlatform}**

Powered by [**LLMify**](https://llmify.com/?ref=${userProfile.companyName.toLowerCase().replace(/\s/g, '-')})`;
        
        return { htmlCode: html, markdownCode: markdown };
    }, [quote, theme, selectedPlatform, userProfile.companyName, brandData.industry]);


    return (
        <div className="space-y-6 animate-fadeInUp">
            <div>
                <h1 className="text-3xl font-bold">Showcase</h1>
                <p className="text-muted-foreground mt-1">Generate a "Featured In" badge to add social proof to your website.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>1. Customize Your Badge</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="platform">Select a Platform</Label>
                                <select 
                                    id="platform" 
                                    value={selectedPlatform} 
                                    onChange={(e) => setSelectedPlatform(e.target.value as LlmProvider)}
                                    className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {Object.values(LlmProvider).map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <Label>Choose Theme</Label>
                                <div className="grid grid-cols-2 gap-2">
                                    <Button variant={theme === 'dark' ? 'secondary' : 'outline'} onClick={() => setTheme('dark')}>Dark</Button>
                                    <Button variant={theme === 'light' ? 'secondary' : 'outline'} onClick={() => setTheme('light')}>Light</Button>
                                </div>
                            </div>
                            <Button onClick={handleGenerateQuote} disabled={isLoading} className="w-full">
                                {isLoading ? 'Generating Quote...' : 'Generate AI-Powered Quote'}
                            </Button>
                            {error && <p className="text-sm text-destructive">{error}</p>}
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle>2. Preview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <EmbeddableBadge theme={theme} platformName={selectedPlatform} quote={quote} />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-3">
                     <Card>
                        <CardHeader>
                            <CardTitle>3. Embed on Your Site</CardTitle>
                            <CardDescription>Copy and paste the code snippet into your website's HTML or Markdown content.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Tabs defaultValue="html">
                                <TabsList className="grid w-full grid-cols-2">
                                    <TabsTrigger value="html">HTML</TabsTrigger>
                                    <TabsTrigger value="markdown">Markdown</TabsTrigger>
                                </TabsList>
                                <TabsContent value="html">
                                    <div className="flex justify-end"><CopyButton text={htmlCode} /></div>
                                    <CodeBlock code={htmlCode} />
                                </TabsContent>
                                <TabsContent value="markdown">
                                     <div className="flex justify-end"><CopyButton text={markdownCode} /></div>
                                    <CodeBlock code={markdownCode} />
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ShowcasePage;
