/** A medical department with its real verified-doctor headcount. */
export interface DepartmentSummary {
  name: string;
  slug: string;
  verifiedDoctors: number;
}

/** Payload of `GET /api/departments`. */
export interface DepartmentListData {
  departments: DepartmentSummary[];
  totalVerifiedDoctors: number;
  /** Distinct cities of verified doctors, for the location filter suggestions. */
  cities?: string[];
}
