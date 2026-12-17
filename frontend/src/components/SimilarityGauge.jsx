import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';

export default function SimilarityGauge({ percentage }) {
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const data = [
    { name: 'Matched', value: clamped },
    { name: 'Unique', value: Math.max(0, 100 - clamped) },
  ];

  const accentColor =
    clamped >= 70 ? '#7c3aed' : clamped >= 35 ? '#4f46e5' : '#2563eb';

  return (
    <div className="relative w-44 h-44 mx-auto">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            cx="50%"
            cy="50%"
            innerRadius={58}
            outerRadius={76}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            isAnimationActive={false}
          >
            <Cell fill={accentColor} />
            <Cell fill="#e2e8f0" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="text-3xl font-bold text-slate-900 tracking-tight">
          {clamped.toFixed(1)}%
        </span>
        <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider mt-0.5">
          Similarity
        </span>
      </div>
    </div>
  );
}
