

import React, { useState, useMemo } from 'react';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import type { PromptPerformanceData } from '../types.ts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Card.tsx';

type SortKey = keyof Omit<PromptPerformanceData, 'trend' | 'query' | 'trafficImpact'>;
type SortDirection = 'asc' | 'desc';

const TrafficImpactBadge: React.FC<{ impact: 'High' | 'Medium' | 'Low' }> = ({ impact }) => {
    const baseClasses = "px-2 py-0.5 text-xs font-medium rounded-full inline-block";
    const variantClasses = {
        High: "bg-green-500/20 text-green-400",
        Medium: "bg-yellow-500/20 text-yellow-400",
        Low: "bg-red-500/20 text-red-400",
    };
    return <span className={`${baseClasses} ${variantClasses[impact]}`}>{impact}</span>;
};

const SparkLine: React.FC<{ data: { week: number, score: number }[], impact: 'High' | 'Medium' | 'Low' }> = ({ data, impact }) => {
    const color = {
        High: 'var(--tw-colors-green-400)',
        Medium: 'var(--tw-colors-yellow-400)',
        Low: 'var(--tw-colors-red-400)',
    }[impact];
    
    return (
        <div style={{ width: 100, height: 40 }}>
            <ResponsiveContainer>
                <AreaChart data={data} margin={{ top: 5, right: 0, left: 0, bottom: 5 }}>
                     <defs>
                        <linearGradient id={`colorSpark-${impact}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={color} stopOpacity={0.4}/>
                            <stop offset="95%" stopColor={color} stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <YAxis domain={['dataMin - 5', 'dataMax + 5']} hide />
                    <Area type="monotone" dataKey="score" stroke={color} strokeWidth={2} fillOpacity={1} fill={`url(#colorSpark-${impact})`} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

const SortableHeader: React.FC<{
    title: string;
    sortKey: SortKey;
    currentSortKey: SortKey | null;
    sortDirection: SortDirection;
    onSort: (key: SortKey) => void;
}> = ({ title, sortKey, currentSortKey, sortDirection, onSort }) => (
    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground cursor-pointer" onClick={() => onSort(sortKey)}>
        <div className="flex items-center group">
            <span>{title}</span>
            <span className={`ml-2 transition-opacity ${currentSortKey === sortKey ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`}>
                {sortDirection === 'asc' ? '▲' : '▼'}
            </span>
        </div>
    </th>
);

interface PromptPerformanceProps {
    performanceData: PromptPerformanceData[];
}

const PromptPerformance: React.FC<PromptPerformanceProps> = ({ performanceData }) => {
    const [sortConfig, setSortConfig] = useState<{ key: SortKey | null; direction: SortDirection }>({ key: 'avgVisibility', direction: 'desc' });
    
    const handleSort = (key: SortKey) => {
        let direction: SortDirection = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedData = useMemo(() => {
        let sortableItems = [...performanceData];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key!] < b[sortConfig.key!]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key!] > b[sortConfig.key!]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [performanceData, sortConfig]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>Prompt Performance</CardTitle>
                <CardDescription>Analyze which prompts are driving the most visibility and traffic for your brand.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flow-root">
                    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle sm:px-6 lg:px-8">
                            <table className="min-w-full">
                                <thead>
                                    <tr>
                                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-foreground sm:pl-0">Prompt Query</th>
                                        <SortableHeader title="Avg. Visibility" sortKey="avgVisibility" currentSortKey={sortConfig.key} sortDirection={sortConfig.direction} onSort={handleSort} />
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">Traffic Impact</th>
                                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-foreground">4-Week Trend</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {sortedData.map((item) => (
                                        <tr key={item.query} className="hover:bg-accent transition-colors">
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-foreground sm:pl-0">{item.query}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-center text-muted-foreground">{item.avgVisibility}</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground"><TrafficImpactBadge impact={item.trafficImpact} /></td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-muted-foreground">
                                                <SparkLine data={item.trend} impact={item.trafficImpact} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default PromptPerformance;