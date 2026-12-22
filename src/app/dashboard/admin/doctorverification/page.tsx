import { redirect } from "next/navigation";

/**
 * Legacy route: the verification queue moved to
 * `/dashboard/admin/verification`. Kept so old links and bookmarks never
 * 404.
 */
export default function AdminDoctorVerificationRedirect() {
  redirect("/dashboard/admin/verification");
}
