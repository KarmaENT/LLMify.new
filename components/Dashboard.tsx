
import React from 'react';
import ScoreChart from './ScoreChart.tsx';
import VisibilityMatrix from './VisibilityMatrix.tsx';
import HeroScore from './HeroScore.tsx';
import PlatformScores from './PlatformScores.tsx';
import AttributionWidget from './AttributionWidget.tsx';
import KpiCard from './KpiCard.tsx';
import PromptPerformance from './PromptPerformance.tsx';
import type { LlmProvider, IntegrationName, DashboardData } from '../types.ts';

const AnimatedDiv: React.FC<{ children: React.ReactNode; delay: number; className?: string; }> = ({ children, delay, className }) => (
    <div className={`animate-fadeInUp ${className}`} style={{ animationDelay: `${delay}ms` }}>
        {children}
    </div>
);

interface DashboardProps {
    dashboardData: DashboardData;
    onPlatformSelect: (platform: LlmProvider) => void;
    integrations: Record<IntegrationName, boolean>;
    onNavigate: (page: string) => void;
    onViewFullReport: (score: number, summary: string) => void;
    onRecalculate: () => void;
    isRecalculating: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ dashboardData, onPlatformSelect, integrations, onNavigate, onViewFullReport, onRecalculate, isRecalculating }) => {
  return (
    <div className="space-y-6">
      <AnimatedDiv delay={0}>
        <HeroScore 
            score={dashboardData.llmEoScore}
            summary={dashboardData.llmEoSummary}
            onViewFullReport={onViewFullReport} 
            onRecalculate={onRecalculate}
            isLoading={isRecalculating}
        />
      </AnimatedDiv>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {dashboardData.kpis.map((kpi, index) => (
            <AnimatedDiv key={kpi.title} delay={100 + index * 50}>
                <KpiCard {...kpi} />
            </AnimatedDiv>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AnimatedDiv delay={300} className="lg:col-span-2">
          <ScoreChart scoreData={dashboardData.scoreHistory} />
        </AnimatedDiv>
        <AnimatedDiv delay={350} className="lg:col-span-1 space-y-6">
            <PlatformScores platformScores={dashboardData.platformScores} onPlatformSelect={onPlatformSelect} />
            <AttributionWidget attributionData={dashboardData.attribution} integrations={integrations} onNavigate={onNavigate} />
        </AnimatedDiv>
      </div>
      
      <AnimatedDiv delay={400}>
        <VisibilityMatrix visibilityData={dashboardData.visibilityMatrix} />
      </AnimatedDiv>

      <AnimatedDiv delay={500}>
        <PromptPerformance performanceData={dashboardData.promptPerformance} />
      </AnimatedDiv>

    </div>
  );
};

export default Dashboard;