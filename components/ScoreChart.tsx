import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { ScoreData } from '../types.ts';

interface ScoreChartProps {
  scoreData: ScoreData[];
}

const ScoreChart: React.FC<ScoreChartProps> = ({ scoreData }) => {
  return (
    <div className="bg-card border border-border p-4 sm:p-6 rounded-lg shadow-sm h-[450px]">
       <h3 className="text-lg font-semibold text-card-foreground mb-4">LLMEO Score Over Time</h3>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart
          data={scoreData}
          margin={{
            top: 5,
            right: 20,
            left: -10,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--tw-colors-border)" />
          <XAxis dataKey="month" tick={{ fill: 'var(--tw-colors-muted-foreground)' }} fontSize={12} stroke="var(--tw-colors-border)" axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'var(--tw-colors-muted-foreground)' }} fontSize={12} stroke="var(--tw-colors-border)" axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ stroke: 'var(--tw-colors-accent)', strokeWidth: 1.5 }}
            contentStyle={{
              backgroundColor: 'var(--tw-colors-popover)',
              borderColor: 'var(--tw-colors-border)',
              color: 'var(--tw-colors-popover-foreground)',
              borderRadius: '0.5rem',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            }}
            labelStyle={{ color: 'var(--tw-colors-muted-foreground)' }}
          />
          <Legend wrapperStyle={{ color: 'var(--tw-colors-muted-foreground)', paddingTop: '10px' }} />
          <Line 
            type="monotone" 
            dataKey="score" 
            name="LLMEO Score"
            stroke="var(--tw-colors-primary)" 
            strokeWidth={2.5}
            activeDot={{ r: 8, fill: 'var(--tw-colors-primary)', stroke: 'var(--tw-colors-card)', strokeWidth: 2 }} 
            dot={{ r: 4, stroke: 'var(--tw-colors-primary)', strokeWidth: 2, fill: 'var(--tw-colors-card)' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScoreChart;