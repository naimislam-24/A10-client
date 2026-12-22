import { redirect } from "next/navigation";

/**
 * Legacy route: global analytics now lives on the admin overview page.
 * Kept so old links and bookmarks never 404.
 */
export default function AdminAnalyticsRedirect() {
  redirect("/dashboard/admin");
}
