"use client";

import { useCallback, useState } from "react";
import { Eye, ReceiptText, Search } from "lucide-react";

import { useAdminSession } from "@/components/dashboard/admin/AdminDashboardProvider";
import AdminPagination from "@/components/dashboard/admin/AdminPagination";
import { ErrorState, PageHeader } from "@/components/dashboard/shared";
import { EmptyState } from "@/components/dashboard/shared/EmptyState";
import { TableSkeleton } from "@/components/dashboard/shared/LoadingSkeletons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAsyncData } from "@/hooks/use-async-data";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { formatCurrency, formatDateTime, formatDate } from "@/lib/admin-format";
import { adminService } from "@/services/admin.service";
import type {
  AdminTransaction,
  AdminTransactionListData,
} from "@/types/admin";

type PaymentStatusFilter = "" | "success" | "pending" | "failed" | "refunded";

const STATUS_FILTERS: { value: PaymentStatusFilter; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "success", label: "Success" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

/** Providers seen so far plus the gateways planned for integration. */
const PROVIDER_FILTERS = [
  { value: "", label: "All providers" },
  { value: "Stripe", label: "Stripe" },
  { value: "SSLCommerz", label: "SSLCommerz" },
  { value: "bKash", label: "bKash" },
  { value: "Nagad", label: "Nagad" },
  { value: "Card", label: "Card" },
  { value: "Cash", label: "Cash" },
];

const paymentStatusStyles: Record<string, string> = {
  success:
    "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-400",
  pending:
    "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-400",
  failed: "bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-400",
  refunded:
    "bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-400",
};

function PaymentStatusChip({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        paymentStatusStyles[status] ?? "bg-muted text-muted-foreground ring-border"
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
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
 * Read-only transaction audit. No payment gateway is wired in yet — this
 * page is prepared for future Stripe/SSLCommerz records and only reads
 * whatever the `transactions` collection holds.
 */
export default function AdminTransactionsPage() {
  const admin = useAdminSession();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<PaymentStatusFilter>("");
  const [providerFilter, setProviderFilter] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [details, setDetails] = useState<AdminTransaction | null>(null);

  const debouncedSearch = useDebouncedValue(search);

  const loadTransactions = useCallback(
    () =>
      adminService
        .getTransactions(
          {
            page,
            search: debouncedSearch,
            paymentStatus: statusFilter,
            provider: providerFilter,
            from,
            to,
          },
          admin.email,
        )
        .then((response) => response.data),
    [
      admin.email,
      page,
      debouncedSearch,
      statusFilter,
      providerFilter,
      from,
      to,
    ],
  );

  const { data, isLoading, error, reload } =
    useAsyncData<AdminTransactionListData>(
      loadTransactions,
      "We couldn't load the transaction audit right now.",
    );

  const transactions = data?.transactions ?? [];

  const hasFilters =
    Boolean(debouncedSearch) ||
    Boolean(statusFilter) ||
    Boolean(providerFilter) ||
    Boolean(from) ||
    Boolean(to);

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setProviderFilter("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Dashboard"
        title="Transaction audit"
        description="Read-only payment records for platform auditing. Searches match transaction IDs and payer names."
        actions={
          <span className="inline-flex items-center gap-2 rounded-lg border border-border/70 bg-card px-3 py-1.5 text-sm text-muted-foreground">
            <ReceiptText className="size-4 text-emerald-600 dark:text-emerald-400" />
            <span className="tabular-nums">
              {data ? data.pagination.total : "—"} records
            </span>
          </span>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-sm xl:flex-row xl:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by transaction ID or payer…"
            aria-label="Search transactions"
            className="h-9 pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NativeSelect
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as PaymentStatusFilter);
              setPage(1);
            }}
            aria-label="Filter by payment status"
            className="w-full sm:w-40"
          >
            {STATUS_FILTERS.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect
            value={providerFilter}
            onChange={(event) => {
              setProviderFilter(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by payment provider"
            className="w-full sm:w-44"
          >
            {PROVIDER_FILTERS.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            From
            <Input
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              aria-label="Transactions from date"
              className="h-9 w-40"
            />
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            To
            <Input
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              aria-label="Transactions to date"
              className="h-9 w-40"
            />
          </label>
          {hasFilters && (
            <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
              Clear
            </Button>
          )}
        </div>
      </div>

      {isLoading && !data && (
        <div role="status" aria-live="polite" aria-label="Loading transactions">
          <TableSkeleton rows={6} columns={6} />
        </div>
      )}

      {error && !isLoading && (
        <ErrorState
          title="Couldn't load transactions"
          description={error}
          onRetry={reload}
        />
      )}

      {!error && data && transactions.length === 0 && (
        <EmptyState
          icon={ReceiptText}
          title={
            hasFilters
              ? "No transactions match these filters"
              : "No transactions recorded yet"
          }
          description={
            hasFilters
              ? "Try a different transaction ID, payer, status, provider, or date range."
              : "Payment records will appear here once payment processing is live. Failed, pending, and successful payments are all kept for auditing."
          }
          action={
            hasFilters ? (
              <button
                type="button"
                className="text-sm font-medium text-primary hover:underline"
                onClick={clearFilters}
              >
                Clear all filters
              </button>
            ) : undefined
          }
        />
      )}

      {!error && data && transactions.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="px-3">Transaction</TableHead>
                <TableHead className="px-3">Payer</TableHead>
                <TableHead className="px-3">Doctor</TableHead>
                <TableHead className="px-3">Provider</TableHead>
                <TableHead className="px-3">Amount</TableHead>
                <TableHead className="px-3">Status</TableHead>
                <TableHead className="px-3">Date</TableHead>
                <TableHead className="px-3 text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="p-3">
                    <span className="block max-w-44 truncate font-medium">
                      {transaction.transactionId}
                    </span>
                  </TableCell>
                  <TableCell className="p-3">
                    <span className="block max-w-40 truncate">
                      {transaction.payerName}
                    </span>
                    <span className="block max-w-40 truncate text-xs text-muted-foreground">
                      {transaction.payerEmail || "—"}
                    </span>
                  </TableCell>
                  <TableCell className="p-3">
                    <span className="block max-w-40 truncate">
                      {transaction.doctorName}
                    </span>
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap text-muted-foreground">
                    {transaction.provider}
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap font-medium tabular-nums">
                    {formatCurrency(transaction.amount, transaction.currency)}
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap">
                    <PaymentStatusChip status={transaction.paymentStatus} />
                  </TableCell>
                  <TableCell className="p-3 whitespace-nowrap text-muted-foreground">
                    {formatDate(transaction.date || transaction.createdAt)}
                  </TableCell>
                  <TableCell className="p-3 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      aria-label={`View transaction ${transaction.transactionId}`}
                      title="View details"
                      onClick={() => setDetails(transaction)}
                    >
                      <Eye className="size-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              </TableBody>
            </Table>

          <AdminPagination
            pagination={data.pagination}
            onPageChange={setPage}
            itemLabel="transactions"
            disabled={isLoading}
          />
        </div>
      )}

      {/* Read-only transaction detail */}
      <Dialog
        open={details !== null}
        onOpenChange={(open) => {
          if (!open) setDetails(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Transaction details</DialogTitle>
            <DialogDescription>
              Read-only audit record. Refunds and payment operations are not
              available here.
            </DialogDescription>
          </DialogHeader>

          {details && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {details.transactionId}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Recorded {formatDateTime(details.createdAt)}
                  </p>
                </div>
                <PaymentStatusChip status={details.paymentStatus} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-border/70 bg-muted/30 p-3 sm:grid-cols-3">
                <DetailRow
                  label="Amount"
                  value={formatCurrency(details.amount, details.currency)}
                />
                <DetailRow label="Provider" value={details.provider} />
                <DetailRow
                  label="Paid on"
                  value={formatDateTime(
                    details.paymentDate || details.date,
                  )}
                />
                <DetailRow label="Payer" value={details.payerName} />
                <DetailRow label="Payer email" value={details.payerEmail} />
                <DetailRow label="Doctor" value={details.doctorName} />
                <DetailRow label="Patient" value={details.patientName} />
                <DetailRow
                  label="Appointment ID"
                  value={details.appointmentId}
                />
                <DetailRow label="Record ID" value={details.id} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
