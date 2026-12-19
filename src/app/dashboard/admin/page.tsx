import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  FileBarChart,
  Plus,
  Star,
  Stethoscope,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import StatCard from "@/components/dashboard/shared/StatCard";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/dashboard/shared/StatusBadges";
import ActivityChart from "@/components/dashboard/charts/ActivityChart";
import StatusDonut from "@/components/dashboard/charts/StatusDonut";
import {
  adminAppointments,
  adminStats,
  departmentLoad,
  topDoctors,
} from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

const statIcons = [Users, Stethoscope, CalendarDays, DollarSign];
const statAccents = ["emerald", "sky", "amber", "violet"] as const;

const avatarColors = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
];

function initials(name: string) {
  return name
    .replace(/^Dr\.\s*/, "")
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminDashboardPage() {
  return (
    <div id="overview" className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Hospital performance
          </h2>
          <p className="text-sm text-muted-foreground">
            A snapshot of activity across all departments.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="h-8 gap-1.5 rounded-lg px-2.5 text-muted-foreground"
          >
            <CalendarDays className="size-3.5" />
            December 2026
          </Badge>
          <Button variant="outline">
            <Download className="size-4" />
            Export
          </Button>
          <Button>
            <Plus className="size-4" />
            New appointment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {adminStats.map((stat, index) => (
          <StatCard
            key={stat.label}
            {...stat}
            icon={statIcons[index]}
            accent={statAccents[index]}
          />
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle>Appointments &amp; revenue</CardTitle>
            <CardDescription>
              Monthly performance for the last 12 months.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityChart />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s appointments</CardTitle>
            <CardDescription>Status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <StatusDonut />
          </CardContent>
        </Card>
      </div>

      {/* Appointments + top doctors */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="appointments" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent appointments</CardTitle>
            <CardDescription>
              Latest bookings across the hospital.
            </CardDescription>
            <CardAction>
              <Link
                href="/dashboard/admin#appointments"
                className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                View all
                <ArrowRight className="size-3.5" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Patient</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {adminAppointments.slice(0, 6).map((appointment, index) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                            avatarColors[index % avatarColors.length],
                          )}
                        >
                          {initials(appointment.patient)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {appointment.patient}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {appointment.id}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{appointment.doctor}</p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.specialty}
                      </p>
                    </TableCell>
                    <TableCell>
                      <p className="flex items-center gap-1.5 text-sm">
                        <Clock className="size-3.5 text-muted-foreground" />
                        {appointment.time}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.date}
                      </p>
                    </TableCell>
                    <TableCell>
                      <AppointmentStatusBadge status={appointment.status} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={appointment.payment} />
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        aria-label={`View ${appointment.id}`}
                        className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <ChevronRight className="size-4" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card id="doctors" className="scroll-mt-24">
          <CardHeader>
            <CardTitle>Top doctors</CardTitle>
            <CardDescription>By appointments this month.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {topDoctors.map((doctor, index) => (
              <div
                key={doctor.name}
                className="flex items-center gap-2.5 rounded-lg px-1 py-2 transition-colors hover:bg-muted/60"
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                    avatarColors[index % avatarColors.length],
                  )}
                >
                  {initials(doctor.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{doctor.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {doctor.specialty} · {doctor.appointments} visits
                  </p>
                </div>
                <div className="text-right">
                  <p className="flex items-center justify-end gap-1 text-xs font-medium">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {doctor.rating}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {doctor.revenue}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Departments + quick actions */}
      <div id="departments" className="grid scroll-mt-24 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Department load</CardTitle>
            <CardDescription>
              Bed and consultation occupancy by department.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {departmentLoad.map((department) => (
              <div key={department.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{department.name}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {department.value}%
                  </span>
                </div>
                <Progress value={department.value} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Common admin tasks.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {[
              { label: "Add doctor", icon: UserPlus },
              { label: "New appointment", icon: CalendarPlus },
              { label: "Generate report", icon: FileBarChart },
              { label: "Manage slots", icon: CalendarDays },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  className="flex flex-col items-start gap-2 rounded-xl border border-border bg-background p-3 text-left transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/5"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-xs font-medium">{action.label}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
