import React from 'react';
import type { KpiData } from '../types.ts';

const KpiCard: React.FC<KpiData> = ({ title, value, change, changeType, description }) => {
  const isIncrease = changeType === 'increase';
  const changeColor = isIncrease ? 'text-green-400' : 'text-red-400';
  const arrow = isIncrease ? '↑' : '↓';

  return (
    <div className="bg-card border border-border rounded-lg p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
        <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-muted-foreground"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <div className="mt-2">
            <p className="text-3xl font-bold text-foreground">{value}</p>
        </div>
        <div className="flex items-baseline mt-2">
            <p className={`flex items-baseline text-sm font-semibold ${changeColor}`}>
                {arrow}
                {change.toFixed(1)}%
            </p>
            <p className="text-xs text-muted-foreground ml-2 truncate">{description}</p>
        </div>
    </div>
  );
};

export default KpiCard;