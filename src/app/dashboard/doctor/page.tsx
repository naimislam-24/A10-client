import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Star,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import EarningsChart from "@/components/dashboard/charts/EarningsChart";
import {
  doctorAppointments,
  doctorReviews,
  doctorStats,
  todaySchedule,
} from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

const statIcons = [CalendarCheck, Users, Wallet, Star];
const statAccents = ["emerald", "sky", "violet", "amber"] as const;

const avatarColors = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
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

export default function DoctorDashboardPage() {
  return (
    <div id="overview" className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Your day at a glance
          </h2>
          <p className="text-sm text-muted-foreground">
            Friday, December 19, 2026 · Cardiology
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="h-8 gap-1.5 rounded-lg px-2.5 text-muted-foreground"
          >
            <CalendarDays className="size-3.5" />
            This week
          </Badge>
          <Button variant="outline">
            <Clock className="size-4" />
            Manage availability
          </Button>
          <Button>
            <Plus className="size-4" />
            Add slot
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {doctorStats.map((stat, index) => (
          <StatCard
            key={stat.label}
            {...stat}
            icon={statIcons[index]}
            accent={statAccents[index]}
          />
        ))}
      </div>

      {/* Schedule + earnings */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="schedule" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Today&apos;s schedule</CardTitle>
            <CardDescription>
              6 consultations · 3 completed, 3 remaining
            </CardDescription>
            <CardAction>
              <Badge variant="secondary" className="gap-1.5">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-1">
            {todaySchedule.map((item) => {
              const TypeIcon = item.type === "Video" ? Video : MapPin;
              const isDone = item.status === "completed";
              return (
                <div
                  key={`${item.time}-${item.patient}`}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-muted/60",
                    isDone && "opacity-70"
                  )}
                >
                  <div className="w-16 shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                    {item.time}
                  </div>
                  <div className="relative flex flex-col items-center self-stretch">
                    <span
                      className={cn(
                        "mt-1 size-2.5 rounded-full ring-4",
                        isDone
                          ? "bg-emerald-500 ring-emerald-500/15"
                          : item.status === "confirmed"
                            ? "bg-sky-500 ring-sky-500/15"
                            : "bg-amber-500 ring-amber-500/15"
                      )}
                    />
                    <span className="mt-1 w-px flex-1 bg-border" />
                  </div>
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      avatarColors[
                        todaySchedule.indexOf(item) % avatarColors.length
                      ]
                    )}
                  >
                    {initials(item.patient)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.patient}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {item.reason}
                    </p>
                  </div>
                  <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                    <TypeIcon className="size-3.5" />
                    {item.type}
                  </span>
                  <AppointmentStatusBadge
                    status={item.status}
                    className="hidden md:inline-flex"
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Weekly earnings</CardTitle>
            <CardDescription>Dec 14 – Dec 20, 2026</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex items-end justify-between">
              <div>
                <p className="text-2xl font-semibold tracking-tight">$3,420</p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">
                    +9.4%
                  </span>{" "}
                  vs last week
                </p>
              </div>
              <Badge variant="secondary">Paid out</Badge>
            </div>
            <EarningsChart />
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            <Wallet className="mr-1.5 size-3.5" />
            Next payout scheduled for Dec 24.
          </CardFooter>
        </Card>
      </div>

      {/* Appointments + reviews */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="appointments" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Upcoming appointments</CardTitle>
            <CardDescription>Confirmed and pending bookings.</CardDescription>
            <CardAction>
              <button
                type="button"
                className="flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                View all
                <ArrowRight className="size-3.5" />
              </button>
            </CardAction>
          </CardHeader>
          <CardContent className="px-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Patient</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctorAppointments.map((appointment, index) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                            avatarColors[index % avatarColors.length]
                          )}
                        >
                          {initials(appointment.patient)}
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {appointment.patient}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {appointment.specialty}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="size-3.5" />
                        In-person
                      </span>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{appointment.time}</p>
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

        <Card id="reviews" className="scroll-mt-24">
          <CardHeader>
            <CardTitle>Recent reviews</CardTitle>
            <CardDescription>What your patients are saying.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {doctorReviews.map((review, index) => (
              <div
                key={review.patient}
                className={cn(
                  "space-y-1.5",
                  index !== doctorReviews.length - 1 && "border-b pb-4"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full text-[10px] font-semibold",
                        avatarColors[index % avatarColors.length]
                      )}
                    >
                      {initials(review.patient)}
                    </span>
                    <span className="text-sm font-medium">
                      {review.patient}
                    </span>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    {review.date}
                  </span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <Star
                      key={starIndex}
                      className={cn(
                        "size-3",
                        starIndex < review.rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      )}
                    />
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
