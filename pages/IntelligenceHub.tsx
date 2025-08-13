
import React from 'react';
import type { DashboardData, GenerationType } from '../types.ts';
import CompetitiveAnalysis from '../components/CompetitiveAnalysis.tsx';
import MarketTrends from '../components/MarketTrends.tsx';
import PromptOpportunityMatrix from '../components/PromptOpportunityMatrix.tsx';
import SentimentAnalysis from '../components/SentimentAnalysis.tsx';
import ContentGapAnalysis from '../components/ContentGapAnalysis.tsx';
import PromptTrackingHeatmap from '../components/PromptTrackingHeatmap.tsx';

const AnimatedDiv: React.FC<{ children: React.ReactNode; delay: number; className?: string; }> = ({ children, delay, className }) => (
    <div className={`animate-fadeInUp ${className}`} style={{ animationDelay: `${delay}ms` }}>
        {children}
    </div>
);

interface IntelligenceHubProps {
  dashboardData: DashboardData;
  addGenerationToHistory: (type: GenerationType, summary: string, data: any) => void;
}

const IntelligenceHub: React.FC<IntelligenceHubProps> = ({ dashboardData, addGenerationToHistory }) => {
  return (
    <div className="space-y-6">
      <AnimatedDiv delay={0}>
        <h1 className="text-3xl font-bold">Intelligence Hub</h1>
        <p className="text-muted-foreground mt-1">Deep insights into your competitive landscape and market trends.</p>
      </AnimatedDiv>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <AnimatedDiv delay={100} className="lg:col-span-3">
            <CompetitiveAnalysis competitorScores={dashboardData.competitorScores} />
        </AnimatedDiv>
        <AnimatedDiv delay={150} className="lg:col-span-2">
            <MarketTrends 
                algorithmUpdates={dashboardData.algorithmUpdates}
                trendingKeywords={dashboardData.trendingKeywords}
            />
        </AnimatedDiv>
      </div>
      
       <AnimatedDiv delay={200}>
        <SentimentAnalysis addGenerationToHistory={addGenerationToHistory} />
      </AnimatedDiv>

      <AnimatedDiv delay={250}>
        <PromptOpportunityMatrix promptOpportunities={dashboardData.promptOpportunities} />
      </AnimatedDiv>
      
      <AnimatedDiv delay={300}>
        <PromptTrackingHeatmap visibilityData={dashboardData.visibilityMatrix} />
      </AnimatedDiv>

      <AnimatedDiv delay={350}>
        <ContentGapAnalysis addGenerationToHistory={addGenerationToHistory} />
      </AnimatedDiv>

    </div>
  );
};

export default IntelligenceHub;