"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  CalendarClock,
  ClipboardList,
  DollarSign,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  Users,
  type LucideIcon,
} from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import AppointmentStatusChart from "@/components/dashboard/admin/charts/AppointmentStatusChart";
import RevenueTrendChart from "@/components/dashboard/admin/charts/RevenueTrendChart";
import TopSpecialtiesChart from "@/components/dashboard/admin/charts/TopSpecialtiesChart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  PageHeaderSkeleton,
  StatGridSkeleton,
} from "@/components/dashboard/shared/LoadingSkeletons";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import StatCard, {
  type StatAccent,
} from "@/components/dashboard/shared/StatCard";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useAsyncData } from "@/hooks/use-async-data";
import { formatCurrency } from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type { AdminOverviewData } from "@/types/admin";

interface StatConfig {
  key: string;
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
  accent: StatAccent;
  href?: string;
}

export default function AdminOverviewPage() {
  const admin = useAdminSession();

  const loadOverview = useCallback(
    () =>
      adminService.getOverview(admin.email).then((response) => response.data),
    [admin.email],
  );

  const { data, isLoading, error, reload } = useAsyncData<AdminOverviewData>(
    loadOverview,
    "We couldn't load the platform overview right now.",
  );

  const summary = data?.summary;

  const stats: StatConfig[] = summary
    ? [
        {
          key: "revenue",
          label: "Total revenue",
          value: formatCurrency(summary.revenue, summary.revenueCurrency),
          hint:
            summary.revenueTransactions === 0
              ? "no completed payments yet"
              : `${summary.revenueTransactions} completed payment${
                  summary.revenueTransactions === 1 ? "" : "s"
                }`,
          icon: DollarSign,
          accent: "emerald",
          href: "/dashboard/admin/transactions",
        },
        {
          key: "users",
          label: "Registered users",
          value: summary.totalUsers.toLocaleString(),
          hint: "all accounts",
          icon: Users,
          accent: "sky",
          href: "/dashboard/admin/users",
        },
        {
          key: "doctors",
          label: "Total doctors",
          value: summary.totalDoctors.toLocaleString(),
          hint: "practitioner accounts",
          icon: Stethoscope,
          accent: "violet",
          href: "/dashboard/admin/doctors",
        },
        {
          key: "pending",
          label: "Pending applications",
          value: summary.pendingApplications.toLocaleString(),
          hint: "awaiting review",
          icon: ClipboardList,
          accent: "amber",
          href: "/dashboard/admin/verification",
        },
        {
          key: "verified",
          label: "Verified doctors",
          value: summary.verifiedDoctors.toLocaleString(),
          hint: "approved or badged",
          icon: BadgeCheck,
          accent: "emerald",
          href: "/dashboard/admin/doctors",
        },
        {
          key: "active",
          label: "Active appointments",
          value: summary.activeAppointments.toLocaleString(),
          hint: "pending + confirmed",
          icon: CalendarClock,
          accent: "sky",
          href: "/dashboard/admin/appointments",
        },
        {
          key: "completed",
          label: "Completed appointments",
          value: summary.completedAppointments.toLocaleString(),
          hint: "finished consultations",
          icon: CalendarCheck,
          accent: "emerald",
          href: "/dashboard/admin/appointments",
        },
      ]
    : [];

  if (isLoading) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading platform overview"
        className="space-y-6"
      >
        <PageHeaderSkeleton />
        <StatGridSkeleton count={4} />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-border/70 bg-card p-5 lg:col-span-2">
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          </div>
          <div className="rounded-2xl border border-border/70 bg-card p-5">
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !data || !summary) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Admin Dashboard"
          title="Platform overview"
          description="Live revenue, user, doctor, and appointment metrics calculated from MongoDB."
        />
        <ErrorState
          title="Couldn't load the overview"
          description={error ?? "No overview data was returned."}
          onRetry={reload}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Platform overview"
        description="Real-time platform metrics. Revenue only counts successfully completed payments."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" render={<Link href="/dashboard/admin/verification" />}>
              <ShieldCheck className="size-4" />
              Review queue
              {summary.pendingApplications > 0 && (
                <span className="ml-1 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  {summary.pendingApplications}
                </span>
              )}
            </Button>
            <Button render={<Link href="/dashboard/admin/transactions" />}>
              <ReceiptText className="size-4" />
              Transaction audit
            </Button>
          </div>
        }
      />

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            title={stat.label}
            value={stat.value}
            hint={stat.hint}
            icon={stat.icon}
            accent={stat.accent}
            href={stat.href}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Monthly revenue</CardTitle>
            <CardDescription>
              Last 12 months from successful payments only.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueTrendChart
              data={data.monthlyRevenue}
              currency={summary.revenueCurrency}
              transactionCount={summary.revenueTransactions}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Appointment status</CardTitle>
            <CardDescription>Distribution across the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <AppointmentStatusChart data={data.appointmentStatus} />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Top specialties</CardTitle>
            <CardDescription>
              Ranked by appointment count.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TopSpecialtiesChart data={data.topSpecialties} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Review workload</CardTitle>
            <CardDescription>Applications waiting on you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-border/70 p-3">
              <span className="text-sm text-muted-foreground">
                Pending applications
              </span>
              <span className="text-lg font-semibold tabular-nums">
                {summary.pendingApplications}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/70 p-3">
              <span className="text-sm text-muted-foreground">
                Verified doctors
              </span>
              <span className="text-lg font-semibold tabular-nums">
                {summary.verifiedDoctors}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border/70 p-3">
              <span className="text-sm text-muted-foreground">
                Total appointments
              </span>
              <span className="text-lg font-semibold tabular-nums">
                {summary.totalAppointments}
              </span>
            </div>
            <Button
              variant="outline"
              className="w-full"
              render={<Link href="/dashboard/admin/verification" />}
            >
              <ShieldCheck className="size-4" />
              Open verification queue
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
