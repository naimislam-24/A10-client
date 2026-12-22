"use client";

import { CalendarX2 } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import type { AppointmentStatusCount } from "@/types/admin";

const statusMeta: Record<
  AppointmentStatusCount["status"],
  { label: string; color: string }
> = {
  completed: { label: "Completed", color: "#10b981" },
  confirmed: { label: "Confirmed", color: "#0ea5e9" },
  pending: { label: "Pending", color: "#f59e0b" },
  cancelled: { label: "Cancelled", color: "#f43f5e" },
};

/** Appointment status distribution across the whole platform. */
export function AppointmentStatusChart({
  data,
}: {
  data: AppointmentStatusCount[];
}) {
  const total = data.reduce((sum, entry) => sum + entry.count, 0);

  if (total === 0) {
    return (
      <EmptyState
        icon={CalendarX2}
        title="No appointments yet"
        description="Once patients start booking consultations, the status distribution will appear here."
        className="py-10"
      />
    );
  }

  const chartData = data
    .filter((entry) => entry.count > 0)
    .map((entry) => ({
      ...entry,
      name: statusMeta[entry.status].label,
      color: statusMeta[entry.status].color,
    }));

  return (
    <div>
      <div className="relative mx-auto h-44 w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 300, height: 176 }}
        >
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="name"
              innerRadius={58}
              outerRadius={78}
              paddingAngle={3}
              strokeWidth={0}
            >
              {chartData.map((entry) => (
                <Cell key={entry.status} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value} appointments`, name]}
              contentStyle={{
                borderRadius: 10,
                border: "1px solid var(--border)",
                background: "var(--popover)",
                color: "var(--popover-foreground)",
                fontSize: 12,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">
            {total}
          </span>
          <span className="text-xs text-muted-foreground">appointments</span>
        </div>
      </div>

      <ul className="mt-4 space-y-2.5">
        {data.map((entry) => (
          <li key={entry.status} className="flex items-center gap-2 text-sm">
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: statusMeta[entry.status].color }}
            />
            <span className="text-muted-foreground">
              {statusMeta[entry.status].label}
            </span>
            <span className="ml-auto font-medium tabular-nums">
              {entry.count}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AppointmentStatusChart;
