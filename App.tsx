




import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';
import BrandStudio from './pages/BrandStudio.tsx';
import EntityWeaverPage from './pages/EntityWeaverPage.tsx';
import CreativeStudio from './pages/CreativeStudio.tsx';
import ContentAnalyzerPage from './pages/ContentAnalyzerPage.tsx';
import RecommendationsPage from './pages/RecommendationsPage.tsx';
import IntelligenceHub from './pages/IntelligenceHub.tsx';
import HistoryPage from './pages/HistoryPage.tsx';
import SettingsPage from './pages/SettingsPage.tsx';
import LoginPage from './pages/LoginPage.tsx';
import PlatformDetailPage from './pages/PlatformDetailPage.tsx';
import IntegrationsPage from './pages/IntegrationsPage.tsx';
import AffiliatePage from './pages/AffiliatePage.tsx';
import ShowcasePage from './pages/ShowcasePage.tsx';
import ChatAssistant from './components/ChatAssistant.tsx';
import FullReportModal from './components/FullReportModal.tsx';
import AppLoader from './components/AppLoader.tsx';
import { NAV_ITEMS, USER_PROFILE, LLM_PROVIDERS_LIST } from './constants.tsx';
import type { BrandData, UserProfile, LlmProvider, IntegrationName, Recommendation, Entity, GenerationHistoryItem, GenerationType, FullLlmeoAudit, DashboardData, PlatformScore, KpiData, ScoreData, VisibilityRecord, PromptPerformanceData, CompetitorScore, AlgorithmUpdate, TrendingKeyword, PromptOpportunity, AffiliateStats, AffiliateReferral, AttributionData } from './types.ts';
import { GoogleGenAI, Type } from '@google/genai';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(false);
  const [appLoadError, setAppLoadError] = useState('');

  const [currentPage, setCurrentPage] = useState(NAV_ITEMS[0].name);
  const [selectedPlatform, setSelectedPlatform] = useState<LlmProvider | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [integrations, setIntegrations] = useState<Record<IntegrationName, boolean>>({
    HubSpot: false,
    Salesforce: false,
    Notion: false,
  });
  const [creativeTask, setCreativeTask] = useState<Recommendation | null>(null);
  const [generationHistory, setGenerationHistory] = useState<GenerationHistoryItem[]>([]);

  // State for Full Report Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [fullReportContent, setFullReportContent] = useState<FullLlmeoAudit | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [reportError, setReportError] = useState('');
  
  // Centralized state for all dynamic data
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  const [brandData, setBrandData] = useState<BrandData>({
    logo: '',
    colors: ['#22d3ee', '#18181b', '#fafafa'],
    font: 'Inter',
    description: "LLMify is the pioneering platform for LLM Engine Optimization (LLMEO). Our manifesto is 'Be the Answer,' promising to turn your brand into the most cited, trusted, and seen entity inside the world's powerful language models.",
    keywords: ['LLMEO', 'AI Search Optimization', 'ChatGPT SEO', 'Gemini Optimization', 'Brand Visibility', 'AI Search Dominance'],
    competitors: ['SEMrush', 'Ahrefs', 'BrightEdge'],
    industry: 'AI Marketing Technology',
    voiceArchetype: 'The Algorithm Whisperer',
    voiceAttributes: ['Confident', 'Visionary', 'Knowing', 'Punchy', 'Prophetic'],
    sampleText: "In the age of AI, traditional SEO is no longer enough. I've been using LLMify to optimize my brand's visibility within Large Language Models, and the insights are incredible. It provides a clear score and an actionable playbook to ensure your business is discoverable, understood, and recommended by AI. If you're a business owner, marketer, or agency, this is a tool you need to look at."
  });
  
  const [entities, setEntities] = useState<Entity[]>([
      { id: '1', type: 'Company', name: 'LLMify', description: 'The pioneering platform for LLM Engine Optimization (LLMEO).', url: 'https://llmify.com' },
      { id: '2', type: 'Product', name: 'Creative Studio', description: 'AI-powered content generation for social media and blogs.', url: 'https://llmify.com/creative-studio' },
      { id: '3', type: 'Person', name: 'Aria Collins', description: 'CEO & Co-founder of LLMify, specializing in AI-driven marketing strategies.', url: 'https://www.linkedin.com/in/ariacollins/' },
  ]);

  const [userProfile, setUserProfile] = useState<UserProfile>(USER_PROFILE);
  
  const addGenerationToHistory = (type: GenerationType, summary: string, data: any) => {
    const newHistoryItem: GenerationHistoryItem = {
      id: Date.now().toString(),
      type,
      summary,
      data,
      timestamp: new Date().toISOString(),
    };
    setGenerationHistory(prev => [newHistoryItem, ...prev]);
  };

  const loadInitialData = async () => {
    setIsAppLoading(true);
    setAppLoadError('');

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const systemInstruction = `You are the LLMify Intelligence Engine, a sophisticated AI that generates a comprehensive, cohesive, and plausible set of marketing and performance analytics for a given brand. All data points you generate should be logically consistent with each other and the brand's profile. You MUST respond in the specified JSON format.`;

    const allDataSchema = {
      type: Type.OBJECT,
      properties: {
        llmEoScore: { type: Type.INTEGER, description: 'The overall LLMEO score, an integer between 30 and 98.' },
        llmEoSummary: { type: Type.STRING, description: 'A one-sentence summary explaining the key driver for the score.' },
        scoreHistory: { type: Type.ARRAY, description: "A plausible 7-month history of the LLMEO score, showing a general upward trend ending near the current score.", items: { type: Type.OBJECT, properties: { month: { type: Type.STRING }, score: { type: Type.NUMBER } }, required: ["month", "score"] } },
        kpis: { type: Type.ARRAY, description: "An array of 4 key performance indicators (KPIs).", items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, value: { type: Type.STRING }, change: { type: Type.NUMBER }, changeType: { type: Type.STRING, enum: ['increase', 'decrease'] }, description: { type: Type.STRING } }, required: ["title", "value", "change", "changeType", "description"] } },
        platformScores: { type: Type.ARRAY, description: `Scores for all LLM providers: ${LLM_PROVIDERS_LIST.join(', ')}.`, items: { type: Type.OBJECT, properties: { provider: { type: Type.STRING, enum: LLM_PROVIDERS_LIST }, score: { type: Type.NUMBER }, change: { type: Type.NUMBER }, promptSurfacingFrequency: { type: Type.NUMBER }, contextualConsistency: { type: Type.NUMBER }, namedEntityCoverage: { type: Type.NUMBER } }, required: ["provider", "score", "change", "promptSurfacingFrequency", "contextualConsistency", "namedEntityCoverage"] } },
        attribution: { type: Type.OBJECT, description: "Plausible attribution and ROI data.", properties: { leadsFromLLM: { type: Type.NUMBER }, conversionRate: { type: Type.NUMBER }, attributedRevenue: { type: Type.NUMBER } }, required: ["leadsFromLLM", "conversionRate", "attributedRevenue"] },
        visibilityMatrix: { type: Type.ARRAY, description: "A matrix of 5 relevant prompt queries and their visibility scores across all LLM platforms.", items: { type: Type.OBJECT, properties: { query: { type: Type.STRING }, scores: { type: Type.OBJECT, properties: Object.fromEntries(LLM_PROVIDERS_LIST.map(p => [p, { type: Type.NUMBER }])) } }, required: ["query", "scores"] } },
        promptPerformance: { type: Type.ARRAY, description: "Performance data for 5 key prompts, including a 4-week trend.", items: { type: Type.OBJECT, properties: { query: { type: Type.STRING }, avgVisibility: { type: Type.NUMBER }, trafficImpact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }, trend: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { week: { type: Type.NUMBER }, score: { type: Type.NUMBER } }, required: ["week", "score"] } } }, required: ["query", "avgVisibility", "trafficImpact", "trend"] } },
        competitorScores: { type: Type.ARRAY, description: "Comparative scores for the user's brand and their listed competitors.", items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, overallScore: { type: Type.NUMBER }, promptSurfacing: { type: Type.NUMBER }, contextualConsistency: { type: Type.NUMBER }, entityCoverage: { type: Type.NUMBER } }, required: ["name", "overallScore", "promptSurfacing", "contextualConsistency", "entityCoverage"] } },
        algorithmUpdates: { type: Type.ARRAY, description: "A list of 4 recent, plausible (but simulated) algorithm updates for major LLM platforms relevant to the user's industry.", items: { type: Type.OBJECT, properties: { platform: { type: Type.STRING, enum: LLM_PROVIDERS_LIST }, date: { type: Type.STRING, description: "A recent date in YYYY-MM-DD format." }, title: { type: Type.STRING }, summary: { type: Type.STRING }, impact: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] } }, required: ["platform", "date", "title", "summary", "impact"] } },
        trendingKeywords: { type: Type.ARRAY, description: "A list of 5 currently trending keywords relevant to the user's industry.", items: { type: Type.OBJECT, properties: { keyword: { type: Type.STRING }, velocity: { type: Type.NUMBER }, trend: { type: Type.STRING, enum: ['up', 'down', 'stable'] } }, required: ["keyword", "velocity", "trend"] } },
        promptOpportunities: { type: Type.ARRAY, description: "A matrix of 10 prompt opportunities categorized by traffic potential and competitive density.", items: { type: Type.OBJECT, properties: { query: { type: Type.STRING }, trafficPotential: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }, competitiveDensity: { type: Type.STRING, enum: ['High', 'Medium', 'Low'] }, currentVisibility: { type: Type.NUMBER } }, required: ["query", "trafficPotential", "competitiveDensity", "currentVisibility"] } },
        affiliateStats: { type: Type.OBJECT, description: "Plausible affiliate program statistics.", properties: { totalReferrals: { type: Type.NUMBER }, totalEarnings: { type: Type.NUMBER }, nextPayout: { type: Type.NUMBER }, conversionRate: { type: Type.NUMBER }, referralLink: { type: Type.STRING } }, required: ["totalReferrals", "totalEarnings", "nextPayout", "conversionRate", "referralLink"] },
        affiliateReferrals: { type: Type.ARRAY, description: "A list of 6 plausible affiliate referrals.", items: { type: Type.OBJECT, properties: { companyName: { type: Type.STRING }, plan: { type: Type.STRING, enum: ['Elite', 'Starter', 'Pro'] }, signupDate: { type: Type.STRING, description: "A recent date in YYYY-MM-DD format." }, monthlyCommission: { type: Type.NUMBER }, status: { type: Type.STRING, enum: ['Active', 'Trial', 'Canceled'] } }, required: ["companyName", "plan", "signupDate", "monthlyCommission", "status"] } },
      },
      required: ["llmEoScore", "llmEoSummary", "scoreHistory", "kpis", "platformScores", "attribution", "visibilityMatrix", "promptPerformance", "competitorScores", "algorithmUpdates", "trendingKeywords", "promptOpportunities", "affiliateStats", "affiliateReferrals"]
    };

    const prompt = `
      Please generate a complete analytics dashboard for the following brand. The data should be realistic and internally consistent.

      **Brand Context:**
      - Company Name: ${userProfile.companyName}
      - Industry: ${brandData.industry}
      - Description: ${brandData.description}
      - Core Keywords: ${brandData.keywords.join(', ')}
      - Competitors: ${brandData.competitors.join(', ')}
      - User's own company name for the competitor list: ${userProfile.companyName}
      - Referral Link base: https://llmify.com/partner?ref=${userProfile.name.toLowerCase().replace(' ', '-')}`

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: allDataSchema,
            },
        });
        const jsonText = response.text.trim();
        const parsedData: DashboardData = JSON.parse(jsonText);
        setDashboardData(parsedData);
        addGenerationToHistory('Initial Dashboard', 'Generated all initial application data', parsedData);
    } catch (e: any) {
        console.error("Failed to load initial app data", e);
        setAppLoadError("We couldn't load your dashboard data. Please refresh the page to try again.");
    } finally {
        setIsAppLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadInitialData();
    }
  }, [isAuthenticated]);

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentPage(NAV_ITEMS[0].name); // Reset to dashboard
    setSelectedPlatform(null);
    setIsSidebarOpen(false); // Close sidebar on logout
    setDashboardData(null); // Clear data on logout
  };

  const handleNavigation = (page: string) => {
    if (NAV_ITEMS.some(item => item.name === page)) {
      setCurrentPage(page);
      setSelectedPlatform(null); // Clear platform selection on main navigation
    }
  };
  
  const handleSelectPlatform = (platform: LlmProvider) => {
    setSelectedPlatform(platform);
  };
  
  const handleCreateFromRecommendation = (recommendation: Recommendation) => {
    setCreativeTask(recommendation);
    handleNavigation('Creative Studio');
  };

  const clearCreativeTask = () => {
    setCreativeTask(null);
  };

  const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  const handleToggleIntegration = (integrationName: IntegrationName) => {
    setIntegrations(prev => ({...prev, [integrationName]: !prev[integrationName]}));
  };

  const handleRecalculateScore = async () => {
        if (!dashboardData) return;
        setIsAppLoading(true);
        // For a full refresh, we can just call the initial data load again
        await loadInitialData();
        setIsAppLoading(false);
    };

  const handleViewFullReport = async (score: number, summary: string) => {
    setIsReportModalOpen(true);
    setIsGeneratingReport(true);
    setFullReportContent(null);
    setReportError('');

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    const systemInstruction = `You are a world-class LLM Engine Optimization (LLMEO) auditor. Your task is to conduct an advanced, comprehensive audit of a user's brand, evaluating it against proprietary LLMEO and SEO metrics. You must generate an accurate LLMEO Rating and a detailed report. You MUST respond in the specified JSON format.`;
    
    const prompt = `
    Please conduct a full LLMEO audit for the following brand.

    **Brand Context:**
    - Company Name: ${userProfile.companyName}
    - Industry: ${brandData.industry}
    - Description: ${brandData.description}
    - Core Keywords: ${brandData.keywords.join(', ')}
    - Competitors: ${brandData.competitors.join(', ')}
    - Voice Archetype: ${brandData.voiceArchetype}
    - Sample Text: ${brandData.sampleText}

    **Current LLMEO Snapshot:**
    - Overall Score: ${score}
    - 1-Sentence Summary: "${summary}"

    **Audit Requirements:**

    Generate a comprehensive audit with the following sections:
    1.  **executiveSummary**: A C-level overview of the brand's current AI readiness and strategic position.
    2.  **scoreAnalysis**: A detailed breakdown of what the score of ${score} signifies, explaining the factors contributing to it.
    3.  **strengths**: An array of 3-4 key strengths identified from the brand's profile.
    4.  **opportunities**: An array of 3-4 high-impact growth opportunities.
    5.  **deepDiveAnalysis**: An array of objects, one for each area: 'Content & Topical Authority', 'Brand Voice Consistency', 'Entity & Knowledge Graph Presence', 'Technical & Foundational Signals'. Each object should have an 'area', an 'analysis' paragraph, and a 'recommendation' sentence.
    6.  **strategicRoadmap90Day**: An array of 3 objects for a 90-day plan. Each object should have a step number, title, description, and duration (e.g., 'Days 1-30').

    The analysis should be insightful, sophisticated, and directly reference the provided brand data to deliver a premium, personalized report.
    `;

    const reportSchema = {
        type: Type.OBJECT,
        properties: {
            executiveSummary: { type: Type.STRING },
            scoreAnalysis: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            deepDiveAnalysis: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        area: { type: Type.STRING, enum: ['Content & Topical Authority', 'Brand Voice Consistency', 'Entity & Knowledge Graph Presence', 'Technical & Foundational Signals'] },
                        analysis: { type: Type.STRING },
                        recommendation: { type: Type.STRING }
                    },
                    required: ["area", "analysis", "recommendation"]
                }
            },
            strategicRoadmap90Day: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        step: { type: Type.NUMBER },
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        duration: { type: Type.STRING }
                    },
                    required: ["step", "title", "description", "duration"]
                }
            }
        },
        required: ["executiveSummary", "scoreAnalysis", "strengths", "opportunities", "deepDiveAnalysis", "strategicRoadmap90Day"]
    };

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: reportSchema,
            },
        });
        const jsonText = response.text.trim();
        const parsedReport: FullLlmeoAudit = JSON.parse(jsonText);
        setFullReportContent(parsedReport);
        addGenerationToHistory('Full Llmeo Audit', 'Generated a comprehensive audit report', parsedReport);
    } catch (e: any) {
        console.error("Failed to generate full report", e);
        setReportError("An error occurred while generating the audit. Please try again later.");
    } finally {
        setIsGeneratingReport(false);
    }
};

const closeReportModal = () => {
    setIsReportModalOpen(false);
    // Delay clearing content to allow for fade-out animation
    setTimeout(() => {
        setFullReportContent(null);
        setReportError('');
    }, 300);
};

  const renderPage = () => {
    if (isAppLoading || !dashboardData) {
        return <AppLoader error={appLoadError} />;
    }

    switch (currentPage) {
      case 'Dashboard':
        return <Dashboard 
            dashboardData={dashboardData}
            onPlatformSelect={handleSelectPlatform} 
            integrations={integrations} 
            onNavigate={handleNavigation} 
            onViewFullReport={handleViewFullReport} 
            onRecalculate={handleRecalculateScore}
            isRecalculating={isAppLoading}
        />;
      case 'Brand Studio':
        return <BrandStudio brandData={brandData} setBrandData={setBrandData} />;
      case 'Entity Weaver':
        return <EntityWeaverPage entities={entities} setEntities={setEntities} brandData={brandData} userProfile={userProfile} addGenerationToHistory={addGenerationToHistory} />;
      case 'Creative Studio':
        return <CreativeStudio brandData={brandData} creativeTask={creativeTask} onTaskConsumed={clearCreativeTask} addGenerationToHistory={addGenerationToHistory} />;
      case 'Content Analyzer':
        return <ContentAnalyzerPage brandData={brandData} userProfile={userProfile} />;
      case 'Recommendations':
        return <RecommendationsPage brandData={brandData} userProfile={userProfile} onActionFromRecommendation={handleCreateFromRecommendation} addGenerationToHistory={addGenerationToHistory} />;
      case 'Intelligence Hub':
        return <IntelligenceHub dashboardData={dashboardData} addGenerationToHistory={addGenerationToHistory} />;
      case 'History':
        return <HistoryPage history={generationHistory} setHistory={setGenerationHistory} />;
      case 'Integrations':
        return <IntegrationsPage integrations={integrations} onToggleIntegration={handleToggleIntegration} />;
      case 'Showcase':
        return <ShowcasePage brandData={brandData} userProfile={userProfile} />;
      case 'Affiliate Program':
        return <AffiliatePage affiliateData={{ stats: dashboardData.affiliateStats, referrals: dashboardData.affiliateReferrals }} />;
      case 'Settings':
        return <SettingsPage userProfile={userProfile} setUserProfile={setUserProfile} />;
      default:
        return <Dashboard 
            dashboardData={dashboardData}
            onPlatformSelect={handleSelectPlatform} 
            integrations={integrations} 
            onNavigate={handleNavigation} 
            onViewFullReport={handleViewFullReport} 
            onRecalculate={handleRecalculateScore}
            isRecalculating={isAppLoading}
        />;
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }
  
  const assistantBrandData = {
      ...brandData,
      companyName: userProfile.companyName,
  };

  return (
    <div className="flex h-screen bg-background text-foreground font-sans overflow-hidden">
      <Sidebar 
        currentPage={currentPage}
        onNavigate={handleNavigation}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
            userProfile={userProfile} 
            onLogout={handleLogout} 
            onNavigate={handleNavigation}
            onToggleSidebar={toggleSidebar}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4 sm:p-6 lg:p-8">
          {selectedPlatform && dashboardData ? (
            <PlatformDetailPage 
                platform={selectedPlatform} 
                onBackToDashboard={() => setSelectedPlatform(null)} 
                brandData={brandData}
                userProfile={userProfile}
                platformData={dashboardData.platformScores.find(p => p.provider === selectedPlatform)}
            />
          ) : (
            renderPage()
          )}
        </main>
      </div>
      <ChatAssistant brandData={assistantBrandData} />
      {isReportModalOpen && dashboardData && (
            <FullReportModal
                isOpen={isReportModalOpen}
                onClose={closeReportModal}
                isLoading={isGeneratingReport}
                error={reportError}
                reportData={fullReportContent}
                brandName={userProfile.companyName}
            />
        )}
    </div>
  );
};

export default App;