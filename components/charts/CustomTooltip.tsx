import React from "react";

export interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
}

export const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-900 dark:bg-zinc-950 text-white px-4 py-2.5 text-xs font-mono border border-zinc-200 dark:border-white/10 rounded-xl shadow-lg">
        <p className="text-zinc-400 mb-1">{label}</p>
        <p className="font-bold text-sm text-zinc-100">{payload[0].value} clicks</p>
      </div>
    );
  }
  return null;
};
