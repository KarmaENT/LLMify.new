

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import type { PromptOpportunity } from '../types.ts';

const Quadrant: React.FC<{
  title: string;
  description: string;
  prompts: PromptOpportunity[];
}> = ({ title, description, prompts }) => {

  const getVisibilityColor = (score: number) => {
    if (score >= 70) return 'bg-green-500';
    if (score >= 30) return 'bg-yellow-400';
    return 'bg-red-500';
  };

  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-2 overflow-y-auto">
        {prompts.length > 0 ? (
          prompts.map((prompt) => (
            <div
              key={prompt.query}
              className="group flex items-center justify-between text-sm p-2 rounded-md hover:bg-accent/50 transition-colors cursor-pointer"
            >
              <span className="text-muted-foreground group-hover:text-foreground transition-colors">{prompt.query}</span>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs text-foreground">{prompt.currentVisibility}</span>
                <div className={`h-2 w-2 rounded-full ${getVisibilityColor(prompt.currentVisibility)}`}></div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-xs text-muted-foreground">No prompts in this category.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

interface PromptOpportunityMatrixProps {
    promptOpportunities: PromptOpportunity[];
}

const PromptOpportunityMatrix: React.FC<PromptOpportunityMatrixProps> = ({ promptOpportunities }) => {
    const quadrants = {
        quickWins: promptOpportunities.filter(p => p.trafficPotential === 'High' && p.competitiveDensity === 'Low'),
        growthAreas: promptOpportunities.filter(p => p.trafficPotential === 'High' && p.competitiveDensity === 'Medium'),
        battleground: promptOpportunities.filter(p => p.trafficPotential === 'High' && p.competitiveDensity === 'High'),
        nicheOpportunities: promptOpportunities.filter(p => p.trafficPotential === 'Medium' && p.competitiveDensity === 'Low'),
        coreTerritory: promptOpportunities.filter(p => p.trafficPotential === 'Medium' && p.competitiveDensity === 'Medium'),
        saturated: promptOpportunities.filter(p => p.trafficPotential === 'Medium' && p.competitiveDensity === 'High'),
        longTail: promptOpportunities.filter(p => p.trafficPotential === 'Low' && p.competitiveDensity === 'Low'),
        specialized: promptOpportunities.filter(p => p.trafficPotential === 'Low' && p.competitiveDensity === 'Medium'),
        avoid: promptOpportunities.filter(p => p.trafficPotential === 'Low' && p.competitiveDensity === 'High'),
    };
    
  return (
    <Card>
      <CardHeader>
        <CardTitle>Prompt Opportunity Matrix</CardTitle>
        <CardDescription>
          Identify your most valuable prompt opportunities based on traffic potential and competitive density.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-end items-center text-xs text-muted-foreground space-x-4 mb-2 pr-4">
            <span>Competitive Density</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
        </div>
        <div className="flex gap-4">
            <div className="flex flex-col justify-around text-xs text-muted-foreground -mt-10">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform -rotate-90 self-center mb-2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                <span className="transform -rotate-90 whitespace-nowrap">Traffic Potential</span>
            </div>
            <div className="flex-grow grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Row 1: High Traffic Potential */}
              <Quadrant title="Quick Wins" description="High Potential, Low Competition" prompts={quadrants.quickWins} />
              <Quadrant title="Growth Areas" description="High Potential, Medium Competition" prompts={quadrants.growthAreas} />
              <Quadrant title="Competitive Battleground" description="High Potential, High Competition" prompts={quadrants.battleground} />
              
              {/* Row 2: Medium Traffic Potential */}
              <Quadrant title="Niche Opportunities" description="Medium Potential, Low Competition" prompts={quadrants.nicheOpportunities} />
              <Quadrant title="Core Territory" description="Medium Potential, Medium Competition" prompts={quadrants.coreTerritory} />
              <Quadrant title="Saturated Markets" description="Medium Potential, High Competition" prompts={quadrants.saturated} />

              {/* Row 3: Low Traffic Potential */}
              <Quadrant title="Long-Tail Keywords" description="Low Potential, Low Competition" prompts={quadrants.longTail} />
              <Quadrant title="Specialized Topics" description="Low Potential, Medium Competition" prompts={quadrants.specialized} />
              <Quadrant title="Monitor / Avoid" description="Low Potential, High Competition" prompts={quadrants.avoid} />
            </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PromptOpportunityMatrix;