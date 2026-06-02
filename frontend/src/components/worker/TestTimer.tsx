import React, { useEffect, useState } from 'react';
import { Timer, AlertTriangle } from 'lucide-react';

interface TestTimerProps {
  durationMinutes: number;
  onTimeExpired: () => void;
}

export const TestTimer: React.FC<TestTimerProps> = ({ durationMinutes, onTimeExpired }) => {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, onTimeExpired]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`;
  };

  const isLowTime = secondsLeft < 120; // less than 2 minutes

  return (
    <div className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border font-mono text-sm transition-all duration-300 ${
      isLowTime 
        ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-pulse' 
        : 'bg-slate-900 border-slate-800 text-slate-200'
    }`}>
      {isLowTime ? <AlertTriangle className="w-4 h-4 text-rose-400" /> : <Timer className="w-4 h-4 text-indigo-400" />}
      <span>Time Remaining:</span>
      <span className="font-bold text-base">{formatTime(secondsLeft)}</span>
    </div>
  );
};
export default TestTimer;
