import { Suspense } from "react";

import {
  SpecialistDirectory,
  SpecialistDirectoryFallback,
} from "@/components/shared/SpecialistDirectory";

export default function FindSpecialistsPage() {
  return (
    <Suspense fallback={<SpecialistDirectoryFallback />}>
      <SpecialistDirectory />
    </Suspense>
  );
}
