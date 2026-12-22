"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { CalendarCheck, ReceiptText } from "lucide-react";
import { toast } from "sonner";

import { PatientPaymentsSkeleton } from "@/components/dashboard/patient/PatientPaymentSkeleton";
import { PaymentReceiptButton } from "@/components/dashboard/patient/PaymentReceiptButton";
import { PaymentStatusBadge } from "@/components/dashboard/patient/PaymentStatusBadge";
import { usePatientSession } from "@/components/dashboard/patient/PatientDashboardProvider";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { PageHeader } from "@/components/dashboard/shared/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/use-async-data";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  buildReceiptFilename,
  formatCurrency,
  formatPaymentDate,
  isSuccessfulPayment,
} from "@/lib/patient-format";
import { cn } from "@/lib/utils";
import { patientService } from "@/services/patient.service";
import type {
  PatientTransaction,
  PatientTransactionsData,
} from "@/types/patient";

/** Receipts exist only for successful payments — checked here and by the API. */
function canDownloadReceipt(transaction: PatientTransaction): boolean {
  return (
    transaction.canDownloadReceipt &&
    isSuccessfulPayment(transaction.paymentStatus)
  );
}

export default function PatientPaymentsPage() {
  const patient = usePatientSession();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  // Synchronous guard so a rapid second click cannot start another download
  // before the button re-renders as disabled.
  const downloadingRef = useRef<string | null>(null);

  const loadPayments = useCallback(
    () =>
      patientService
        .getPayments(patient.id, patient.email)
        .then((response) => response.data),
    [patient.id, patient.email],
  );

  const { data, isLoading, error, reload } =
    useAsyncData<PatientTransactionsData>(
      loadPayments,
      "We couldn't load your payment history right now.",
    );

  const transactions = data?.transactions ?? [];

  const handleDownloadReceipt = async (transaction: PatientTransaction) => {
    if (!canDownloadReceipt(transaction) || downloadingRef.current) return;

    downloadingRef.current = transaction.id;
    setDownloadingId(transaction.id);

    try {
      const blob = await patientService.downloadReceipt(
        transaction.id,
        patient.email,
      );
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = objectUrl;
      anchor.download = buildReceiptFilename(transaction.transactionId);
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      toast.success("Receipt downloaded", {
        description: `Your receipt for ${transaction.transactionId} has been saved as a PDF.`,
      });
    } catch (downloadError) {
      toast.error("Couldn't download receipt", {
        description: getApiErrorMessage(
          downloadError,
          "Something went wrong while preparing your receipt. Please try again.",
        ),
      });
    } finally {
      downloadingRef.current = null;
      setDownloadingId(null);
    }
  };

  const renderReceiptButton = (
    transaction: PatientTransaction,
    className?: string,
  ) => (
    <PaymentReceiptButton
      canDownload={canDownloadReceipt(transaction)}
      isDownloading={downloadingId === transaction.id}
      disabled={downloadingId !== null && downloadingId !== transaction.id}
      onDownload={() => handleDownloadReceipt(transaction)}
      className={className}
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Patient Dashboard"
        title="Payment History"
        description="Review your consultation payments and download PDF receipts for successful transactions."
        actions={
          <Link
            href="/dashboard/patient/appointments"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <CalendarCheck className="size-4" />
            My Appointments
          </Link>
        }
      />

      {isLoading ? (
        <PatientPaymentsSkeleton />
      ) : error ? (
        <ErrorState
          title="Couldn't load your payment history"
          description={error}
          onRetry={reload}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title="No payments yet"
          description="Once you pay for a consultation, your transactions and downloadable receipts will appear here."
          action={
            <Link
              href="/dashboard/patient/appointments"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              <CalendarCheck className="size-4" />
              View my appointments
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop / tablet table */}
          <Card className="hidden overflow-hidden md:block">
            <CardContent className="px-0">
              <Table className="min-w-[920px]">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4">Transaction ID</TableHead>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="pr-4 text-right">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="pl-4">
                        <span className="font-mono text-xs font-medium text-foreground">
                          {transaction.transactionId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <p
                          className="max-w-[220px] truncate font-medium text-foreground"
                          title={transaction.doctorName}
                        >
                          {transaction.doctorName}
                        </p>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatPaymentDate(transaction.paymentDate)}
                      </TableCell>
                      <TableCell className="text-right font-semibold tabular-nums text-foreground">
                        {formatCurrency(
                          transaction.amount,
                          transaction.currency,
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {transaction.paymentMethod}
                      </TableCell>
                      <TableCell>
                        <PaymentStatusBadge
                          status={transaction.paymentStatus}
                        />
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        {renderReceiptButton(transaction)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {transactions.map((transaction) => (
              <Card key={transaction.id}>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        Doctor
                      </p>
                      <p className="truncate text-base font-semibold text-foreground">
                        {transaction.doctorName}
                      </p>
                    </div>
                    <PaymentStatusBadge
                      status={transaction.paymentStatus}
                      className="shrink-0"
                    />
                  </div>

                  <div className="rounded-xl bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">Amount</p>
                    <p className="mt-0.5 font-heading text-2xl font-semibold tracking-tight text-foreground">
                      {formatCurrency(transaction.amount, transaction.currency)}
                    </p>
                  </div>

                  <dl className="grid gap-2.5 text-sm">
                    <div className="flex items-start justify-between gap-3">
                      <dt className="shrink-0 text-muted-foreground">
                        Transaction ID
                      </dt>
                      <dd className="min-w-0 text-right font-mono text-xs font-medium break-all text-foreground">
                        {transaction.transactionId}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="shrink-0 text-muted-foreground">
                        Payment date
                      </dt>
                      <dd className="text-right font-medium text-foreground">
                        {formatPaymentDate(transaction.paymentDate)}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <dt className="shrink-0 text-muted-foreground">
                        Payment method
                      </dt>
                      <dd className="text-right font-medium text-foreground">
                        {transaction.paymentMethod}
                      </dd>
                    </div>
                  </dl>

                  {renderReceiptButton(transaction, "w-full")}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
