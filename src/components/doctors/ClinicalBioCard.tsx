import type { ReactNode } from "react";
import {
  Award,
  BookOpen,
  GraduationCap,
  Stethoscope,
} from "lucide-react";

import type { PublicDoctorDetail } from "@/types/doctor";

interface ClinicalBioCardProps {
  doctor: PublicDoctorDetail;
}

function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="mt-2 text-sm leading-relaxed text-slate-500">{children}</p>;
}

export function ClinicalBioCard({ doctor }: ClinicalBioCardProps) {
  const areas =
    doctor.areasOfSpecialization.length > 0
      ? doctor.areasOfSpecialization
      : [doctor.department].filter(Boolean);
  const credentials = [
    ...doctor.qualifications.map((item) => ({
      label: item,
      type: "qualification" as const,
    })),
    ...doctor.certifications.map((item) => ({
      label: item,
      type: "certification" as const,
    })),
  ];

  return (
    <section
      aria-labelledby="clinical-bio-heading"
      className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(15,23,42,0.25)] sm:p-6"
    >
      <h2
        id="clinical-bio-heading"
        className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#0F766E]/10 text-[#0F766E]">
          <BookOpen aria-hidden="true" className="size-4.5" />
        </span>
        Clinical Biography &amp; Qualifications
      </h2>

      <div className="mt-5 space-y-5">
        <div>
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Biography
          </h3>
          {doctor.biography ? (
            <p className="mt-2 text-sm leading-7 whitespace-pre-line text-slate-600">
              {doctor.biography}
            </p>
          ) : (
            <EmptyNote>
              Biography has not been added by this specialist yet.
            </EmptyNote>
          )}
        </div>

        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <Stethoscope aria-hidden="true" className="size-3.5 text-[#0F766E]" />
            Clinical Expertise
          </h3>
          {doctor.clinicalExpertise.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {doctor.clinicalExpertise.map((item) => (
                <span
                  key={item}
                  className="inline-flex max-w-full items-center rounded-full border border-[#14B8A6]/25 bg-[#14B8A6]/10 px-3 py-1 text-xs font-medium break-words text-[#0F766E]"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <EmptyNote>
              Clinical expertise has not been listed yet.
            </EmptyNote>
          )}
        </div>

        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Areas of Specialization
          </h3>
          {areas.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {areas.map((item) => (
                <span
                  key={item}
                  className="inline-flex max-w-full items-center rounded-lg border border-[#0F766E]/15 bg-[#F0FDFA] px-3 py-1 text-xs font-semibold break-words text-[#0F766E]"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <EmptyNote>Areas of specialization have not been listed yet.</EmptyNote>
          )}
        </div>

        <div className="border-t border-[#E2E8F0] pt-5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <GraduationCap
              aria-hidden="true"
              className="size-3.5 text-[#0F766E]"
            />
            Medical Qualifications &amp; Certifications
          </h3>
          {credentials.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {credentials.map((item, index) => (
                <span
                  key={`${item.type}-${item.label}-${index}`}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium break-words text-slate-700"
                >
                  {item.type === "certification" ? (
                    <Award
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-amber-500"
                    />
                  ) : (
                    <GraduationCap
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-[#0F766E]"
                    />
                  )}
                  {item.label}
                </span>
              ))}
            </div>
          ) : (
            <EmptyNote>
              No medical qualifications or certifications have been added yet.
            </EmptyNote>
          )}
        </div>
      </div>
    </section>
  );
}
