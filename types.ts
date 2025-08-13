



export interface ScoreData {
  month: string;
  score: number;
}

export interface KpiData {
  title: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease';
  description: string;
}

export enum LlmProvider {
  ChatGPT = 'ChatGPT',
  Gemini = 'Gemini',
  Claude = 'Claude',
  Perplexity = 'Perplexity',
  Copilot = 'Copilot',
  Deepseek = 'Deepseek',
  Grok = 'Grok',
  Qwen = 'Qwen',
  Mistral = 'Mistral',
}

export interface VisibilityRecord {
  query: string;
  scores: {
    [key in LlmProvider]?: number; 
  };
}

export interface PlatformScore {
    provider: LlmProvider;
    score?: number;
    change: number;
    // New detailed metrics for the detail page
    promptSurfacingFrequency: number;
    contextualConsistency: number;
    namedEntityCoverage: number;
}

export interface AttributionData {
    leadsFromLLM: number;
    conversionRate: number;
    attributedRevenue: number;
}

export interface BrandData {
    logo: string;
    colors: string[];
    font: string;
    description: string;
    keywords: string[];
    competitors:string[];
    industry: string;
    // New fields for Brand Voice analysis
    voiceArchetype: string;
    voiceAttributes: string[];
    sampleText: string;
}

export interface UserProfile {
    name: string;
    companyName: string;
    plan: string;
    avatarUrl: string;
    email?: string;
}

export interface PlaybookStep {
    title: string;
    description: string;
    category: 'Content Strategy' | 'Technical Optimization' | 'Entity Management' | 'General';
}

// Types for Creative Studio
export interface GeneratedPost {
  platform: string;
  content: string;
  imageUrl?: string;
  isGeneratingImage?: boolean;
  aspectRatio?: string;
}

export interface ContentPlanPost {
  platform: string;
  content: string;
}

export interface ContentPlanDay {
  day: number;
  theme: string;
  posts: ContentPlanPost[];
}

export interface LlmcoKit {
    name: string;
    description: string;
    industry: string;
    icon: React.ReactNode;
}

export interface GeneratedKitSection {
    sectionTitle: string;
    items: {
        title: string;
        content: string;
    }[];
}

export interface PromptPerformanceData {
  query: string;
  avgVisibility: number;
  trafficImpact: 'High' | 'Medium' | 'Low';
  trend: { week: number; score: number }[];
}

// Types for Integrations
export type IntegrationName = 'HubSpot' | 'Salesforce' | 'Notion';

export interface Integration {
    name: IntegrationName;
    logo: React.ReactNode;
    description: string;
}

export interface Recommendation {
    title: string;
    description: string;
    category: 'Content Strategy' | 'Technical Optimization' | 'Entity Management' | 'Brand Voice';
    priority: 'High' | 'Medium' | 'Low';
}

// Types for Chat Assistant
export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
}

// Types for Affiliate Program
export interface AffiliateStats {
    totalReferrals: number;
    totalEarnings: number;
    nextPayout: number;
    conversionRate: number; // percentage
    referralLink: string;
}

export interface AffiliateReferral {
    companyName: string;
    plan: string;
    signupDate: string;
    monthlyCommission: number;
    status: 'Active' | 'Trial' | 'Canceled';
}

// Types for Intelligence Hub
export interface CompetitorScore {
    name: string;
    overallScore: number;
    promptSurfacing: number;
    contextualConsistency: number;
    entityCoverage: number;
}

export interface AlgorithmUpdate {
    platform: LlmProvider;
    date: string;
    title: string;
    summary: string;
    impact: 'High' | 'Medium' | 'Low';
}

export interface TrendingKeyword {
    keyword: string;
    velocity: number; // percentage increase
    trend: 'up' | 'down' | 'stable';
}

export interface PromptOpportunity {
  query: string;
  trafficPotential: 'High' | 'Medium' | 'Low';
  competitiveDensity: 'High' | 'Medium' | 'Low';
  currentVisibility: number; // User's current score for this prompt
}

export interface SentimentBreakdown {
    positive: number;
    neutral: number;
    negative: number;
}

export interface BrandSentiment {
    name: string;
    sentiment: SentimentBreakdown;
    summary: string;
}

export interface ContentGap {
    topic: string;
    leadingCompetitor: string;
    contentSuggestion: string;
    priority: 'High' | 'Medium' | 'Low';
}

// Types for Full LLMEO Audit Report
export interface DeepDiveSection {
    area: 'Content & Topical Authority' | 'Brand Voice Consistency' | 'Entity & Knowledge Graph Presence' | 'Technical & Foundational Signals';
    analysis: string;
    recommendation: string;
}

export interface RoadmapStep {
    step: number;
    title: string;
    description: string;
    duration: string;
}

export interface FullLlmeoAudit {
    executiveSummary: string;
    scoreAnalysis: string;
    strengths: string[];
    opportunities: string[];
    deepDiveAnalysis: DeepDiveSection[];
    strategicRoadmap90Day: RoadmapStep[];
}

// Types for Content Analyzer
export interface AnalysisCategory {
    category: string;
    score: number;
    suggestions: string[];
}

export interface ContentAnalysisResult {
    overallScore: number;
    breakdown: AnalysisCategory[];
}

// Types for Entity Weaver
export type EntityType = 'Company' | 'Product' | 'Person';

export interface Entity {
    id: string;
    type: EntityType;
    name: string;
    description: string;
    url: string;
}

// Types for Platform Prompt Analysis
export interface AnalyzedPrompt {
    prompt: string;
    score: number;
    analysis: string;
}

export interface PromptAnalysisResult {
    topPerforming: AnalyzedPrompt[];
    opportunities: AnalyzedPrompt[];
}

// Types for Generation History
export type GenerationType = 'Recommendations' | 'Content Kit' | 'Entity Discovery' | 'Market Trends' | 'Sentiment Analysis' | 'Content Gaps' | 'Initial Dashboard' | 'Full Llmeo Audit';

export interface GenerationHistoryItem {
  id: string;
  type: GenerationType;
  timestamp: string; // ISO string
  summary: string;
  data: any; // The generated data itself
}

// Holds all dynamically generated data for the app
export interface DashboardData {
    llmEoScore: number;
    llmEoSummary: string;
    scoreHistory: ScoreData[];
    kpis: KpiData[];
    platformScores: PlatformScore[];
    attribution: AttributionData;
    visibilityMatrix: VisibilityRecord[];
    promptPerformance: PromptPerformanceData[];
    competitorScores: CompetitorScore[];
    algorithmUpdates: AlgorithmUpdate[];
    trendingKeywords: TrendingKeyword[];
    promptOpportunities: PromptOpportunity[];
    affiliateStats: AffiliateStats;
    affiliateReferrals: AffiliateReferral[];
}