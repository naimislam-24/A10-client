import { ReceiptText } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function AdminTransactionsPage() {
  return (
    <ModulePlaceholder
      eyebrow="Admin Dashboard"
      title="Transaction Audit"
      description="Search and filter payment records, review payment status badges, and inspect transaction details for platform auditing."
      icon={ReceiptText}
      emptyTitle="No transactions loaded yet"
      emptyDescription="The audit table and transaction detail view will be connected in the role-based dashboard phase. No payment gateway is included."
    />
  );
}
