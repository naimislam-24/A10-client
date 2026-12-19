import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Droplets,
  HeartPulse,
  MapPin,
  Pill,
  Plus,
  Scale,
  ShieldCheck,
  Star,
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
import {
  healthVitals,
  nextAppointment,
  patientHistory,
  patientStats,
  recommendedDoctors,
} from "@/lib/dashboard-data";
import { cn } from "@/lib/utils";

const statIcons = [CalendarCheck, CheckCircle2, Pill, Wallet];
const statAccents = ["emerald", "sky", "violet", "amber"] as const;
const vitalIcons = [HeartPulse, Activity, Droplets, Scale];

const avatarColors = [
  "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400",
  "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400",
  "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400",
  "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400",
  "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
];

const prescriptions = [
  { name: "Atorvastatin", dosage: "10 mg · Once daily", refill: "Refill due in 3 days" },
  { name: "Metoprolol", dosage: "25 mg · Twice daily", refill: "24 tablets left" },
  { name: "Aspirin", dosage: "75 mg · Once daily", refill: "Refill due in 12 days" },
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

export default function PatientDashboardPage() {
  return (
    <div id="overview" className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Your health overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Appointments, prescriptions and vitals in one place.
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
          <Button>
            <Plus className="size-4" />
            Book appointment
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {patientStats.map((stat, index) => (
          <StatCard
            key={stat.label}
            {...stat}
            icon={statIcons[index]}
            accent={statAccents[index]}
          />
        ))}
      </div>

      {/* Next appointment + vitals */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card
          id="next-visit"
          className="scroll-mt-24 overflow-hidden lg:col-span-2"
        >
          <div className="relative overflow-hidden bg-gradient-to-r from-emerald-600 to-teal-700 p-5 text-white">
            <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/10" />
            <div className="absolute -bottom-16 right-16 size-32 rounded-full bg-white/5" />
            <div className="relative flex items-center justify-between gap-3">
              <Badge className="border-white/20 bg-white/15 text-white backdrop-blur-sm">
                Upcoming visit
              </Badge>
              <span className="flex items-center gap-1.5 text-xs text-emerald-50">
                <Clock className="size-3.5" />
                in 2 days
              </span>
            </div>
            <div className="relative mt-4 flex items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-full bg-white/15 text-sm font-semibold backdrop-blur-sm">
                AR
              </span>
              <div>
                <p className="text-base font-semibold">{nextAppointment.doctor}</p>
                <p className="text-xs text-emerald-50/90">
                  {nextAppointment.specialty}
                </p>
              </div>
            </div>
          </div>

          <CardContent className="space-y-4 pt-1">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-lg bg-muted/60 p-3">
                <CalendarDays className="mt-0.5 size-4 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Date &amp; time</p>
                  <p className="text-sm font-medium">
                    {nextAppointment.date}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {nextAppointment.time}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-lg bg-muted/60 p-3">
                <Video className="mt-0.5 size-4 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <p className="text-sm font-medium">{nextAppointment.type}</p>
                  <p className="text-xs text-muted-foreground">
                    Fee {nextAppointment.fee} · covered by insurance
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-sm">
              <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              <div>
                <p>{nextAppointment.location}</p>
                <p className="text-xs text-muted-foreground">
                  {nextAppointment.reason}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button>
                <Video className="size-4" />
                Join video call
              </Button>
              <Button variant="outline">Reschedule</Button>
              <Button variant="ghost" className="text-muted-foreground">
                Cancel visit
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card id="vitals" className="scroll-mt-24">
          <CardHeader>
            <CardTitle>Health vitals</CardTitle>
            <CardDescription>Last updated Dec 18, 2026</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            {healthVitals.map((vital, index) => {
              const Icon = vitalIcons[index];
              return (
                <div
                  key={vital.label}
                  className="rounded-xl border border-border bg-background p-3"
                >
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Icon className="size-3.5" />
                    <span className="text-[11px] font-medium">
                      {vital.label}
                    </span>
                  </div>
                  <p className="mt-2 text-lg font-semibold tracking-tight">
                    {vital.value}
                    <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                      {vital.unit}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                    {vital.note}
                  </p>
                </div>
              );
            })}
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            <Activity className="mr-1.5 size-3.5" />
            All readings within the normal range.
          </CardFooter>
        </Card>
      </div>

      {/* History + recommended */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card id="history" className="scroll-mt-24 lg:col-span-2">
          <CardHeader>
            <CardTitle>Appointment history</CardTitle>
            <CardDescription>Your past consultations.</CardDescription>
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
                  <TableHead className="pl-4">Doctor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {patientHistory.map((appointment, index) => (
                  <TableRow key={appointment.id}>
                    <TableCell className="pl-4">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                            avatarColors[index % avatarColors.length]
                          )}
                        >
                          {initials(appointment.doctor)}
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {appointment.doctor}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {appointment.specialty}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-sm">{appointment.date}</p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.time}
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

        <Card id="find-doctor" className="scroll-mt-24">
          <CardHeader>
            <CardTitle>Recommended doctors</CardTitle>
            <CardDescription>Based on your visit history.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recommendedDoctors.map((doctor, index) => (
              <div
                key={doctor.name}
                className="rounded-xl border border-border p-3 transition-colors hover:border-emerald-500/40 hover:bg-emerald-500/5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                      avatarColors[index % avatarColors.length]
                    )}
                  >
                    {initials(doctor.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {doctor.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {doctor.specialty}
                    </p>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-medium">
                    <Star className="size-3 fill-amber-400 text-amber-400" />
                    {doctor.rating}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground">
                    <p>{doctor.available}</p>
                    <p className="font-medium text-foreground">
                      {doctor.fee} / visit
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Book
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Prescriptions + billing */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Active prescriptions</CardTitle>
            <CardDescription>Medicines you are currently taking.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {prescriptions.map((prescription) => (
              <div
                key={prescription.name}
                className="flex items-center gap-3 rounded-xl border border-border p-3"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <Pill className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{prescription.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {prescription.dosage}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className="hidden sm:inline-flex"
                >
                  {prescription.refill}
                </Badge>
                <Button variant="outline" size="sm">
                  Refill
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Billing summary</CardTitle>
            <CardDescription>Your recent payments.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Total spent</span>
              <span className="font-medium">$860.00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Insurance covered</span>
              <span className="font-medium">$540.00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Pending</span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                $60.00
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="size-4 shrink-0" />
              Insurance active until Aug 2027
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full">
              <CreditCard className="size-4" />
              View invoices
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
