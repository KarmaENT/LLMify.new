

import React from 'react';
import type { IntegrationName, AttributionData } from '../types.ts';
import { Button } from './ui/Button.tsx';

interface AttributionWidgetProps {
    integrations: Record<IntegrationName, boolean>;
    onNavigate: (page: string) => void;
    attributionData: AttributionData;
}

const AttributionWidget: React.FC<AttributionWidgetProps> = ({ integrations, onNavigate, attributionData }) => {
    const isConnected = Object.values(integrations).some(status => status === true);

    if (!isConnected) {
        return (
             <div className="bg-card border border-border p-4 sm:p-6 rounded-lg shadow-sm h-full flex flex-col items-center justify-center text-center">
                <div className="mb-3">
                     <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M18 8L22 12L18 16"/><path d="M6 8L2 12L6 16"/><path d="M12.5 4L11.5 20"/></svg>
                </div>
                <h3 className="text-md font-semibold text-card-foreground mb-1">Prove Your ROI</h3>
                <p className="text-sm text-muted-foreground mb-4">Connect your CRM to attribute leads and revenue to your LLMEO strategy.</p>
                <Button onClick={() => onNavigate('Integrations')}>Connect CRM</Button>
            </div>
        );
    }
    
    return (
        <div className="bg-card border border-border p-4 sm:p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-card-foreground mb-4">Attribution & ROI</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-baseline">
                    <p className="text-sm text-muted-foreground">Leads from LLM</p>
                    <p className="text-xl font-semibold text-foreground">{attributionData.leadsFromLLM}</p>
                </div>
                 <div className="flex justify-between items-baseline">
                    <p className="text-sm text-muted-foreground">Conversion Rate</p>
                    <p className="text-xl font-semibold text-foreground">{attributionData.conversionRate}%</p>
                </div>
                 <div className="flex justify-between items-baseline">
                    <p className="text-sm text-muted-foreground">Attributed Revenue</p>
                    <p className="text-xl font-semibold text-foreground">${attributionData.attributedRevenue.toLocaleString()}</p>
                </div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">Data synced from CRM integration.</p>
        </div>
    );
};

export default AttributionWidget;