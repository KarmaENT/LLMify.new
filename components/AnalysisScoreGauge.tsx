
import React, { useState, useEffect } from 'react';

interface AnalysisScoreGaugeProps {
  score: number;
}

const AnalysisScoreGauge: React.FC<AnalysisScoreGaugeProps> = ({ score }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [strokeDash, setStrokeDash] = useState('0, 100');

  useEffect(() => {
    // Animate the score number
    if (animatedScore < score) {
      const timer = setTimeout(() => {
        setAnimatedScore(prev => Math.min(prev + 1, score));
      }, 15);
      return () => clearTimeout(timer);
    }
  }, [animatedScore, score]);

  useEffect(() => {
    // Animate the SVG ring
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;
    setStrokeDash(`${circumference - offset}, ${circumference}`);
  }, [score]);
  
  const getRingColor = (s: number) => {
    if (s >= 70) return 'text-green-400';
    if (s >= 40) return 'text-yellow-400';
    return 'text-red-500';
  };

  return (
    <div className="relative w-48 h-48">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
        <circle
          className="text-accent"
          stroke="currentColor"
          strokeWidth="10"
          fill="transparent"
          r="52"
          cx="60"
          cy="60"
        />
        <circle
          className={`${getRingColor(score)} transition-all duration-1000 ease-out`}
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          fill="transparent"
          r="52"
          cx="60"
          cy="60"
          strokeDasharray={strokeDash}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-foreground">{animatedScore}</span>
        <span className="text-sm text-muted-foreground">Score</span>
      </div>
    </div>
  );
};

export default AnalysisScoreGauge;
