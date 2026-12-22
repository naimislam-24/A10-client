"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { formatCurrency } from "@/lib/admin-format";
import type { MonthlyRevenuePoint } from "@/types/admin";
import { CreditCard } from "lucide-react";

interface RevenueTrendChartProps {
  data: MonthlyRevenuePoint[];
  currency: string;
  /** Successful payments counted — zero means payments are not live yet. */
  transactionCount: number;
}

/** Monthly revenue trend built only from successfully completed payments. */
export function RevenueTrendChart({
  data,
  currency,
  transactionCount,
}: RevenueTrendChartProps) {
  if (transactionCount === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No completed payments yet"
        description="Revenue appears here once payment processing is live and a payment reaches a successful status. Pending, failed and refunded payments are never counted."
        className="py-10"
      />
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 600, height: 256 }}
      >
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="currentColor"
            className="text-border"
          />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
            dy={6}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
            tickFormatter={(value: number) =>
              value >= 1000 ? `${Math.round(value / 1000)}k` : String(value)
            }
          />
          <Tooltip
            cursor={{ stroke: "#10b981", strokeWidth: 2, strokeDasharray: "4 4" }}
            formatter={(value) => [
              formatCurrency(Number(value), currency),
              "Revenue",
            ]}
            labelFormatter={(_, payload) => {
              const point = payload?.[0]?.payload as
                | MonthlyRevenuePoint
                | undefined;

              return point ? `${point.month} (${point.key})` : "";
            }}
            contentStyle={{
              borderRadius: 10,
              border: "1px solid var(--border)",
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              fontSize: 12,
              boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#10b981"
            strokeWidth={2.5}
            fill="url(#revenueFill)"
            activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RevenueTrendChart;
