import { Suspense } from "react";

import {
  DoctorDetailsLoading,
  DoctorDetailsView,
} from "@/components/doctors/DoctorDetailsView";

// The shared Navbar reads `usePathname()` and the profile data is fetched in
// the browser, so this dynamic route renders per request rather than as a
// prerendered static shell.
export const instant = false;

interface DoctorDetailsPageProps {
  params: Promise<{ doctorId: string }>;
}

export default async function DoctorDetailsPage({
  params,
}: DoctorDetailsPageProps) {
  const { doctorId } = await params;

  return (
    <Suspense fallback={<DoctorDetailsLoading />}>
      <DoctorDetailsView doctorId={doctorId} />
    </Suspense>
  );
}
