
import React, { useState, useMemo } from 'react';
import type { GenerationHistoryItem, Recommendation, GeneratedKitSection, Entity, BrandSentiment, ContentGap, AlgorithmUpdate, TrendingKeyword } from '../types.ts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/Accordion.tsx';
import { PLATFORM_ICONS } from '../constants.tsx';

// --- Icons ---
const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
);
const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
);

// --- Detail View Renderers ---
const RecommendationDetail: React.FC<{ data: Recommendation[] }> = ({ data }) => (
    <Accordion type="single" collapsible defaultValue="rec-0">
        {data.map((rec, index) => (
            <AccordionItem key={index} value={`rec-${index}`}>
                <AccordionTrigger>{rec.title}</AccordionTrigger>
                <AccordionContent><p className="prose prose-invert max-w-none text-muted-foreground">{rec.description}</p></AccordionContent>
            </AccordionItem>
        ))}
    </Accordion>
);

const ContentKitDetail: React.FC<{ data: GeneratedKitSection[] }> = ({ data }) => (
     <Accordion type="single" collapsible defaultValue="section-0">
        {data.map((section, sectionIndex) => (
            <AccordionItem value={`section-${sectionIndex}`} key={sectionIndex}>
                <AccordionTrigger>{section.sectionTitle}</AccordionTrigger>
                <AccordionContent>
                    {section.items.map((item, itemIndex) => {
                        const platformInfo = PLATFORM_ICONS.find(p => p.name === item.title);
                        return (
                             <Card key={itemIndex} className="bg-background/50 mb-2">
                                <CardHeader className="flex flex-row items-center justify-between pb-2">
                                    <div className="flex items-center gap-2">
                                        {platformInfo?.icon && <div className="w-5 h-5 text-foreground">{platformInfo.icon}</div>}
                                        <CardTitle className="text-base">{item.title}</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent><p className="whitespace-pre-wrap text-sm">{item.content}</p></CardContent>
                            </Card>
                        );
                    })}
                </AccordionContent>
            </AccordionItem>
        ))}
    </Accordion>
);

const EntityDiscoveryDetail: React.FC<{ data: Omit<Entity, 'id'>[] }> = ({ data }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((entity, index) => (
            <Card key={index} className="bg-secondary/50">
                <CardHeader>
                    <CardTitle className="text-base">{entity.name}</CardTitle>
                    <CardDescription>{entity.type}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">{entity.description}</p>
                    <a href={entity.url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline truncate block mt-2">{entity.url}</a>
                </CardContent>
            </Card>
        ))}
    </div>
);

const MarketTrendsDetail: React.FC<{ data: { algorithmUpdates: AlgorithmUpdate[], trendingKeywords: TrendingKeyword[] } }> = ({ data }) => (
    <div className="space-y-4">
        <div>
            <h4 className="font-semibold mb-2">Algorithm Updates</h4>
            <ul className="space-y-2">
                {data.algorithmUpdates.map((update, index) => <li key={index} className="text-sm text-muted-foreground">{update.title}: {update.summary}</li>)}
            </ul>
        </div>
        <div>
            <h4 className="font-semibold mb-2">Trending Keywords</h4>
             <ul className="space-y-2">
                {data.trendingKeywords.map((kw, index) => <li key={index} className="text-sm text-muted-foreground">{kw.keyword} (Velocity: {kw.velocity > 0 ? '+': ''}{kw.velocity}%)</li>)}
            </ul>
        </div>
    </div>
);

const SentimentAnalysisDetail: React.FC<{ data: BrandSentiment[] }> = ({ data }) => (
    <div>
        {data.map((item, index) => (
            <div key={index} className="mb-2">
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-muted-foreground">{item.summary}</p>
                <p className="text-xs text-muted-foreground">Positive: {item.sentiment.positive}%, Neutral: {item.sentiment.neutral}%, Negative: {item.sentiment.negative}%</p>
            </div>
        ))}
    </div>
);

const ContentGapsDetail: React.FC<{ data: ContentGap[] }> = ({ data }) => (
     <ul className="space-y-3">
        {data.map((gap, index) => (
            <li key={index} className="p-3 bg-secondary/50 rounded-md">
                <p className="font-semibold">{gap.topic}</p>
                <p className="text-sm text-muted-foreground">Suggestion: {gap.contentSuggestion}</p>
                <p className="text-xs text-muted-foreground">Leading Competitor: {gap.leadingCompetitor} | Priority: {gap.priority}</p>
            </li>
        ))}
    </ul>
);


const renderDetailView = (item: GenerationHistoryItem) => {
    switch (item.type) {
        case 'Recommendations': return <RecommendationDetail data={item.data as Recommendation[]} />;
        case 'Content Kit': return <ContentKitDetail data={item.data as GeneratedKitSection[]} />;
        case 'Entity Discovery': return <EntityDiscoveryDetail data={item.data as Omit<Entity, 'id'>[]} />;
        case 'Market Trends': return <MarketTrendsDetail data={item.data as { algorithmUpdates: AlgorithmUpdate[], trendingKeywords: TrendingKeyword[] }} />;
        case 'Sentiment Analysis': return <SentimentAnalysisDetail data={item.data as BrandSentiment[]} />;
        case 'Content Gaps': return <ContentGapsDetail data={item.data as ContentGap[]} />;
        default: return <pre>{JSON.stringify(item.data, null, 2)}</pre>;
    }
};


interface HistoryPageProps {
  history: GenerationHistoryItem[];
  setHistory: React.Dispatch<React.SetStateAction<GenerationHistoryItem[]>>;
}

const HistoryPage: React.FC<HistoryPageProps> = ({ history, setHistory }) => {
    const [selectedItem, setSelectedItem] = useState<GenerationHistoryItem | null>(null);

    const handleDelete = (id: string) => {
        setHistory(prev => prev.filter(item => item.id !== id));
    };
    
    const formatDate = (isoString: string) => {
        return new Date(isoString).toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit'
        });
    };

    return (
        <>
            <div className="space-y-6 animate-fadeInUp">
                <div>
                    <h1 className="text-3xl font-bold">Generation History</h1>
                    <p className="text-muted-foreground mt-1">A log of all content and analyses generated by LLMify's AI.</p>
                </div>

                <Card>
                    <CardContent className="p-0">
                         <div className="flow-root">
                            <div className="-mx-6 -my-6 overflow-x-auto">
                                <div className="inline-block min-w-full align-middle">
                                    <table className="min-w-full divide-y divide-border">
                                        <thead>
                                            <tr>
                                                <th scope="col" className="py-3.5 pl-6 pr-3 text-left text-sm font-semibold text-foreground">Type</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Summary</th>
                                                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Date</th>
                                                <th scope="col" className="relative py-3.5 pl-3 pr-6"><span className="sr-only">Actions</span></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {history.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                                                        No history yet. Start generating content or analysis to see it here.
                                                    </td>
                                                </tr>
                                            ) : (
                                                history.map(item => (
                                                    <tr key={item.id} className="hover:bg-accent/50 transition-colors">
                                                        <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm font-medium text-foreground">{item.type}</td>
                                                        <td className="whitespace-normal px-3 py-4 text-sm text-muted-foreground max-w-sm truncate">{item.summary}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">{formatDate(item.timestamp)}</td>
                                                        <td className="relative whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm font-medium">
                                                            <Button variant="ghost" size="sm" onClick={() => setSelectedItem(item)}>View</Button>
                                                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(item.id)}>
                                                                <TrashIcon className="w-4 h-4" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* View Modal */}
            {selectedItem && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-fadeInUp" style={{animationDuration: '0.3s'}}>
                    <Card className="w-full max-w-2xl mx-4 max-h-[90vh] flex flex-col">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border">
                            <div>
                                <CardTitle>{selectedItem.type}</CardTitle>
                                <CardDescription>Generated on {formatDate(selectedItem.timestamp)}</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="p-1 h-auto" onClick={() => setSelectedItem(null)}><CloseIcon /></Button>
                        </CardHeader>
                        <CardContent className="flex-1 p-4 overflow-y-auto">
                            {renderDetailView(selectedItem)}
                        </CardContent>
                    </Card>
                </div>
            )}
        </>
    );
};

export default HistoryPage;
