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
import { Stethoscope } from "lucide-react";

import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import type { SpecialtyCount } from "@/types/admin";

/** Top medical specialties ranked by appointment count. */
export function TopSpecialtiesChart({ data }: { data: SpecialtyCount[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={Stethoscope}
        title="No specialty data yet"
        description="Specialties are ranked by appointment count as soon as consultations are booked."
        className="py-10"
      />
    );
  }

  const chartData = [...data].reverse();

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 420, height: 256 }}
      >
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 8, right: 24, left: 8, bottom: 0 }}
          barCategoryGap="30%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="currentColor"
            className="text-border"
          />
          <XAxis
            type="number"
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
          />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            width={110}
            tick={{ fontSize: 12, fill: "currentColor" }}
            className="text-muted-foreground"
          />
          <Tooltip
            cursor={{ fill: "currentColor", opacity: 0.06 }}
            formatter={(value) => [`${value} appointments`, "Appointments"]}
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
            dataKey="count"
            fill="#0ea5e9"
            radius={[0, 6, 6, 0]}
            maxBarSize={22}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default TopSpecialtiesChart;
