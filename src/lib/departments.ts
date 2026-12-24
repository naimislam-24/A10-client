import {
  Baby,
  Bone,
  Brain,
  Building2,
  Eye,
  HeartHandshake,
  HeartPulse,
  Smile,
  SmilePlus,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

export interface DepartmentMeta {
  name: string;
  slug: string;
  description: string;
  icon: LucideIcon;
}

/** The six departments highlighted in the homepage Browse by Department section. */
export const FEATURED_DEPARTMENTS: DepartmentMeta[] = [
  {
    name: "Cardiology",
    slug: "cardiology",
    icon: HeartPulse,
    description:
      "Comprehensive cardiovascular care covering hypertension, arrhythmia, ECG evaluation, and heart health.",
  },
  {
    name: "Dermatology",
    slug: "dermatology",
    icon: Sparkles,
    description:
      "Clinical dermatology for skin allergies, eczema, acne management, and hair & scalp disorders.",
  },
  {
    name: "General Medicine",
    slug: "general-medicine",
    icon: Stethoscope,
    description:
      "Primary adult healthcare, acute illness triage, chronic disease management, and preventive care.",
  },
  {
    name: "Neurology",
    slug: "neurology",
    icon: Brain,
    description:
      "Specialized neurological diagnostics and treatment for migraines, nerve disorders, epilepsy, and stroke.",
  },
  {
    name: "Orthopedics",
    slug: "orthopedics",
    icon: Bone,
    description:
      "Joint, spine, sports injury, and musculoskeletal rehabilitation consultations.",
  },
  {
    name: "Pediatrics",
    slug: "pediatrics",
    icon: Baby,
    description:
      "Dedicated medical care for infants, children, and adolescents including growth tracking and preventive care.",
  },
];

const ADDITIONAL_DEPARTMENT_META: DepartmentMeta[] = [
  {
    name: "Gynecology",
    slug: "gynecology",
    icon: HeartHandshake,
    description:
      "Women's health consultations covering reproductive care, pregnancy support, and preventive screenings.",
  },
  {
    name: "Psychiatry",
    slug: "psychiatry",
    icon: Smile,
    description:
      "Compassionate mental health evaluation and support for mood, anxiety, and stress-related conditions.",
  },
  {
    name: "Ophthalmology",
    slug: "ophthalmology",
    icon: Eye,
    description:
      "Eye examinations and specialist care for vision changes, infections, and other ocular conditions.",
  },
  {
    name: "Dentistry",
    slug: "dentistry",
    icon: SmilePlus,
    description:
      "Preventive and restorative dental consultations for oral health, tooth pain, and hygiene concerns.",
  },
  {
    name: "Other",
    slug: "other",
    icon: Building2,
    description:
      "Additional clinical services and specialized care outside the main departments.",
  },
];

const DEPARTMENT_META_BY_KEY = new Map(
  [...FEATURED_DEPARTMENTS, ...ADDITIONAL_DEPARTMENT_META].map((department) => [
    department.name.trim().toLowerCase(),
    department,
  ]),
);

export function toDepartmentSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getDepartmentMeta(name: string): DepartmentMeta {
  const trimmedName = name.trim();
  const known = DEPARTMENT_META_BY_KEY.get(trimmedName.toLowerCase());

  if (known) return known;

  return {
    name: trimmedName,
    slug: toDepartmentSlug(trimmedName),
    icon: Stethoscope,
    description: `Consult verified specialists in ${trimmedName} for personalized care and treatment.`,
  };
}

/** Doctors listing route with the department filter pre-applied. */
export function departmentHref(name: string): string {
  return `/find-specialists?department=${encodeURIComponent(name.trim())}`;
}
