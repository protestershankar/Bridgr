import React from 'react';

interface ScoreBarProps {
  score: number; // expected out of 100
  maxScore?: number;
  showText?: boolean;
}

export const ScoreBar: React.FC<ScoreBarProps> = ({ 
  score, 
  maxScore = 100, 
  showText = true 
}) => {
  const percentage = Math.min(100, Math.max(0, (score / maxScore) * 100));

  const getColorClass = (percent: number) => {
    if (percent < 50) return 'bg-rose-500';
    if (percent < 80) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  return (
    <div className="w-full">
      {showText && (
        <div className="flex justify-between items-center mb-1 text-xs font-semibold">
          <span className="text-slate-400">Assessment Score</span>
          <span className={score >= maxScore * 0.8 ? 'text-emerald-400' : score >= maxScore * 0.5 ? 'text-amber-400' : 'text-rose-400'}>
            {score} / {maxScore} ({Math.round(percentage)}%)
          </span>
        </div>
      )}
      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/50">
        <div 
          className={`h-full rounded-full transition-all duration-500 ease-out ${getColorClass(percentage)}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
export default ScoreBar;
