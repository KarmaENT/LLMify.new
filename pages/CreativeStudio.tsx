



import React, { useState, useEffect, useRef } from 'react';
import type { BrandData, GeneratedPost, ContentPlanDay, LlmcoKit, GeneratedKitSection, Recommendation, GenerationType } from '../types.ts';
import { GoogleGenAI, Type } from '@google/genai';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Textarea } from '../components/ui/Textarea.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/Accordion.tsx';
import PlatformSelector from '../components/ui/PlatformSelector.tsx';
import KitSelector from '../components/ui/KitSelector.tsx';
import { Switch } from '../components/ui/Switch.tsx';
import { PLATFORM_ICONS, LLMEO_KITS } from '../constants.tsx';

// Add this interface to define the shape for the Web Speech API's SpeechRecognition object.
// This resolves the "Cannot find name 'SpeechRecognition'" TypeScript error.
interface SpeechRecognition {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onstart: () => void;
    onend: () => void;
    onerror: (event: any) => void;
    onresult: (event: any) => void;
    start: () => void;
    stop: () => void;
}

interface CreativeStudioProps {
  brandData: BrandData;
  creativeTask: Recommendation | null;
  onTaskConsumed: () => void;
  addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

type Mode = 'single' | 'plan' | 'kit';
type Duration = 7 | 14 | 30;

// Check for browser support for the SpeechRecognition API
const SpeechRecognitionAPI = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

const MicIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
        <line x1="12" y1="19" x2="12" y2="22" />
    </svg>
);

const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.5 2.5 12 8l2.5-5.5L17 5l-2.5 5.5L17 16l-2.5-2.5L12 19l-2.5-5.5L7 16l2.5-2.5L7 5l2.5 2.5Z"/></svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
);


const ResultsSkeleton: React.FC = () => (
    <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
             <div key={i} className="rounded-lg border border-border p-4">
                <div className="h-5 bg-muted rounded w-1/3 mb-4 relative overflow-hidden animate-pulse"><div className="absolute h-full w-full bg-slate-700/50 animate-shimmer"></div></div>
                <div className="h-4 bg-muted rounded w-full mb-2 relative overflow-hidden animate-pulse"><div className="absolute h-full w-full bg-slate-700/50 animate-shimmer"></div></div>
                <div className="h-4 bg-muted rounded w-5/6 relative overflow-hidden animate-pulse"><div className="absolute h-full w-full bg-slate-700/50 animate-shimmer"></div></div>
            </div>
        ))}
    </div>
);

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <Button variant="ghost" size="sm" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
        </Button>
    );
};

const CreativeStudio: React.FC<CreativeStudioProps> = ({ brandData, creativeTask, onTaskConsumed, addGenerationToHistory }) => {
    const [mode, setMode] = useState<Mode>('single');
    const [duration, setDuration] = useState<Duration>(7);
    const [prompt, setPrompt] = useState('');
    const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['X (Twitter)', 'LinkedIn']);
    const [selectedKit, setSelectedKit] = useState<LlmcoKit>(LLMEO_KITS[0]);
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [generatedContent, setGeneratedContent] = useState<GeneratedPost[] | ContentPlanDay[] | GeneratedKitSection[]>([]);
    
    const [pillarSuggestions, setPillarSuggestions] = useState<string[]>([]);
    const [selectedPillars, setSelectedPillars] = useState<string[]>([]);
    const [isLoadingPillars, setIsLoadingPillars] = useState(true);
    const [pillarError, setPillarError] = useState('');

    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<SpeechRecognition | null>(null);

    const [useBrandVoice, setUseBrandVoice] = useState(true);

     // Effect to handle incoming creative tasks
    useEffect(() => {
        if (creativeTask) {
            setMode('single');
            const newPrompt = `Based on the recommendation to "${creativeTask.title}", create content that addresses the following: "${creativeTask.description}"`;
            setPrompt(newPrompt);
            onTaskConsumed(); // Clear the task so it's a one-time action
            // Maybe scroll to the prompt?
            document.getElementById('prompt')?.focus();
        }
    }, [creativeTask, onTaskConsumed]);

     // Effect to stop recognition if the component unmounts
    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
        };
    }, []);

    const handleListen = () => {
        if (isListening || !SpeechRecognitionAPI) {
            return;
        }

        const recognition = new SpeechRecognitionAPI();
        recognitionRef.current = recognition;
        recognition.lang = 'en-US';
        recognition.continuous = false; // We want to capture a single phrase
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => {
            setIsListening(false);
            recognitionRef.current = null;
        };
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(false);
            recognitionRef.current = null;
        };
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript.trim();
            setPrompt(prevPrompt => (prevPrompt ? prevPrompt.trim() + ' ' : '') + transcript);
        };

        recognition.start();
    };


    useEffect(() => {
        const generatePillarSuggestions = async () => {
            setIsLoadingPillars(true);
            setPillarError('');

            const systemInstruction = `You are a strategic marketing assistant. Your task is to generate content pillar ideas based on brand information. You must respond in the requested JSON format.`;

            const userPrompt = `
            Based on the following brand information, generate 5 core content pillar suggestions. A content pillar is a substantial and informative piece of content on a specific topic or theme that can be broken down into many derivative pieces of content. The pillars should be strategic, high-level themes.

            Brand Information:
            - Industry: ${brandData.industry}
            - Description: ${brandData.description}
            - Keywords: ${brandData.keywords.join(', ')}

            Return only the pillar suggestions as a JSON object with a single key "pillars" containing an array of strings.
            `;

            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    pillars: {
                        type: Type.ARRAY,
                        description: "An array of 5 content pillar suggestions as strings.",
                        items: {
                            type: Type.STRING
                        }
                    }
                },
                required: ["pillars"]
            };

            try {
                const response = await ai.models.generateContent({
                    model: "gemini-2.5-flash",
                    contents: userPrompt,
                    config: {
                        systemInstruction,
                        responseMimeType: "application/json",
                        responseSchema,
                    },
                });
                const jsonText = response.text.trim();
                const parsedResponse = JSON.parse(jsonText);
                setPillarSuggestions(parsedResponse.pillars || []);
            } catch (e: any) {
                setPillarError('Failed to generate suggestions. Please try again.');
                console.error(e);
            } finally {
                setIsLoadingPillars(false);
            }
        };

        generatePillarSuggestions();
    }, [brandData]);

    const handlePillarSelect = (pillar: string) => {
        const isCurrentlySelected = selectedPillars.includes(pillar);
        const newSelectedPillars = isCurrentlySelected
            ? selectedPillars.filter(p => p !== pillar)
            : [...selectedPillars, pillar];
        
        setSelectedPillars(newSelectedPillars);
        
        const newPrompt = newSelectedPillars.length > 0 
            ? 'Create a content plan based on these pillars:\n' + newSelectedPillars.map(p => `- ${p}`).join('\n')
            : '';
        setPrompt(newPrompt);
    };

    const handlePlatformSelect = (platformName: string) => {
        setSelectedPlatforms(prev => 
            prev.includes(platformName) 
            ? prev.filter(p => p !== platformName) 
            : [...prev, platformName]
        );
    };
    
    const handleAspectRatioChange = (postIndex: number, newAspectRatio: string) => {
        setGeneratedContent(prev => {
            const newContent = [...(prev as GeneratedPost[])];
            newContent[postIndex] = { ...newContent[postIndex], aspectRatio: newAspectRatio };
            return newContent;
        });
    };

    const handleGenerateImage = async (postIndex: number) => {
        const currentPosts = generatedContent as GeneratedPost[];
        const postToUpdate = currentPosts[postIndex];
        if (!postToUpdate) return;

        setGeneratedContent(prev => {
            const newContent = [...(prev as GeneratedPost[])];
            newContent[postIndex] = { ...newContent[postIndex], isGeneratingImage: true };
            return newContent;
        });

        const imagePromptSystemInstruction = "You are a creative assistant that distills social media posts into concise, visually descriptive prompts for an AI image generator. The prompt should capture the essence of the post in a single, evocative sentence. Do not add any extra text or quotation marks.";
        
        try {
            const imagePromptResponse = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: `Create a visual prompt for this post: "${postToUpdate.content}"`,
                config: {
                    systemInstruction: imagePromptSystemInstruction
                }
            });
            const imagePrompt = imagePromptResponse.text.trim();

            const imageResponse = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: imagePrompt,
                config: {
                    numberOfImages: 1,
                    outputMimeType: 'image/jpeg',
                    aspectRatio: postToUpdate.aspectRatio || '1:1',
                },
            });

            if (imageResponse.generatedImages && imageResponse.generatedImages.length > 0) {
                const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
                const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                
                setGeneratedContent(prev => {
                    const newContent = [...(prev as GeneratedPost[])];
                    newContent[postIndex] = { ...newContent[postIndex], imageUrl: imageUrl, isGeneratingImage: false };
                    return newContent;
                });
            } else {
                throw new Error("No image was generated.");
            }
        } catch (e: any) {
            console.error("Failed to generate image", e);
            setGeneratedContent(prev => {
                const newContent = [...(prev as GeneratedPost[])];
                newContent[postIndex] = { ...newContent[postIndex], isGeneratingImage: false };
                return newContent;
            });
        }
    };

    const handleGenerate = async () => {
        if ((mode !== 'kit' && !prompt) || selectedPlatforms.length === 0) return;
        setIsLoading(true);
        setError('');
        setGeneratedContent([]);

        const systemInstruction = `You are an expert social media marketing strategist and world-class copywriter for a company called LLMify. Your task is to generate platform-specific content that is deeply aligned with a client's brand identity and optimized for the nuances of each social media platform. If a brand voice is provided, you MUST embody it in your writing style. You MUST adhere to the JSON schema provided and generate content for ALL requested platforms where applicable.`;

        const brandContext = `
        Client Brand Information:
        - Industry: ${brandData.industry}
        - Description: ${brandData.description}
        - Keywords: ${brandData.keywords.join(', ')}
        - Competitors: ${brandData.competitors.join(', ')}
        ${(useBrandVoice && brandData.voiceArchetype) ? `- Brand Voice Archetype: ${brandData.voiceArchetype}` : ''}
        ${(useBrandVoice && brandData.voiceAttributes.length > 0) ? `- Brand Voice Attributes: ${brandData.voiceAttributes.join(', ')}` : ''}
        `;

        let userPrompt = ``;
        let responseSchema: any = {};

        if (mode === 'single') {
            userPrompt = `
            ${brandContext}
            Request:
            - Type: Single Post
            - Topic/Idea: ${prompt}
            - Target Platforms: ${selectedPlatforms.join(', ')}

            Generate a social media post based on the topic/idea. Create a tailored version of the post for each of the target platforms. The posts should be unique and optimized for the style, length, and audience of their respective platforms.
            `;
            responseSchema = {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        platform: { type: Type.STRING, enum: selectedPlatforms },
                        content: { type: Type.STRING, description: 'The generated post content, tailored for the specific platform.' }
                    },
                    required: ["platform", "content"]
                }
            };
        } else if (mode === 'plan') {
            userPrompt = `
            ${brandContext}
            Request:
            - Type: Content Plan
            - Duration: ${duration} days
            - Overarching Goal/Topic: ${prompt}
            - Target Platforms: ${selectedPlatforms.join(', ')}

            Generate a ${duration}-day content plan. For each day, provide a clear theme and create a specific, ready-to-publish post for each of the target platforms. The posts should be unique and optimized for the style, length, and audience of their respective platforms, and should vary day-to-day to create an engaging feed.
            `;
            responseSchema = {
                type: Type.ARRAY,
                description: `A content plan for ${duration} days.`,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        day: { type: Type.NUMBER, description: 'The day number in the plan.' },
                        theme: { type: Type.STRING, description: 'The theme for this day\'s content.' },
                        posts: {
                            type: Type.ARRAY,
                            description: 'A list of posts for this day, one for each target platform.',
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    platform: { type: Type.STRING, enum: selectedPlatforms },
                                    content: { type: Type.STRING, description: 'The generated post content for this platform.' }
                                },
                                required: ["platform", "content"]
                            }
                        }
                    },
                    required: ["day", "theme", "posts"]
                }
            };
        } else { // mode === 'kit'
            userPrompt = `
            ${brandContext}
            Request:
            - Type: LLMEO Content Kit
            - Selected Kit: ${selectedKit.name} (${selectedKit.industry})
            - Kit Description: ${selectedKit.description}
            - Target Platforms for social posts: ${selectedPlatforms.join(', ')}

            Based on the brand information and the selected kit, generate a comprehensive package of foundational marketing content. This should include:
            1. A section with 3 distinct blog post ideas (title and a 2-3 sentence summary for each).
            2. A section with social media posts. For each of the ${selectedPlatforms.length} target platforms, generate 2 different posts that align with the kit's theme.
            3. A section with 5 frequently asked questions (FAQs) and their answers, suitable for a website's FAQ page.
            The content should be strategic and directly address the goals outlined in the kit description.
            `;
             responseSchema = {
                type: Type.ARRAY,
                description: "A comprehensive content kit with multiple sections.",
                items: {
                    type: Type.OBJECT,
                    properties: {
                        sectionTitle: { type: Type.STRING, description: 'The title of the content section (e.g., "Blog Post Ideas", "Social Media Campaign", "Website FAQ Content").' },
                        items: {
                            type: Type.ARRAY,
                            description: 'A list of content items for this section.',
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    title: { type: Type.STRING, description: 'The title or headline for the content piece (e.g., a blog title, a platform name, or a question).' },
                                    content: { type: Type.STRING, description: 'The body of the content (e.g., a blog summary, a social post, or an answer to a question).' }
                                },
                                required: ["title", "content"]
                            }
                        }
                    },
                    required: ["sectionTitle", "items"]
                }
            };
        }

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: userPrompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema,
                },
            });
            const jsonText = response.text.trim();
            const parsedContent = JSON.parse(jsonText);

            if (mode === 'kit') {
                addGenerationToHistory('Content Kit', `Generated "${selectedKit.name}"`, parsedContent);
            }

            if (mode === 'single' && Array.isArray(parsedContent)) {
                 const parsedContentWithImageState = parsedContent.map((post: Omit<GeneratedPost, 'imageUrl' | 'isGeneratingImage' | 'aspectRatio'>) => ({
                    ...post,
                    imageUrl: undefined,
                    isGeneratingImage: false,
                    aspectRatio: '1:1',
                }));
                setGeneratedContent(parsedContentWithImageState);
            } else {
                setGeneratedContent(parsedContent);
            }
        } catch (e: any) {
            setError('Failed to generate content. Please try again. Error: ' + e.message);
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownloadKit = () => {
        if (mode !== 'kit' || !generatedContent || generatedContent.length === 0) return;

        const kitContent = generatedContent as GeneratedKitSection[];

        let markdown = `# LLMify Content Kit: ${selectedKit.name}\n\n`;
        markdown += `*${selectedKit.description}*\n\n---\n\n`;

        kitContent.forEach(section => {
            markdown += `## ${section.sectionTitle}\n\n`;
            section.items.forEach(item => {
                markdown += `### ${item.title}\n`;
                markdown += `${item.content}\n\n`;
            });
            markdown += `---\n\n`;
        });
        
        markdown += `*Report generated by LLMify.*`;

        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const sanitizedKitName = selectedKit.name.replace(/\s+/g, '_');
        a.download = `LLMify_Content_Kit_${sanitizedKitName}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleDownloadPlan = () => {
        if (mode !== 'plan' || !generatedContent || generatedContent.length === 0) return;

        const contentPlan = generatedContent as ContentPlanDay[];

        let markdown = `# ${duration}-Day Content Plan\n\n`;
        if (prompt) {
            markdown += `**Goal/Topic:**\n${prompt}\n\n`;
        }
        markdown += `---\n\n`;

        contentPlan.forEach(day => {
            markdown += `## Day ${day.day}: ${day.theme}\n\n`;
            day.posts.forEach(post => {
                const platformInfo = PLATFORM_ICONS.find(p => p.name === post.platform);
                markdown += `### ${platformInfo ? `${platformInfo.name}` : post.platform}\n\n`;
                markdown += `${post.content}\n\n`;
            });
            markdown += `---\n\n`;
        });
        
        markdown += `*Report generated by LLMify.*`;

        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const sanitizedPlanName = prompt.substring(0, 20).replace(/[^\w]/g, '_') || 'Content_Plan';
        a.download = `LLMify_${duration}Day_Plan_${sanitizedPlanName}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const renderResults = () => {
        if (isLoading) return <ResultsSkeleton />;
        if (error) return <p className="text-destructive">{error}</p>;
        if (generatedContent.length === 0) {
            return (
                <div className="text-center py-16 px-4 border-2 border-dashed border-border rounded-lg">
                    <h3 className="text-lg font-semibold text-foreground">Your Content Appears Here</h3>
                    <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">Fill out the controls on the left and click "Generate" to see the magic happen.</p>
                </div>
            );
        }

        if (mode === 'single' && Array.isArray(generatedContent) && generatedContent.length > 0 && 'platform' in generatedContent[0]) {
            const singlePosts = generatedContent as GeneratedPost[];
            return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {singlePosts.map((post, postIndex) => {
                        const platformInfo = PLATFORM_ICONS.find(p => p.name === post.platform);
                        return (
                            <Card key={post.platform}>
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-5 h-5 text-foreground">{platformInfo?.icon}</div>
                                        <CardTitle className="text-base">{post.platform}</CardTitle>
                                    </div>
                                    <CopyButton textToCopy={post.content} />
                                </CardHeader>
                                <CardContent>
                                    <p className="whitespace-pre-wrap text-sm">{post.content}</p>
                                </CardContent>
                                <CardContent className="pt-0">
                                    {/* Aspect Ratio Selector */}
                                    {!post.imageUrl && !post.isGeneratingImage && (
                                        <div className="mb-3 space-y-1.5">
                                            <Label className="text-xs text-muted-foreground">Aspect Ratio</Label>
                                            <div className="flex flex-wrap gap-1.5">
                                                {['1:1', '16:9', '9:16', '4:3', '3:4'].map(ratio => (
                                                    <Button
                                                        key={ratio}
                                                        variant={post.aspectRatio === ratio ? 'secondary' : 'outline'}
                                                        size="sm"
                                                        className="text-xs h-7 px-2.5"
                                                        onClick={() => handleAspectRatioChange(postIndex, ratio)}
                                                    >
                                                        {ratio}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {post.isGeneratingImage && (
                                        <div className="w-full aspect-square bg-muted rounded-md animate-pulse flex items-center justify-center">
                                            <p className="text-muted-foreground text-sm">Generating image...</p>
                                        </div>
                                    )}
                                    {post.imageUrl && !post.isGeneratingImage && (
                                        <div className="relative group">
                                            <img src={post.imageUrl} alt={`AI-generated image for ${post.platform} post`} className="rounded-md w-full aspect-square object-cover" />
                                            <a href={post.imageUrl} download={`llmify-post-image-${postIndex}.jpg`} className="absolute bottom-2 right-2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" aria-label="Download image">
                                                <DownloadIcon className="w-5 h-5" />
                                            </a>
                                        </div>
                                    )}
                                    {!post.imageUrl && !post.isGeneratingImage && (
                                        <Button variant="secondary" className="w-full" onClick={() => handleGenerateImage(postIndex)} disabled={isLoading}>
                                            <SparklesIcon className="h-4 w-4 mr-2" />
                                            Generate Image
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            );
        }

        if (mode === 'plan' && Array.isArray(generatedContent) && generatedContent.length > 0 && 'day' in generatedContent[0]) {
            const contentPlan = generatedContent as ContentPlanDay[];
            return (
                <Accordion type="single" collapsible defaultValue="day-1">
                    {contentPlan.map(day => (
                        <AccordionItem value={`day-${day.day}`} key={day.day}>
                            <AccordionTrigger>
                                <div className="text-left">
                                    <p className="font-bold text-lg text-primary">Day {day.day}</p>
                                    <p className="text-sm font-normal text-muted-foreground">{day.theme}</p>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4">
                                    {day.posts.map(post => {
                                        const platformInfo = PLATFORM_ICONS.find(p => p.name === post.platform);
                                        return (
                                            <Card key={`${day.day}-${post.platform}`} className="bg-background/50">
                                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-5 h-5 text-foreground">{platformInfo?.icon}</div>
                                                        <CardTitle className="text-base">{post.platform}</CardTitle>
                                                    </div>
                                                    <CopyButton textToCopy={post.content} />
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="whitespace-pre-wrap text-sm">{post.content}</p>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            );
        }

        if (mode === 'kit' && Array.isArray(generatedContent) && generatedContent.length > 0 && 'sectionTitle' in generatedContent[0]) {
            const kitContent = generatedContent as GeneratedKitSection[];
            return (
                 <Accordion type="single" collapsible defaultValue="section-0">
                    {kitContent.map((section, sectionIndex) => (
                        <AccordionItem value={`section-${sectionIndex}`} key={sectionIndex}>
                            <AccordionTrigger>
                                <p className="font-bold text-lg text-left">{section.sectionTitle}</p>
                            </AccordionTrigger>
                            <AccordionContent>
                                <div className="space-y-4">
                                    {section.items.map((item, itemIndex) => {
                                        const platformInfo = PLATFORM_ICONS.find(p => p.name === item.title);
                                        return (
                                             <Card key={`${sectionIndex}-${itemIndex}`} className="bg-background/50">
                                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                                    <div className="flex items-center gap-2">
                                                        {platformInfo?.icon && <div className="w-5 h-5 text-foreground">{platformInfo.icon}</div>}
                                                        <CardTitle className="text-base">{item.title}</CardTitle>
                                                    </div>
                                                    <CopyButton textToCopy={item.content} />
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="whitespace-pre-wrap text-sm">{item.content}</p>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            );
        }

        return null;
    };


    return (
        <div className="animate-fadeInUp space-y-4">
             <div>
                <h1 className="text-3xl font-bold">Creative Studio</h1>
                <p className="text-muted-foreground mt-1">Develop content strategies and generate on-brand posts for any platform.</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* --- CONTROLS --- */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-6">
                        <CardHeader>
                            <CardTitle>Controls</CardTitle>
                            <CardDescription>Define your content needs.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Mode Selection */}
                            <div className="space-y-2">
                                <Label>Mode</Label>
                                <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-1">
                                    <Button variant={mode === 'single' ? 'secondary' : 'ghost'} onClick={() => setMode('single')}>Single</Button>
                                    <Button variant={mode === 'plan' ? 'secondary' : 'ghost'} onClick={() => setMode('plan')}>Plan</Button>
                                    <Button variant={mode === 'kit' ? 'secondary' : 'ghost'} onClick={() => setMode('kit')}>Kit</Button>
                                </div>
                            </div>
                            
                             {mode === 'kit' && (
                                <div className="space-y-2 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                                    <Label>Select a Kit</Label>
                                    <KitSelector 
                                        kits={LLMEO_KITS}
                                        selectedKit={selectedKit}
                                        onSelect={setSelectedKit}
                                    />
                                </div>
                            )}

                            {/* Duration Selection (conditional) */}
                            {mode === 'plan' && (
                                <div className="space-y-2 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                                    <Label>Plan Duration</Label>
                                    <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-1">
                                        {[7, 14, 30].map(d => (
                                            <Button key={d} variant={duration === d ? 'secondary' : 'ghost'} onClick={() => setDuration(d as Duration)}>{d} Days</Button>
                                        ))}
                                    </div>
                                </div>
                            )}

                             {/* Content Pillar Suggestions */}
                            {mode !== 'kit' && (
                                <div className="space-y-2 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                                    <Label>Content Pillar Suggestions (AI-Generated)</Label>
                                    <div className="flex flex-wrap gap-2 min-h-[2rem]">
                                        {isLoadingPillars && (
                                            [...Array(3)].map((_, i) => (
                                                <div key={i} className="h-8 w-28 bg-muted rounded-md animate-pulse"></div>
                                            ))
                                        )}
                                        {pillarError && <p className="text-xs text-destructive">{pillarError}</p>}
                                        {!isLoadingPillars && !pillarError && pillarSuggestions.map((pillar, index) => (
                                            <Button 
                                                key={index}
                                                variant={selectedPillars.includes(pillar) ? 'secondary' : 'outline'}
                                                size="sm" 
                                                onClick={() => handlePillarSelect(pillar)}
                                                className="text-left h-auto py-1"
                                            >
                                                {pillar}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            {/* Prompt Input */}
                            {mode !== 'kit' && (
                                <div className="space-y-2 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                                    <Label htmlFor="prompt">{mode === 'single' ? 'Post Idea or Topic' : 'Content Plan Goal'}</Label>
                                     <div className="relative">
                                        <Textarea 
                                            id="prompt"
                                            placeholder={mode === 'single' ? "e.g., A post about the benefits of our new analytics feature." : "e.g., A plan to increase brand awareness among tech startups."}
                                            className="min-h-[120px] pr-12"
                                            value={prompt}
                                            onChange={(e) => {
                                                setPrompt(e.target.value);
                                                if (selectedPillars.length > 0) {
                                                    setSelectedPillars([]);
                                                }
                                            }}
                                        />
                                        {SpeechRecognitionAPI && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleListen}
                                                disabled={isListening}
                                                className={`absolute bottom-2 right-2 h-8 w-8 rounded-full p-1 ${isListening ? 'text-destructive bg-destructive/10' : 'text-muted-foreground'}`}
                                                aria-label="Use voice to prompt"
                                            >
                                                <MicIcon className={isListening ? 'animate-pulse' : ''} />
                                            </Button>
                                        )}
                                    </div>
                                    {isListening && (
                                        <div className="flex items-center justify-center mt-2 text-sm text-muted-foreground">
                                            <div className="w-2 h-2 mr-2 bg-destructive rounded-full animate-pulse"></div>
                                            Listening...
                                        </div>
                                    )}
                                </div>
                            )}

                             {/* Platform Selection */}
                            <div className="space-y-2">
                                <Label>Target Platforms</Label>
                               <PlatformSelector 
                                    platforms={PLATFORM_ICONS}
                                    selectedPlatforms={selectedPlatforms}
                                    onSelect={handlePlatformSelect}
                               />
                            </div>
                             
                            {/* Brand Voice Toggle */}
                            <div className="space-y-2 pt-2">
                                <div className="flex items-center justify-between rounded-lg border border-border p-3">
                                    <div className="space-y-0.5">
                                        <Label htmlFor="use-voice" className="cursor-pointer">Use Brand Voice</Label>
                                        <p className="text-xs text-muted-foreground">
                                            Use voice from Brand Studio.
                                        </p>
                                    </div>
                                    <Switch
                                        id="use-voice"
                                        checked={useBrandVoice}
                                        onCheckedChange={setUseBrandVoice}
                                        disabled={!brandData.voiceArchetype}
                                        aria-label="Toggle using brand voice"
                                    />
                                </div>
                            </div>
                            
                            <Button onClick={handleGenerate} disabled={isLoading || (mode !== 'kit' && !prompt) || selectedPlatforms.length === 0} className="w-full">
                                {isLoading ? 'Generating...' : 'Generate Content'}
                            </Button>
                        </CardContent>
                    </Card>
                </div>
                {/* --- RESULTS --- */}
                <div className="lg:col-span-2">
                    <Card className="min-h-[600px]">
                         <CardHeader>
                            <div className="flex justify-between items-start">
                                <div>
                                    <CardTitle>Generated Content</CardTitle>
                                    <CardDescription>
                                        {mode === 'single' && 'AI-generated posts tailored for each selected platform.'}
                                        {mode === 'plan' && `Your ${duration}-day content plan.`}
                                        {mode === 'kit' && `Your comprehensive content kit for ${selectedKit.industry}.`}
                                    </CardDescription>
                                </div>
                                {mode === 'kit' && !isLoading && generatedContent.length > 0 && (
                                    <Button variant="secondary" onClick={handleDownloadKit}>
                                        <DownloadIcon className="h-4 w-4 mr-2" />
                                        Download Kit
                                    </Button>
                                )}
                                {mode === 'plan' && !isLoading && generatedContent.length > 0 && (
                                    <Button variant="secondary" onClick={handleDownloadPlan}>
                                        <DownloadIcon className="h-4 w-4 mr-2" />
                                        Download Plan
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent>
                            {renderResults()}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default CreativeStudio;