
import React from 'react';
import type { LlmcoKit } from '../../types.ts';
import { Card, CardContent, CardHeader, CardTitle } from './Card.tsx';

interface KitSelectorProps {
  kits: LlmcoKit[];
  selectedKit: LlmcoKit;
  onSelect: (kit: LlmcoKit) => void;
}

const KitSelector: React.FC<KitSelectorProps> = ({ kits, selectedKit, onSelect }) => {
  return (
    <div className="space-y-3">
      {kits.map((kit) => {
        const isSelected = selectedKit.name === kit.name;
        return (
          <button
            key={kit.name}
            onClick={() => onSelect(kit)}
            className={`w-full text-left rounded-lg border-2 transition-all duration-200 ${
              isSelected ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-accent'
            }`}
            aria-pressed={isSelected}
          >
            <div className="flex items-center p-3">
              <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
                {kit.icon}
              </div>
              <div>
                <p className={`font-semibold ${isSelected ? 'text-primary' : 'text-foreground'}`}>{kit.name}</p>
                <p className="text-xs text-muted-foreground">{kit.description}</p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default KitSelector;