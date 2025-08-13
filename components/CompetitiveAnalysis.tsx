



import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';
import type { CompetitorScore } from '../types.ts';

interface CompetitiveAnalysisProps {
    competitorScores: CompetitorScore[];
}

const CompetitiveAnalysis: React.FC<CompetitiveAnalysisProps> = ({ competitorScores }) => {
    
    const formattedChartData = [
        { metric: 'Overall Score', ...Object.fromEntries(competitorScores.map(c => [c.name, c.overallScore])) },
        { metric: 'Prompt Surfacing', ...Object.fromEntries(competitorScores.map(c => [c.name, c.promptSurfacing])) },
        { metric: 'Context Consistency', ...Object.fromEntries(competitorScores.map(c => [c.name, c.contextualConsistency])) },
        { metric: 'Entity Coverage', ...Object.fromEntries(competitorScores.map(c => [c.name, c.entityCoverage])) },
    ];

    const radarColors = ['var(--tw-colors-primary)', 'var(--tw-colors-green-400)', 'var(--tw-colors-yellow-400)', 'var(--tw-colors-red-400)'];

    return (
        <Card>
            <CardHeader>
                <CardTitle>Competitive Analysis</CardTitle>
                <CardDescription>How your LLMEO performance stacks up against the competition.</CardDescription>
            </CardHeader>
            <CardContent className="h-[450px]">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={formattedChartData}>
                        <defs>
                            {competitorScores.map((competitor, index) => (
                                <radialGradient id={`color-${index}`} key={competitor.name}>
                                    <stop offset="5%" stopColor={radarColors[index]} stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor={radarColors[index]} stopOpacity={0.1}/>
                                </radialGradient>
                            ))}
                        </defs>
                        <PolarGrid stroke="var(--tw-colors-border)" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: 'var(--tw-colors-muted-foreground)' }} fontSize={12} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--tw-colors-muted-foreground)' }} fontSize={10} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--tw-colors-popover)',
                                borderColor: 'var(--tw-colors-border)',
                                borderRadius: '0.5rem',
                            }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        {competitorScores.map((competitor, index) => (
                             <Radar
                                key={competitor.name}
                                name={competitor.name}
                                dataKey={competitor.name}
                                stroke={radarColors[index % radarColors.length]}
                                fill={`url(#color-${index % radarColors.length})`}
                                fillOpacity={0.6}
                                strokeWidth={2}
                            />
                        ))}
                    </RadarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
};

export default CompetitiveAnalysis;