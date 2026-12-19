import { CreditCard } from "lucide-react";
import { ModulePlaceholder } from "@/components/dashboard/shared/ModulePlaceholder";

export default function PatientPaymentHistoryPage() {
  return (
    <ModulePlaceholder
      eyebrow="Patient Dashboard"
      title="Payment History"
      description="Review transaction history, payment status, appointment references, and receipt download options."
      icon={CreditCard}
      emptyTitle="No payment records yet"
      emptyDescription="The payment history table and receipt preview will be implemented in the role-based dashboard phase. Payment gateways are intentionally excluded."
    />
  );
}
