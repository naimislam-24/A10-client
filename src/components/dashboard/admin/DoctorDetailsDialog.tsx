"use client";

import { FileText, ImageOff, Mail, MapPin, BadgeCheck } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AccountStatusBadge, VerificationBadge } from "./DoctorStatusBadges";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { formatDate, formatDateTime, initials } from "@/lib/admin-format";
import type { AdminDoctor } from "@/types/admin";

interface DoctorDetailsDialogProps {
  doctor: AdminDoctor | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium break-words">{value || "—"}</p>
    </div>
  );
}

/**
 * Full application view: profile, submitted credentials, review history and
 * any documents the doctor attached. Missing documents render an explicit
 * empty state instead of a broken preview.
 */
export function DoctorDetailsDialog({
  doctor,
  open,
  onOpenChange,
}: DoctorDetailsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Application details</DialogTitle>
          <DialogDescription>
            Review the submitted credentials before approving or rejecting this
            application.
          </DialogDescription>
        </DialogHeader>

        {doctor && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <Avatar className="size-12">
                <AvatarImage src={doctor.image ?? undefined} alt={doctor.name} />
                <AvatarFallback>{initials(doctor.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{doctor.name}</p>
                <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <Mail className="size-3 shrink-0" />
                  {doctor.email}
                </p>
                {doctor.clinic && (
                  <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
                    <MapPin className="size-3 shrink-0" />
                    {doctor.clinic}
                    {doctor.city ? ` · ${doctor.city}` : ""}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <VerificationBadge status={doctor.verificationStatus} />
                <AccountStatusBadge status={doctor.accountStatus} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/30 p-3 sm:grid-cols-3">
              <DetailRow label="Specialty" value={doctor.specialty} />
              <DetailRow label="Clinic" value={doctor.clinic} />
              <DetailRow label="City" value={doctor.city} />
              <DetailRow
                label="License number"
                value={doctor.licenseNumber}
              />
              <DetailRow
                label="Consultation fee"
                value={
                  doctor.consultationFee
                    ? `BDT ${doctor.consultationFee}`
                    : null
                }
              />
              <DetailRow
                label="Applied on"
                value={formatDate(doctor.applicationDate)}
              />
            </div>

            {(doctor.verificationStatus === "approved" ||
              doctor.verificationStatus === "rejected") && (
              <div className="space-y-1.5 rounded-xl border border-border/70 p-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase">
                  Review history
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <DetailRow
                    label={
                      doctor.verificationStatus === "approved"
                        ? "Approved on"
                        : "Rejected on"
                    }
                    value={formatDateTime(doctor.reviewedAt)}
                  />
                  <DetailRow
                    label="Reviewed by"
                    value={doctor.reviewedBy ? "Administrator" : null}
                  />
                </div>
                {doctor.rejectionReason && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">
                      Rejection reason
                    </p>
                    <p className="text-sm">{doctor.rejectionReason}</p>
                  </div>
                )}
              </div>
            )}

            {doctor.accountStatus === "suspended" && (
              <div className="space-y-1.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-xs font-semibold text-destructive uppercase">
                  Suspension
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <DetailRow
                    label="Suspended on"
                    value={formatDateTime(doctor.suspendedAt)}
                  />
                  <DetailRow
                    label="Reactivated on"
                    value={formatDateTime(doctor.reactivatedAt)}
                  />
                </div>
                {doctor.suspensionReason && (
                  <div className="space-y-0.5">
                    <p className="text-xs text-muted-foreground">Reason</p>
                    <p className="text-sm">{doctor.suspensionReason}</p>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase">
                <FileText className="size-3.5" />
                Submitted documents
              </p>

              {doctor.documents.length === 0 ? (
                <EmptyState
                  icon={ImageOff}
                  title="No documents submitted"
                  description="This application was submitted without document links. Ask the doctor to email their medical license and certificates if you need them for verification."
                  className="py-8"
                />
              ) : (
                <ul className="space-y-2">
                  {doctor.documents.map((document) => (
                    <li
                      key={`${document.name}-${document.url}`}
                      className="rounded-xl border border-border/70 p-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="truncate text-sm font-medium">
                          {document.name}
                        </p>
                        <a
                          href={document.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs font-medium text-primary hover:underline"
                        >
                          Open
                        </a>
                      </div>
                      {document.type === "image" ? (
                        // eslint-disable-next-line @next/next/no-img-element -- remote upload hosts are not configured for next/image
                        <img
                          src={document.url}
                          alt={document.name}
                          loading="lazy"
                          className="mt-2 h-40 w-full rounded-lg border border-border/70 object-contain bg-muted/40"
                        />
                      ) : (
                        <p className="mt-1 truncate text-xs text-muted-foreground">
                          {document.url}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {doctor.verifiedSpecialist && (
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <BadgeCheck className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                This doctor currently displays the verified specialist badge.
              </p>
            )}

            <div className="flex justify-end">
              <Badge variant="outline" className="text-muted-foreground">
                ID {doctor.id}
              </Badge>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default DoctorDetailsDialog;
