

import React, { useState, useMemo } from 'react';
import type { Entity, EntityType, BrandData, UserProfile, GenerationType } from '../types.ts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Label } from '../components/ui/Label.tsx';
import { Input } from '../components/ui/Input.tsx';
import { Textarea } from '../components/ui/Textarea.tsx';
import { Select } from '../components/ui/Select.tsx';
import { GoogleGenAI, Type } from '@google/genai';


// --- Icons ---
const PlusIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
const EditIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
);
const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);
const CodeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
);
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const SparklesIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9.5 2.5 12 8l2.5-5.5L17 5l-2.5 5.5L17 16l-2.5-2.5L12 19l-2.5-5.5L7 16l2.5-2.5L7 5l2.5 2.5Z"/></svg>
);

const EMPTY_ENTITY: Omit<Entity, 'id'> = { type: 'Product', name: '', description: '', url: '' };

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY! });

interface EntityWeaverPageProps {
  entities: Entity[];
  setEntities: React.Dispatch<React.SetStateAction<Entity[]>>;
  brandData: BrandData;
  userProfile: UserProfile;
  addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const EntityWeaverPage: React.FC<EntityWeaverPageProps> = ({ entities, setEntities, brandData, userProfile, addGenerationToHistory }) => {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [currentEntity, setCurrentEntity] = useState<Partial<Entity> | null>(null);
    const [isCopied, setIsCopied] = useState(false);
    
    const [suggestedEntities, setSuggestedEntities] = useState<Omit<Entity, 'id'>[]>([]);
    const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
    const [errorSuggestions, setErrorSuggestions] = useState('');
    const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
    
    const groupedEntities = useMemo(() => {
        return entities.reduce((acc, entity) => {
            (acc[entity.type] = acc[entity.type] || []).push(entity);
            return acc;
        }, {} as Record<EntityType, Entity[]>);
    }, [entities]);

    const openModalForNew = () => {
        setCurrentEntity(EMPTY_ENTITY);
        setIsEditModalOpen(true);
    };

    const openModalForEdit = (entity: Entity) => {
        setCurrentEntity(entity);
        setIsEditModalOpen(true);
    };

    const closeModal = () => {
        setIsEditModalOpen(false);
        setCurrentEntity(null);
    };

    const handleSave = () => {
        if (!currentEntity) return;

        if (currentEntity.id) { // Editing existing
            setEntities(entities.map(e => e.id === currentEntity!.id ? currentEntity as Entity : e));
        } else { // Creating new
            setEntities([...entities, { ...currentEntity, id: Date.now().toString() } as Entity]);
        }
        closeModal();
    };
    
    const handleDelete = (id: string) => {
        setEntities(entities.filter(e => e.id !== id));
    };

    const handleDiscoverEntities = async () => {
        setIsLoadingSuggestions(true);
        setErrorSuggestions('');

        const systemInstruction = `You are an expert knowledge graph and LLMEO strategist. Your task is to analyze a company's profile and existing entities to discover and suggest new, relevant entities that are not yet defined. You MUST ignore entities that are already in the provided list. You must only suggest entities that are strongly implied or mentioned in the brand description. You MUST respond in the specified JSON format.`;

        const prompt = `
        Please analyze the following brand profile and list of existing entities to discover new entities (products, services, key people) that should be added to the company's knowledge graph.

        **Brand Profile:**
        - Company Name: ${userProfile.companyName}
        - Industry: ${brandData.industry}
        - Description: ${brandData.description}
        - Core Keywords: ${brandData.keywords.join(', ')}

        **Existing Entities:**
        ${JSON.stringify(entities.map(e => ({ name: e.name, type: e.type })), null, 2)}

        Based on the brand description, identify up to 3 new potential entities. These could be specific products or key people mentioned. For each suggested entity, provide its type ('Product' or 'Person'), a suggested name, a short description, and a plausible URL. Do not suggest entities that are already in the "Existing Entities" list.
        `;

        const suggestionsSchema = {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: ['Product', 'Person'] },
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    url: { type: Type.STRING },
                },
                required: ["type", "name", "description", "url"]
            }
        };

        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    systemInstruction,
                    responseMimeType: "application/json",
                    responseSchema: suggestionsSchema,
                },
            });
            const jsonText = response.text.trim();
            const parsedSuggestions = JSON.parse(jsonText);
            const existingNames = new Set(entities.map(e => e.name.toLowerCase()));
            const newSuggestions = parsedSuggestions.filter((s: Omit<Entity, 'id'>) => !existingNames.has(s.name.toLowerCase()));
            setSuggestedEntities(newSuggestions);
            if (newSuggestions.length > 0) {
                addGenerationToHistory('Entity Discovery', `Discovered ${newSuggestions.length} new entities`, newSuggestions);
            }

        } catch (e: any) {
            console.error(e);
            setErrorSuggestions('Failed to discover entities. Please try again.');
        } finally {
            setIsLoadingSuggestions(false);
        }
    };
    
    const handleAddSuggestion = (suggestion: Omit<Entity, 'id'>) => {
        const newEntity: Entity = {
            ...suggestion,
            id: Date.now().toString(),
        };
        setEntities(prev => [...prev, newEntity]);
        setSuggestedEntities(prev => prev.filter(s => s.name !== suggestion.name));
    };

    const handleDismissSuggestion = (name: string) => {
        setSuggestedEntities(prev => prev.filter(s => s.name !== name));
    };
    
    const handleGenerateDescription = async () => {
        if (!currentEntity || !currentEntity.name || !currentEntity.type) {
            return;
        }

        setIsGeneratingDescription(true);
        const systemInstruction = `You are a concise marketing copywriter specializing in creating descriptions for knowledge graph entities. Your task is to write a single, compelling paragraph. Do not use any preamble or sign-off. Just return the description text.`;

        const prompt = `
        Based on the brand profile for "${userProfile.companyName}" (Industry: ${brandData.industry}, Description: ${brandData.description}), please write a concise, one-paragraph description for the following entity.

        Entity Details:
        - Entity Name: ${currentEntity.name}
        - Entity Type: ${currentEntity.type}

        The description should be factual, optimized for AI understanding, and clearly explain what the entity is or does.
        `;
        
        try {
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: { systemInstruction },
            });
            const newDescription = response.text.trim();
            setCurrentEntity(prev => ({ ...prev, description: newDescription }));
        } catch (e: any) {
            console.error("Failed to generate description", e);
            // Optionally, set an error state to show in the modal
        } finally {
            setIsGeneratingDescription(false);
        }
    };

    const generateSchema = useMemo(() => {
        const graph = entities.map(entity => {
            switch(entity.type) {
                case 'Company':
                    return {
                        "@type": "Organization",
                        "name": entity.name,
                        "url": entity.url,
                        "description": entity.description,
                        "logo": brandData.logo
                    };
                case 'Product':
                    return {
                        "@type": "Product",
                        "name": entity.name,
                        "description": entity.description,
                        "url": entity.url,
                        "brand": {
                            "@type": "Organization",
                            "name": entities.find(e => e.type === 'Company')?.name || ''
                        }
                    };
                case 'Person':
                    return {
                        "@type": "Person",
                        "name": entity.name,
                        "url": entity.url,
                        "description": entity.description,
                        "worksFor": {
                            "@type": "Organization",
                            "name": entities.find(e => e.type === 'Company')?.name || ''
                        }
                    };
                default:
                    return null;
            }
        }).filter(Boolean);

        const schema = {
            "@context": "https://schema.org",
            "@graph": graph
        };
        
        return JSON.stringify(schema, null, 2);
    }, [entities, brandData.logo]);

    const handleCopySchema = () => {
        navigator.clipboard.writeText(`<script type="application/ld+json">\n${generateSchema}\n</script>`);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    }

    const EntitySection: React.FC<{ title: EntityType; data: Entity[] }> = ({ title, data }) => (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold border-b border-border pb-2">{title}s</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map(entity => (
                    <Card key={entity.id} className="group flex flex-col">
                        <CardHeader>
                            <CardTitle className="truncate">{entity.name}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{entity.description}</p>
                            <a href={entity.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline truncate block">{entity.url}</a>
                        </CardContent>
                        <div className="flex justify-end p-2 border-t border-border opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="sm" onClick={() => openModalForEdit(entity)}><EditIcon className="w-4 h-4" /></Button>
                            <Button variant="ghost" size="sm" onClick={() => handleDelete(entity.id)} className="text-destructive hover:text-destructive"><TrashIcon className="w-4 h-4" /></Button>
                        </div>
                    </Card>
                ))}
                {title === 'Product' || title === 'Person' ? (
                     <button onClick={openModalForNew} className="border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center p-6 text-muted-foreground hover:bg-accent hover:border-primary hover:text-primary transition-colors">
                        <PlusIcon className="w-8 h-8 mb-2" />
                        <span className="font-semibold">Add New {title}</span>
                    </button>
                ): null}
            </div>
        </div>
    );
    

    return (
        <div className="space-y-6 animate-fadeInUp">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Entity Weaver</h1>
                    <p className="text-muted-foreground mt-1">Define your core brand entities to improve how AI understands you.</p>
                </div>
                <Button onClick={() => setIsExportModalOpen(true)} className="h-11 px-6">
                    <CodeIcon className="w-5 h-5 mr-2"/>
                    Export Schema
                </Button>
            </div>
            
             <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>AI Entity Discovery</CardTitle>
                            <CardDescription>Find new products or people to add to your brand's knowledge graph.</CardDescription>
                        </div>
                        <Button onClick={handleDiscoverEntities} disabled={isLoadingSuggestions}>
                            <SparklesIcon className={`w-5 h-5 mr-2 ${isLoadingSuggestions ? 'animate-spin' : ''}`} />
                            {isLoadingSuggestions ? 'Discovering...' : 'Discover Entities'}
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoadingSuggestions && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(3)].map((_, i) => (
                                <Card key={i} className="animate-pulse">
                                    <CardHeader><div className="h-5 w-3/4 bg-muted rounded"></div></CardHeader>
                                    <CardContent><div className="h-16 w-full bg-muted rounded"></div></CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                    {errorSuggestions && <p className="text-destructive text-center py-4">{errorSuggestions}</p>}
                    {!isLoadingSuggestions && suggestedEntities.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-md font-semibold text-foreground">Suggested Entities</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {suggestedEntities.map((sugg, index) => (
                                    <Card key={index} className="bg-secondary/50 flex flex-col">
                                        <CardHeader>
                                            <CardTitle className="text-base">{sugg.name}</CardTitle>
                                            <CardDescription>{sugg.type}</CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex-grow">
                                            <p className="text-sm text-muted-foreground">{sugg.description}</p>
                                        </CardContent>
                                        <div className="flex justify-end gap-2 p-4 border-t border-border">
                                            <Button variant="ghost" size="sm" onClick={() => handleDismissSuggestion(sugg.name)}>Dismiss</Button>
                                            <Button size="sm" onClick={() => handleAddSuggestion(sugg)}>Add Entity</Button>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}
                    {!isLoadingSuggestions && suggestedEntities.length === 0 && !errorSuggestions && (
                        <p className="text-sm text-center text-muted-foreground py-4">Click "Discover Entities" to get AI-powered suggestions.</p>
                    )}
                </CardContent>
            </Card>

            <div className="space-y-8">
                <EntitySection title="Company" data={groupedEntities.Company || []} />
                <EntitySection title="Product" data={groupedEntities.Product || []} />
                <EntitySection title="Person" data={groupedEntities.Person || []} />
            </div>

            {/* Add/Edit Modal */}
            {isEditModalOpen && currentEntity && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                    <Card className="w-full max-w-lg mx-4">
                         <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle>{currentEntity.id ? 'Edit' : 'Add'} Entity</CardTitle>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={closeModal}><CloseIcon /></Button>
                         </CardHeader>
                         <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="entity-type">Entity Type</Label>
                                <Select id="entity-type" value={currentEntity.type} onChange={(e) => setCurrentEntity({ ...currentEntity, type: e.target.value as EntityType })}>
                                    <option value="Company">Company</option>
                                    <option value="Product">Product</option>
                                    <option value="Person">Person</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="entity-name">Name / Title</Label>
                                <Input id="entity-name" value={currentEntity.name} onChange={(e) => setCurrentEntity({ ...currentEntity, name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <Label htmlFor="entity-desc">Description</Label>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={handleGenerateDescription}
                                        disabled={isGeneratingDescription || !currentEntity.name}
                                    >
                                        <SparklesIcon className={`w-4 h-4 mr-2 ${isGeneratingDescription ? 'animate-pulse' : ''}`} />
                                        {isGeneratingDescription ? 'Generating...' : 'Generate with AI'}
                                    </Button>
                                </div>
                                <Textarea id="entity-desc" value={currentEntity.description} onChange={(e) => setCurrentEntity({ ...currentEntity, description: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="entity-url">Canonical URL</Label>
                                <Input id="entity-url" type="url" value={currentEntity.url} onChange={(e) => setCurrentEntity({ ...currentEntity, url: e.target.value })} />
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <Button variant="secondary" onClick={closeModal}>Cancel</Button>
                                <Button onClick={handleSave}>Save Entity</Button>
                            </div>
                         </CardContent>
                    </Card>
                </div>
            )}
            
            {/* Export Modal */}
            {isExportModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                    <Card className="w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border">
                            <div>
                                <CardTitle>Export Schema.org Markup</CardTitle>
                                <CardDescription>Copy this JSON-LD and place it in the &lt;head&gt; of your website.</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => setIsExportModalOpen(false)}><CloseIcon /></Button>
                        </CardHeader>
                        <CardContent className="flex-1 p-4 overflow-y-auto">
                            <pre className="text-xs bg-muted/50 p-4 rounded-md whitespace-pre-wrap font-mono">
                                {`<script type="application/ld+json">\n${generateSchema}\n</script>`}
                            </pre>
                        </CardContent>
                        <div className="flex justify-end gap-2 p-4 border-t border-border">
                            <Button onClick={handleCopySchema}>
                                {isCopied ? 'Copied!' : 'Copy to Clipboard'}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default EntityWeaverPage;