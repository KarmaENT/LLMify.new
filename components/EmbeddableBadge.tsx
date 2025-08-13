
import React from 'react';

interface EmbeddableBadgeProps {
  theme: 'light' | 'dark';
  platformName: string;
  quote: string;
}

const EmbeddableBadge: React.FC<EmbeddableBadgeProps> = ({ theme, platformName, quote }) => {
  const themeClasses = {
    light: 'bg-white border-zinc-200 text-zinc-900',
    dark: 'bg-card border-border text-card-foreground',
  };

  const currentThemeClasses = themeClasses[theme];
  const primaryTextColor = theme === 'light' ? 'text-cyan-600' : 'text-primary';
  const foregroundTextColor = theme === 'light' ? 'text-zinc-800' : 'text-foreground';
  const mutedTextColor = theme === 'light' ? 'text-zinc-500' : 'text-muted-foreground';


  return (
    <div className={`p-6 border rounded-lg shadow-lg w-full transition-colors ${currentThemeClasses}`}>
      <p className={`text-sm ${mutedTextColor}`}>
        Featured in <span className={`font-bold ${foregroundTextColor}`}>{platformName}</span>
      </p>
      <blockquote className={`my-4 text-lg italic border-l-4 ${theme === 'light' ? 'border-cyan-500' : 'border-primary'} pl-4 ${mutedTextColor}`}>
        {quote ? `"${quote}"` : 'Your generated quote will appear here...'}
      </blockquote>
      <p className={`text-xs text-right ${mutedTextColor}`}>
        Powered by <span className={`font-bold ${primaryTextColor}`}>LLMify</span>
      </p>
    </div>
  );
};

export default EmbeddableBadge;
