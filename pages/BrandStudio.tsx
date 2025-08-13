
import React, { useState, useEffect, useMemo } from 'react';
import type { BrandData } from '../types.ts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Textarea } from '../components/ui/Textarea.tsx';
import { Button } from '../components/ui/Button.tsx';
import { TagInput } from '../components/ui/TagInput.tsx';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs.tsx';
import { GoogleGenAI, Type } from '@google/genai';

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.5 2.5 12 8l2.5-5.5L17 5l-2.5 5.5L17 16l-2.5-2.5L12 19l-2.5-5.5L7 16l2.5-2.5L7 5l2.5 2.5Z"/></svg>
);

interface BrandStudioProps {
  brandData: BrandData;
  setBrandData: React.Dispatch<React.SetStateAction<BrandData>>;
}

const BrandStudio: React.FC<BrandStudioProps> = ({ brandData, setBrandData }) => {
  const [localData, setLocalData] = useState<BrandData>(brandData);
  const [isSaved, setIsSaved] = useState(false);
  const [completeness, setCompleteness] = useState(0);
  const [strokeDash, setStrokeDash] = useState('0, 100');

  const [isLoadingOptimize, setIsLoadingOptimize] = useState(false);
  const [isLoadingKeywords, setIsLoadingKeywords] = useState(false);
  const [isLoadingVoice, setIsLoadingVoice] = useState(false);
  const [suggestedKeywords, setSuggestedKeywords] = useState<string[]>([]);
  
  const calculateCompleteness = (data: BrandData) => {
      let score = 0;
      if (data.logo) score += 10;
      if (data.description.length > 50) score += 20;
      if (data.keywords.length >= 3) score += 15;
      if (data.competitors.length >= 2) score += 15;
      if (data.industry) score += 10;
      if (data.sampleText && data.sampleText.length > 100) score += 15;
      if (data.voiceArchetype) score += 15;
      return Math.min(score, 100);
  };

  useEffect(() => {
    const newCompleteness = calculateCompleteness(localData);
    setCompleteness(newCompleteness);
  }, [localData]);

  useEffect(() => {
    const timer = setTimeout(() => {
        setStrokeDash(`${completeness}, 100`);
    }, 100);
    return () => clearTimeout(timer);
  }, [completeness]);

  const handleSave = () => {
    setBrandData(localData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalData({ ...localData, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOptimizeDescription = async () => {
      setIsLoadingOptimize(true);
      const systemInstruction = `You are an expert brand strategist specializing in LLMEO. Analyze the following brand description and rewrite it to be more impactful and optimized for LLMs. Focus on clarity, strong keywords, and a clear value proposition. Your response should be the optimized text only, without any preamble.`;
      const prompt = `Rewrite the following description for clarity and impact in AI search results.\nOriginal Description: "${localData.description}"\nIndustry: ${localData.industry}\nKeywords: ${localData.keywords.join(', ')}`;

      try {
          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: { systemInstruction },
          });
          setLocalData({...localData, description: response.text.trim()});
      } catch(e) {
          console.error("Failed to optimize description", e);
      } finally {
          setIsLoadingOptimize(false);
      }
  };
  
  const handleSuggestKeywords = async () => {
      setIsLoadingKeywords(true);
      setSuggestedKeywords([]);
      const systemInstruction = `You are an LLMEO keyword specialist. Based on the brand profile, suggest 5-7 additional, highly relevant keywords. Include a mix of broad and niche terms. Return only a JSON array of strings.`;
      const prompt = `Brand Description: ${localData.description}\nIndustry: ${localData.industry}\nExisting Keywords: ${localData.keywords.join(', ')}`;
      const schema = { type: Type.ARRAY, items: { type: Type.STRING } };

      try {
          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: { systemInstruction, responseMimeType: "application/json", responseSchema: schema },
          });
          const parsed = JSON.parse(response.text.trim());
          setSuggestedKeywords(parsed.filter((k: string) => !localData.keywords.includes(k)));
      } catch (e) {
          console.error("Failed to suggest keywords", e);
      } finally {
          setIsLoadingKeywords(false);
      }
  };

  const handleAnalyzeVoice = async () => {
      setIsLoadingVoice(true);
      const systemInstruction = `You are a brand voice analyst. Analyze the provided text and identify the primary voice archetype and 3-5 key attributes. Respond in JSON format.`;
      const prompt = `Analyze the following text:\n\n---\n${localData.sampleText}\n---`;
      const schema = { 
          type: Type.OBJECT,
          properties: {
              archetype: { type: Type.STRING },
              attributes: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["archetype", "attributes"]
      };

      try {
          const response = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: prompt,
              config: { systemInstruction, responseMimeType: "application/json", responseSchema: schema },
          });
          const parsed = JSON.parse(response.text.trim());
          setLocalData({...localData, voiceArchetype: parsed.archetype, voiceAttributes: parsed.attributes });
      } catch(e) {
          console.error("Failed to analyze voice", e);
      } finally {
          setIsLoadingVoice(false);
      }
  };

  return (
    <div className="space-y-6 animate-fadeInUp">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold">Brand Studio</h1>
            <p className="text-muted-foreground mt-1">Collaborate with AI to define and strengthen your brand's identity.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-14 h-14">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" className="text-accent" fill="none" stroke="currentColor" strokeWidth="3" />
                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" className="text-primary transition-all duration-500 ease-out" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={strokeDash} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center"><span className="text-lg font-bold text-foreground">{completeness}%</span></div>
            </div>
            <div className="text-sm">
              <p className="font-semibold text-foreground">Brand Completeness</p>
              <p className="text-muted-foreground">Higher scores lead to better AI performance.</p>
            </div>
          </div>
          <Button onClick={handleSave} className="min-w-[100px] h-11 px-6">
            {isSaved ? 'Saved!' : 'Save Brand'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="identity" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="identity">Core Identity</TabsTrigger>
          <TabsTrigger value="context">Market Context</TabsTrigger>
          <TabsTrigger value="voice">Brand Voice</TabsTrigger>
        </TabsList>

        <TabsContent value="identity" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Core Identity</CardTitle>
                <CardDescription>The foundational elements of your brand.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-2">
                  <Label>Logo</Label>
                  <div className="flex items-center space-x-4">
                    {localData.logo && <img src={localData.logo} alt="Brand Logo" className="h-20 w-20 object-contain rounded-md bg-white p-1" />}
                    <Input id="logo" type="file" accept="image/*" onChange={handleFileChange} className="max-w-xs" />
                  </div>
                </div>
                <div className="space-y-4">
                    <div className="space-y-2">
                         <Label>Brand Colors</Label>
                         <div className="flex space-x-2">
                            {localData.colors.map((color, index) => ( <Input key={index} type="color" value={color} onChange={(e) => { const nc = [...localData.colors]; nc[index] = e.target.value; setLocalData({...localData, colors: nc}); }} className="w-10 h-10 p-1" /> ))}
                         </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="font">Font Family</Label>
                        <Input id="font" value={localData.font} onChange={(e) => setLocalData({...localData, font: e.target.value})} />
                    </div>
                </div>
                 <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="description">Brand Description</Label>
                    <Textarea id="description" placeholder="e.g., We are a B2B SaaS company that helps..." className="min-h-[120px]" value={localData.description} onChange={(e) => setLocalData({...localData, description: e.target.value})} />
                     <div className="flex justify-end">
                        <Button variant="secondary" onClick={handleOptimizeDescription} disabled={isLoadingOptimize}>
                          <SparklesIcon className={`h-4 w-4 mr-2 ${isLoadingOptimize ? 'animate-pulse' : ''}`} />
                          {isLoadingOptimize ? 'Optimizing...' : 'Optimize with AI'}
                        </Button>
                     </div>
                </div>
              </CardContent>
            </Card>
        </TabsContent>
        
        <TabsContent value="context" className="mt-6">
           <Card>
              <CardHeader>
                <CardTitle>Market Context</CardTitle>
                <CardDescription>Define your position in the market.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="industry">Your Industry</Label>
                  <Input id="industry" placeholder="e.g., SaaS, E-commerce, Healthcare" value={localData.industry} onChange={(e) => setLocalData({...localData, industry: e.target.value})} />
                </div>
                <div className="space-y-2">
                    <Label>Brand Keywords</Label>
                    <TagInput tags={localData.keywords} setTags={(newTags) => setLocalData({...localData, keywords: newTags})} placeholder="Add a keyword..." />
                    <div className="flex justify-between items-start pt-2">
                        <div className="flex flex-wrap gap-2">
                            {suggestedKeywords.map(kw => (
                                <button key={kw} onClick={() => { setLocalData(d => ({...d, keywords: [...d.keywords, kw]})); setSuggestedKeywords(sugg => sugg.filter(s => s !== kw)); }} className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded-md hover:bg-primary hover:text-primary-foreground transition-colors">
                                    + {kw}
                                </button>
                            ))}
                        </div>
                        <Button variant="secondary" onClick={handleSuggestKeywords} disabled={isLoadingKeywords}>
                          <SparklesIcon className={`h-4 w-4 mr-2 ${isLoadingKeywords ? 'animate-pulse' : ''}`} />
                          {isLoadingKeywords ? 'Thinking...' : 'Suggest Keywords'}
                        </Button>
                    </div>
                </div>
                <div className="space-y-2">
                    <Label>Main Competitors</Label>
                     <TagInput tags={localData.competitors} setTags={(newTags) => setLocalData({...localData, competitors: newTags})} placeholder="Add a competitor..." />
                </div>
              </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="voice" className="mt-6">
           <Card>
              <CardHeader>
                <CardTitle>Brand Voice</CardTitle>
                <CardDescription>Analyze your content to define your unique brand voice for consistent AI generation.</CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                    <Label htmlFor="sampleText">Paste a sample of your content</Label>
                    <Textarea id="sampleText" placeholder="Paste a blog post, 'About Us' page, or any other representative text here..." className="min-h-[250px] font-serif" value={localData.sampleText} onChange={(e) => setLocalData({...localData, sampleText: e.target.value})} />
                    <div className="flex justify-end">
                      <Button variant="secondary" onClick={handleAnalyzeVoice} disabled={isLoadingVoice || localData.sampleText.length < 100}>
                          <SparklesIcon className={`h-4 w-4 mr-2 ${isLoadingVoice ? 'animate-pulse' : ''}`} />
                          {isLoadingVoice ? 'Analyzing...' : 'Analyze Voice'}
                      </Button>
                    </div>
                </div>
                <div className="space-y-4">
                    <Label>AI Voice Analysis</Label>
                    {isLoadingVoice && <p className="text-muted-foreground text-sm">Analyzing text...</p>}
                    {!isLoadingVoice && !localData.voiceArchetype && (
                      <div className="text-center py-16 px-4 border-2 border-dashed border-border rounded-lg h-full flex flex-col justify-center">
                          <h3 className="text-md font-semibold text-foreground">Your Voice Profile</h3>
                          <p className="text-muted-foreground text-sm mt-1">Paste content and click "Analyze" to see your brand's voice archetype and attributes.</p>
                      </div>
                    )}
                    {localData.voiceArchetype && (
                      <div className="p-6 bg-accent/50 rounded-lg space-y-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Voice Archetype</p>
                            <p className="text-2xl font-bold text-primary">{localData.voiceArchetype}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Key Attributes</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {localData.voiceAttributes.map(attr => (
                                <span key={attr} className="bg-background text-foreground text-sm font-medium px-3 py-1 rounded-full border border-border">{attr}</span>
                              ))}
                            </div>
                          </div>
                      </div>
                    )}
                </div>
              </CardContent>
            </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BrandStudio;
