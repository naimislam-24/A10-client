"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface EarningsChartDatum {
  day: string;
  earnings: number;
}

interface EarningsChartProps {
  data: EarningsChartDatum[];
  /** ISO currency code; BDT is rendered with the taka symbol. */
  currency?: string;
}

function formatAmount(value: number, currency: string, compact = false): string {
  const amount = Number.isFinite(value) ? value : 0;
  const code = String(currency || "BDT").toUpperCase();

  if (compact && Math.abs(amount) >= 1000) {
    const compactValue = new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(amount);

    return code === "BDT" ? `৳${compactValue}` : `${code} ${compactValue}`;
  }

  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });

  return code === "BDT" ? `৳${formatted}` : `${code} ${formatted}`;
}

export default function EarningsChart({
  data,
  currency = "BDT",
}: EarningsChartProps) {
  return (
    <div className="h-60 w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 360, height: 240 }}
      >
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: -8, bottom: 0 }}
          barCategoryGap="28%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="currentColor"
            className="text-border"
          />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={56}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
            tickFormatter={(value: number) => formatAmount(value, currency, true)}
          />
          <Tooltip
            cursor={{ fill: "currentColor", opacity: 0.06 }}
            formatter={(value) => [
              formatAmount(Number(value), currency),
              "Earnings",
            ]}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
          />
          <Bar
            dataKey="earnings"
            fill="#10b981"
            radius={[6, 6, 0, 0]}
            maxBarSize={38}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
