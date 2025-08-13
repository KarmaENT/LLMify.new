
import React from 'react';
import type { Integration, IntegrationName } from '../types.ts';
import { INTEGRATIONS_LIST } from '../constants.tsx';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card.tsx';
import { Button } from '../components/ui/Button.tsx';

interface IntegrationsPageProps {
  integrations: Record<IntegrationName, boolean>;
  onToggleIntegration: (name: IntegrationName) => void;
}

const IntegrationCard: React.FC<{
    integration: Integration;
    isConnected: boolean;
    onToggle: (name: IntegrationName) => void;
}> = ({ integration, isConnected, onToggle }) => {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 text-foreground">{integration.logo}</div>
                    <CardTitle>{integration.name}</CardTitle>
                </div>
                 <div className={`flex items-center text-xs font-medium px-2 py-1 rounded-full ${isConnected ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-muted-foreground/50'}`}></div>
                    {isConnected ? 'Connected' : 'Not Connected'}
                </div>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground mb-6 min-h-[40px]">{integration.description}</p>
                <Button
                    onClick={() => onToggle(integration.name)}
                    variant={isConnected ? 'destructive' : 'default'}
                    className="w-full"
                >
                    {isConnected ? 'Disconnect' : 'Connect'}
                </Button>
            </CardContent>
        </Card>
    );
};


const IntegrationsPage: React.FC<IntegrationsPageProps> = ({ integrations, onToggleIntegration }) => {
  return (
    <div className="space-y-6 animate-fadeInUp">
        <div>
            <h1 className="text-3xl font-bold">Integrations</h1>
            <p className="text-muted-foreground mt-1">Connect your tools to LLMify to unlock powerful new capabilities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INTEGRATIONS_LIST.map((integration) => (
                <IntegrationCard 
                    key={integration.name}
                    integration={integration}
                    isConnected={integrations[integration.name]}
                    onToggle={onToggleIntegration}
                />
            ))}
        </div>
    </div>
  );
};

export default IntegrationsPage;
