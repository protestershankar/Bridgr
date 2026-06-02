import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface DataPoint {
  label: string;
  value: number;
}

interface AnalyticsChartProps {
  title: string;
  data: DataPoint[];
  color?: 'blue' | 'emerald' | 'violet';
  prefix?: string;
  suffix?: string;
}

export const AnalyticsChart: React.FC<AnalyticsChartProps> = ({
  title,
  data,
  color = 'blue',
  prefix = '',
  suffix = '',
}) => {
  const values = data.map((d) => d.value);
  const maxValue = Math.max(...values, 1);

  const colorStyles = {
    blue: {
      gradient: 'url(#blueGrad)',
      stroke: '#3b82f6',
      fill: '#3b82f6',
      bgGlow: 'bg-blue-500/10 text-blue-400',
    },
    emerald: {
      gradient: 'url(#emeraldGrad)',
      stroke: '#10b981',
      fill: '#10b981',
      bgGlow: 'bg-emerald-500/10 text-emerald-400',
    },
    violet: {
      gradient: 'url(#violetGrad)',
      stroke: '#8b5cf6',
      fill: '#8b5cf6',
      bgGlow: 'bg-violet-500/10 text-violet-400',
    },
  };

  const style = colorStyles[color];

  // SVG parameters
  const height = 160;
  const width = 500;
  const padding = 20;
  const chartHeight = height - padding * 2;
  const chartWidth = width - padding * 2;

  // Generate coordinates for SVG line path
  const points = data.map((d, index) => {
    const x = padding + (index / (data.length - 1)) * chartWidth;
    const y = padding + chartHeight - (d.value / maxValue) * chartHeight;
    return { x, y };
  });

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = points.length > 0 
    ? `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`
    : '';

  // Determine trend percentage based on first vs last value
  const firstVal = values[0] || 0;
  const lastVal = values[values.length - 1] || 0;
  const trendPercent = firstVal === 0 ? 0 : Math.round(((lastVal - firstVal) / firstVal) * 100);

  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl w-full">
      <div className="flex justify-between items-start mb-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{title}</p>
          <h4 className="text-2xl font-bold text-white mt-1">
            {prefix}
            {lastVal.toLocaleString()}
            {suffix}
          </h4>
        </div>
        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${trendPercent >= 0 ? style.bgGlow : 'bg-rose-500/10 text-rose-400'}`}>
          {trendPercent >= 0 ? (
            <>
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+{trendPercent}%</span>
            </>
          ) : (
            <>
              <TrendingDown className="w-3.5 h-3.5" />
              <span>{trendPercent}%</span>
            </>
          )}
        </div>
      </div>

      {/* SVG Container */}
      <div className="relative w-full h-40">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="violetGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="3 3" />
          <line x1={padding} y1={padding + chartHeight / 2} x2={width - padding} y2={padding + chartHeight / 2} stroke="#1e293b" strokeDasharray="3 3" />
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#1e293b" />

          {/* Area */}
          {areaPath && <path d={areaPath} fill={style.gradient} />}

          {/* Line */}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={style.stroke}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Interactive dots */}
          {points.map((p, index) => (
            <circle
              key={index}
              cx={p.x}
              cy={p.y}
              r="4"
              className="fill-slate-950 stroke-2 cursor-pointer transition-all duration-200 hover:r-6"
              style={{ stroke: style.stroke }}
            />
          ))}
        </svg>
      </div>

      {/* X Axis Labels */}
      <div className="flex justify-between items-center mt-3 px-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        <span>{data[0]?.label}</span>
        <span>{data[Math.floor(data.length / 2)]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
};
export default AnalyticsChart;
