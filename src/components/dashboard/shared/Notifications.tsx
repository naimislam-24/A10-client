"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bell,
  CalendarClock,
  CheckCheck,
  CreditCard,
  FileText,
  ShieldCheck,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/types";

type NotificationTone = "primary" | "success" | "warning" | "info";

interface NotificationItem {
  id: string;
  title: string;
  description: string;
  time: string;
  unread: boolean;
  icon: LucideIcon;
  tone: NotificationTone;
}

const toneStyles: Record<NotificationTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/15 text-warning-foreground dark:text-warning",
  info: "bg-info/10 text-info",
};

/** TEMPORARY MOCK DATA — replaced by the notifications API in the backend phase. */
function getRoleNotifications(role: UserRole | null): NotificationItem[] {
  if (role === "admin") {
    return [
      {
        id: "admin-1",
        title: "New doctor application",
        description:
          "Dr. Maya Chen submitted credentials for Cardiology verification.",
        time: "8 min ago",
        unread: true,
        icon: ShieldCheck,
        tone: "primary",
      },
      {
        id: "admin-2",
        title: "Transaction flagged for review",
        description:
          "Invoice CS-90412 was marked for manual audit due to a status mismatch.",
        time: "1 hr ago",
        unread: true,
        icon: TriangleAlert,
        tone: "warning",
      },
      {
        id: "admin-3",
        title: "Monthly analytics ready",
        description:
          "The November appointment and revenue summary is available.",
        time: "Yesterday",
        unread: false,
        icon: FileText,
        tone: "info",
      },
    ];
  }

  if (role === "doctor") {
    return [
      {
        id: "doctor-1",
        title: "New appointment booked",
        description:
          "Sofia Bennett booked an online cardiology consultation for 10:30 AM.",
        time: "12 min ago",
        unread: true,
        icon: CalendarClock,
        tone: "primary",
      },
      {
        id: "doctor-2",
        title: "Patient note updated",
        description:
          "James Carter added symptom details before tomorrow's follow-up.",
        time: "2 hrs ago",
        unread: true,
        icon: FileText,
        tone: "info",
      },
      {
        id: "doctor-3",
        title: "Payout statement available",
        description:
          "Your weekly earnings statement has been generated successfully.",
        time: "Yesterday",
        unread: false,
        icon: CreditCard,
        tone: "success",
      },
    ];
  }

  if (role === "patient") {
    return [
      {
        id: "patient-1",
        title: "Appointment confirmed",
        description:
          "Dr. Daniel Reyes confirmed your consultation for Dec 21 at 10:30 AM.",
        time: "5 min ago",
        unread: true,
        icon: CalendarClock,
        tone: "primary",
      },
      {
        id: "patient-2",
        title: "Payment receipt ready",
        description:
          "Receipt CS-20418 is ready to view in your payment history.",
        time: "1 hr ago",
        unread: true,
        icon: CreditCard,
        tone: "success",
      },
      {
        id: "patient-3",
        title: "Pre-visit checklist",
        description:
          "Please review your medication list before the upcoming consultation.",
        time: "Yesterday",
        unread: false,
        icon: FileText,
        tone: "info",
      },
    ];
  }

  return [
    {
      id: "guest-1",
      title: "Welcome to CareSync",
      description:
        "Explore the admin, doctor, and patient portals from the workspace overview.",
      time: "Just now",
      unread: true,
      icon: ShieldCheck,
      tone: "primary",
    },
  ];
}

export function Notifications({ role = null }: { role?: UserRole | null }) {
  const [notifications, setNotifications] = React.useState<NotificationItem[]>(
    () => getRoleNotifications(role)
  );

  const unreadCount = notifications.filter((item) => item.unread).length;

  function markAllAsRead() {
    setNotifications((items) =>
      items.map((item) => ({ ...item, unread: false }))
    );
  }

  function markAsRead(id: string) {
    setNotifications((items) =>
      items.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );
  }

  const viewAllHref =
    role === "admin"
      ? "/dashboard/admin/transactions"
      : role === "doctor"
        ? "/dashboard/doctor/patients"
        : "/dashboard/patient/appointments";

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full"
            aria-label={`Notifications${
              unreadCount > 0 ? ` (${unreadCount} unread)` : ""
            }`}
          />
        }
      >
        <Bell className="size-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-primary ring-2 ring-background" />
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[min(92vw,22rem)] p-0">
        <PopoverHeader className="flex-row items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
          <div>
            <PopoverTitle className="text-sm font-semibold">
              Notifications
            </PopoverTitle>
            <p className="text-xs text-muted-foreground">
              {unreadCount > 0
                ? `${unreadCount} unread update${unreadCount > 1 ? "s" : ""}`
                : "You are all caught up"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="gap-1 text-xs"
          >
            <CheckCheck className="size-3.5" />
            Mark all read
          </Button>
        </PopoverHeader>

        <div className="max-h-80 overflow-y-auto p-2">
          <ul className="space-y-1">
            {notifications.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-colors hover:bg-muted",
                      item.unread && "bg-primary/[0.04]"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                        toneStyles[item.tone]
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span
                          className={cn(
                            "text-sm leading-snug",
                            item.unread
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground/80"
                          )}
                        >
                          {item.title}
                        </span>
                        {item.unread && (
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </span>
                      <span className="mt-1 block text-[11px] text-muted-foreground/80">
                        {item.time}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="border-t border-border/70 p-2">
          <Link
            href={viewAllHref}
            className="block rounded-lg px-2 py-1.5 text-center text-xs font-medium text-primary transition-colors hover:bg-primary/10"
          >
            View related workspace
          </Link>
        </div>
      </PopoverContent>
    </Popover>
  );
}
