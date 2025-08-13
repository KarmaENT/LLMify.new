
import React from 'react';

interface PlatformSelectorProps {
  platforms: { name: string; icon: React.ReactNode }[];
  selectedPlatforms: string[];
  onSelect: (platformName: string) => void;
}

const PlatformSelector: React.FC<PlatformSelectorProps> = ({ platforms, selectedPlatforms, onSelect }) => {
  return (
    <div className="grid grid-cols-4 gap-2">
      {platforms.map((platform) => {
        const isSelected = selectedPlatforms.includes(platform.name);
        return (
          <button
            key={platform.name}
            onClick={() => onSelect(platform.name)}
            className={`flex flex-col items-center justify-center p-2 space-y-1 rounded-lg border-2 transition-all duration-200 ${
              isSelected
                ? 'border-primary bg-primary/10'
                : 'border-transparent bg-muted hover:bg-accent'
            }`}
            aria-pressed={isSelected}
            title={platform.name}
          >
            <div className={`w-6 h-6 ${isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`}>
              {platform.icon}
            </div>
            <span className={`text-xs text-center truncate ${isSelected ? 'text-primary' : 'text-muted-foreground'}`}>{platform.name.split(' ')[0]}</span>
          </button>
        );
      })}
    </div>
  );
};

export default PlatformSelector;