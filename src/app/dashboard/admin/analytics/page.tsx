import { ChartColumn } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function AdminAnalyticsPage() {
  return (
    <ModulePlaceholder
      eyebrow="Admin Dashboard"
      title="Global Overview Analytics"
      description="Monitor total users, doctors, appointments, revenue, monthly trends, and popular medical departments from one executive view."
      icon={ChartColumn}
      emptyTitle="Analytics workspace ready for data"
      emptyDescription="Detailed charts and platform KPIs will be connected in the dashboard module phase using the typed analytics service layer."
    />
  );
}
