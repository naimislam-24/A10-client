"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { monthlyActivity } from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

type Metric = "appointments" | "revenue";

export default function ActivityChart() {
  const [metric, setMetric] = useState<Metric>("appointments");

  return (
    <div>
      <div className="mb-4 flex items-center gap-1 rounded-lg bg-muted p-0.5 text-xs font-medium">
        {(
          [
            { key: "appointments", label: "Appointments" },
            { key: "revenue", label: "Revenue" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setMetric(item.key)}
            className={cn(
              "rounded-md px-2.5 py-1 transition-colors",
              metric === item.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 600, height: 256 }}
        >
          <AreaChart
            data={monthlyActivity}
            margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
          >
            <defs>
              <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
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
                metric === "revenue"
                  ? `$${Math.round(value / 1000)}k`
                  : String(value)
              }
            />
            <Tooltip
              cursor={{ stroke: "#10b981", strokeWidth: 1, strokeDasharray: "4 4" }}
              formatter={(value) => [
                metric === "revenue"
                  ? `$${Number(value).toLocaleString()}`
                  : Number(value).toLocaleString(),
                metric === "revenue" ? "Revenue" : "Appointments",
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
            <Area
              type="monotone"
              dataKey={metric}
              stroke="#10b981"
              strokeWidth={2.5}
              fill="url(#activityFill)"
              activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
