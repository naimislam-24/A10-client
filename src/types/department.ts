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
}
