"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

const DATA = [
  { day: "Lun", credits: 120 },
  { day: "Mar", credits: 180 },
  { day: "Mer", credits: 90 },
  { day: "Jeu", credits: 240 },
  { day: "Ven", credits: 310 },
  { day: "Sam", credits: 150 },
  { day: "Dim", credits: 200 },
];

export function CreditsUsageChart() {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={DATA} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="creditsGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--color-brand)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-border)" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            background: "var(--color-popover)",
            border: "1px solid var(--color-border)",
            borderRadius: 8,
            fontSize: 12,
          }}
          labelStyle={{ color: "var(--color-foreground)" }}
        />
        <Area
          type="monotone"
          dataKey="credits"
          stroke="var(--color-brand)"
          strokeWidth={2}
          fill="url(#creditsGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
