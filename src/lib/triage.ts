import type { PublicDoctor } from "@/types/doctor";

/** The four quick symptoms offered by the homepage Quick AI Triage panel. */
export type TriageSymptomId =
  | "migraine"
  | "skin-rash"
  | "chest-tightness"
  | "child-fever";

export interface TriageSymptom {
  id: TriageSymptomId;
  label: string;
  /** CareSync department (specialization) that treats this symptom. */
  specialization: string;
  /**
   * Shown as soon as the symptom is entered or selected when it may signal a
   * medical emergency. The tool never delays or replaces emergency care.
   */
  emergencyWarning?: string;
}

const CHEST_EMERGENCY_WARNING =
  "Chest tightness may be a heart attack. Call your local emergency number or go to the nearest emergency department now. Do not delay care.";

/**
 * Quick symptom → specialization mapping used by Quick AI Triage. This is a
 * specialty-routing aid only; it does not diagnose any condition.
 */
export const TRIAGE_SYMPTOMS: readonly TriageSymptom[] = [
  {
    id: "migraine",
    label: "Migraine",
    specialization: "Neurology",
  },
  {
    id: "skin-rash",
    label: "Skin Rash",
    specialization: "Dermatology",
  },
  {
    id: "chest-tightness",
    label: "Chest Tightness",
    specialization: "Cardiology",
    emergencyWarning: CHEST_EMERGENCY_WARNING,
  },
  {
    id: "child-fever",
    label: "Child Fever",
    specialization: "Pediatrics",
  },
];

/** Specializations that exist in the CareSync department directory. */
const KNOWN_SPECIALIZATIONS = [
  "Cardiology",
  "Dermatology",
  "General Medicine",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Gynecology",
  "Psychiatry",
  "Ophthalmology",
  "Dentistry",
] as const;

interface SymptomRule {
  specialization: string;
  /** A normalized phrase matched on word boundaries. */
  term: string;
  /** Emergency warning to show alongside matches for this term. */
  emergency?: boolean;
}

function terms(
  specialization: string,
  list: readonly string[],
  emergencyTerms: readonly string[] = [],
): SymptomRule[] {
  return list.map((term) => ({
    specialization,
    term,
    emergency: emergencyTerms.includes(term),
  }));
}

/**
 * Safe, predefined symptom → specialization mapping. Keywords are matched as
 * whole words/phrases, and the longest matching term wins. If two different
 * specializations tie, the query is treated as unmatched instead of guessing.
 */
const SYMPTOM_RULES: readonly SymptomRule[] = [
  ...terms("Neurology", [
    "migraine",
    "migraines",
    "headache",
    "headaches",
    "severe headache",
    "seizure",
    "seizures",
    "epilepsy",
    "numbness",
    "tingling",
    "tremor",
    "tremors",
    "vertigo",
    "dizziness",
    "memory loss",
    "stroke",
    "paralysis",
    "nerve pain",
  ]),
  ...terms("Dermatology", [
    "skin rash",
    "rash",
    "rashes",
    "hives",
    "eczema",
    "acne",
    "pimples",
    "psoriasis",
    "itching",
    "itchy skin",
    "skin allergy",
    "skin infection",
    "hair loss",
    "dandruff",
    "warts",
    "fungal infection",
  ]),
  ...terms(
    "Cardiology",
    [
      "chest tightness",
      "chest pain",
      "chest pressure",
      "chest discomfort",
      "heart pain",
      "heart attack",
      "palpitations",
      "irregular heartbeat",
      "high blood pressure",
      "hypertension",
      "shortness of breath",
    ],
    ["chest tightness", "chest pain", "chest pressure", "chest discomfort", "heart attack"],
  ),
  ...terms("Pediatrics", [
    "child fever",
    "baby fever",
    "infant fever",
    "kid fever",
    "toddler fever",
    "child cough",
    "baby cough",
    "child cold",
    "baby cold",
    "child diarrhea",
    "child vomiting",
    "child rash",
    "teething",
    "child vaccination",
    "baby vaccination",
    "pediatric",
    "paediatric",
  ]),
  ...terms("General Medicine", [
    "fever",
    "cough",
    "cold",
    "flu",
    "sore throat",
    "body ache",
    "fatigue",
    "weakness",
    "diabetes",
    "thyroid",
    "stomach pain",
    "abdominal pain",
    "diarrhea",
    "vomiting",
    "nausea",
    "infection",
    "general checkup",
    "checkup",
    "ear pain",
  ]),
  ...terms("Orthopedics", [
    "fracture",
    "broken bone",
    "bone fracture",
    "joint pain",
    "knee pain",
    "back pain",
    "neck pain",
    "shoulder pain",
    "arthritis",
    "sprain",
    "muscle pain",
    "sports injury",
    "spine pain",
    "hip pain",
    "ankle pain",
  ]),
  ...terms("Gynecology", [
    "pregnancy",
    "pregnant",
    "period pain",
    "menstrual pain",
    "irregular periods",
    "heavy periods",
    "pcos",
    "vaginal discharge",
    "womens health",
    "gynecology",
    "gynaecology",
  ]),
  ...terms("Psychiatry", [
    "anxiety",
    "depression",
    "panic attack",
    "stress",
    "insomnia",
    "sleep problem",
    "mental health",
    "mood swings",
    "ocd",
    "adhd",
    "addiction",
  ]),
  ...terms("Ophthalmology", [
    "eye pain",
    "eye redness",
    "red eye",
    "blurred vision",
    "vision loss",
    "eye infection",
    "cataract",
    "glaucoma",
    "conjunctivitis",
  ]),
  ...terms("Dentistry", [
    "tooth pain",
    "toothache",
    "tooth ache",
    "dental pain",
    "gum pain",
    "bleeding gums",
    "cavity",
    "tooth decay",
    "braces",
    "wisdom tooth",
  ]),
];

/** Pediatric context words paired with common childhood symptoms. */
const PEDIATRIC_CONTEXT_TERMS = [
  "child",
  "children",
  "kid",
  "kids",
  "baby",
  "babies",
  "infant",
  "infants",
  "toddler",
  "toddlers",
  "newborn",
  "pediatric",
  "paediatric",
];

const PEDIATRIC_COMMON_SYMPTOMS = [
  "fever",
  "cough",
  "cold",
  "flu",
  "diarrhea",
  "vomiting",
  "rash",
  "ear pain",
  "sore throat",
  "checkup",
  "vaccination",
  "teething",
];

export function normalizeSymptomText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(normalizedQuery: string, normalizedPhrase: string): boolean {
  if (!normalizedPhrase) return false;

  return ` ${normalizedQuery} `.includes(` ${normalizedPhrase} `);
}

const SPECIALIZATION_BY_NORMALIZED = new Map(
  KNOWN_SPECIALIZATIONS.map((name) => [normalizeSymptomText(name), name]),
);

export interface TriageMatch {
  specialization: string;
  /** The quick symptom or keyword that produced this match. */
  matchedTerm: string;
  /** Set only when the query exactly matches one of the quick symptom options. */
  quickSymptomId: TriageSymptomId | null;
  emergencyWarning: string | null;
}

interface ScoredCandidate {
  specialization: string;
  score: number;
  matchedTerm: string;
  quickSymptomId: TriageSymptomId | null;
  emergencyWarning: string | null;
}

/**
 * Resolves a typed or selected symptom to a CareSync specialization using the
 * predefined mapping above. Returns `null` for empty, unknown or ambiguous
 * input so the caller can show a helpful message instead of an unrelated
 * specialist. This is a routing aid, not a diagnosis.
 */
export function matchSymptomToSpecialization(
  input: string | null | undefined,
): TriageMatch | null {
  const normalized = normalizeSymptomText(input ?? "");

  if (!normalized) return null;

  // 1. Exact quick symptom labels (e.g. "Migraine", "Chest Tightness").
  const quickSymptom = TRIAGE_SYMPTOMS.find(
    (symptom) => normalizeSymptomText(symptom.label) === normalized,
  );

  if (quickSymptom) {
    return {
      specialization: quickSymptom.specialization,
      matchedTerm: quickSymptom.label,
      quickSymptomId: quickSymptom.id,
      emergencyWarning: quickSymptom.emergencyWarning ?? null,
    };
  }

  // 2. Exact department name (e.g. "Neurology").
  const exactSpecialization = SPECIALIZATION_BY_NORMALIZED.get(normalized);

  if (exactSpecialization) {
    return {
      specialization: exactSpecialization,
      matchedTerm: input?.trim() ?? exactSpecialization,
      quickSymptomId: null,
      emergencyWarning: null,
    };
  }

  // 3. Longest whole-word keyword / phrase match.
  const candidates = new Map<string, ScoredCandidate>();

  for (const rule of SYMPTOM_RULES) {
    const normalizedTerm = normalizeSymptomText(rule.term);

    if (!containsPhrase(normalized, normalizedTerm)) continue;

    const score = normalizedTerm.length;
    const existing = candidates.get(rule.specialization);

    if (!existing || score > existing.score) {
      candidates.set(rule.specialization, {
        specialization: rule.specialization,
        score,
        matchedTerm: rule.term,
        quickSymptomId: null,
        emergencyWarning: rule.emergency ? CHEST_EMERGENCY_WARNING : null,
      });
    } else if (rule.emergency && !existing.emergencyWarning) {
      existing.emergencyWarning = CHEST_EMERGENCY_WARNING;
    }
  }

  // 4. Pediatric context + common childhood symptom routes to Pediatrics
  //    (e.g. "fever in my child" -> Pediatrics, while "fever" -> General Medicine).
  const matchedPediatricContext = PEDIATRIC_CONTEXT_TERMS.find((term) =>
    containsPhrase(normalized, term),
  );
  const matchedPediatricSymptom = PEDIATRIC_COMMON_SYMPTOMS.find((term) =>
    containsPhrase(normalized, term),
  );

  if (matchedPediatricContext && matchedPediatricSymptom) {
    const score =
      100 + matchedPediatricContext.length + matchedPediatricSymptom.length;
    const existing = candidates.get("Pediatrics");

    if (!existing || score > existing.score) {
      candidates.set("Pediatrics", {
        specialization: "Pediatrics",
        score,
        matchedTerm: `${matchedPediatricContext} ${matchedPediatricSymptom}`,
        quickSymptomId: null,
        emergencyWarning: null,
      });
    }
  }

  if (candidates.size === 0) return null;

  const ranked = [...candidates.values()].sort((a, b) => b.score - a.score);
  const top = ranked[0];
  const tied = ranked.filter(
    (candidate) =>
      candidate.score === top.score &&
      candidate.specialization !== top.specialization,
  );

  // Do not guess between two equally valid specialties.
  if (tied.length > 0) return null;

  return {
    specialization: top.specialization,
    matchedTerm: top.matchedTerm,
    quickSymptomId: top.quickSymptomId,
    emergencyWarning: top.emergencyWarning,
  };
}

/**
 * Keeps only approved / verified doctors whose real specialization field
 * matches the requested specialization. The public doctors API already
 * enforces this on the server; this is a defensive client-side guard so no
 * unapproved or mismatched doctor can ever be recommended.
 */
export function isRecommendedDoctor(
  doctor: PublicDoctor,
  specialization: string,
): boolean {
  const isApprovedOrVerified =
    doctor.verificationStatus === "approved" ||
    doctor.verifiedSpecialist === true;

  if (!isApprovedOrVerified) return false;

  const target = specialization.trim().toLowerCase();

  if (!target) return false;

  return [doctor.department, doctor.specialty].some(
    (value) => value?.trim().toLowerCase() === target,
  );
}

/**
 * Same ordering as the banner's Live Doctors list: rated doctors first
 * (highest rating, then most reviews), then unrated doctors alphabetically.
 */
export function sortRecommendedDoctors(
  doctors: readonly PublicDoctor[],
): PublicDoctor[] {
  return [...doctors].sort((a, b) => {
    const aRating = typeof a.rating === "number" ? a.rating : null;
    const bRating = typeof b.rating === "number" ? b.rating : null;

    if (aRating !== null && bRating !== null) {
      return bRating - aRating || (b.reviewCount ?? 0) - (a.reviewCount ?? 0);
    }

    if (aRating !== null) return -1;
    if (bRating !== null) return 1;

    return a.name.localeCompare(b.name);
  });
}
