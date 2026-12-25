"use client";

import { type FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  LogIn,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { signIn } from "@/lib/auth-client";
import { CurrentYear } from "@/components/shared/CurrentYear";

/**
 * Only same-site relative paths are accepted so `?redirect=` can never send a
 * visitor to a different origin or bounce back into an auth screen.
 */
function getSafeRedirectTarget(): string | null {
  if (typeof window === "undefined") return null;

  const raw = new URLSearchParams(window.location.search).get("redirect");

  if (!raw) return null;

  const target = raw.trim();

  if (
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.includes("\\")
  ) {
    return null;
  }

  if (/^\/(sign-in|sign-up|login|register)(\/|\?|$)/i.test(target)) {
    return null;
  }

  return target;
}

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("error");

  // Next keeps route trees mounted while hidden (e.g. during a transition or
  // after signing out), so clear credentials and transient request state when
  // this page is deactivated. Returning to the form then starts clean, never
  // exposes a previously typed password, and never shows a stale busy state.
  useEffect(
    () => () => {
      setEmail("");
      setPassword("");
      setShowPassword(false);
      setLoading(false);
      setGoogleLoading(false);
      setMessage("");
    },
    [],
  );

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    if (loading || googleLoading) return;

    if (!email.trim() || !password) {
      setMessageType("error");
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);
    let redirecting = false;

    try {
      const { data, error } = await signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message || "Invalid email or password.");
        return;
      }

      if (!data?.user) {
        setMessageType("error");
        setMessage("We couldn't complete your login. Please try again.");
        return;
      }

      const role = data.user.role;
      const defaultDestination =
        role === "admin"
          ? "/dashboard/admin"
          : role === "doctor"
            ? "/dashboard/doctor"
            : "/dashboard/patient";
      const destination =
        getSafeRedirectTarget() ?? defaultDestination;

      setMessageType("success");
      setMessage("Login successful! Redirecting…");

      // Keep the form in its loading state until it unmounts; resetting here
      // would let the visitor submit the login again while the redirect is
      // still in flight.
      redirecting = true;

      // Replace the sign-in entry in history so pressing Back after logging in
      // never returns to this half-submitted form. Navigating to the dashboard
      // is enough to pick up the new session; a router.refresh() here can race
      // with the navigation and cancel the redirect.
      router.replace(destination);
    } catch (error) {
      console.error("Login error:", error);

      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      if (!redirecting) setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setMessage("");

    if (loading || googleLoading) return;

    setGoogleLoading(true);
    let redirecting = false;

    try {
      const { data, error } = await signIn.social({
        provider: "google",
        callbackURL: getSafeRedirectTarget() ?? "/dashboard",
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message || "Google login failed.");
        return;
      }

      if (!data?.url) {
        setMessageType("error");
        setMessage("Google login failed. Please try again.");
        return;
      }

      // On success the Better Auth redirect plugin sends the browser to
      // `data.url`, so keep the spinner until this page is replaced.
      redirecting = Boolean(data.redirect);
    } catch (error) {
      console.error("Google login error:", error);

      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Google login failed. Please try again.",
      );
    } finally {
      if (!redirecting) setGoogleLoading(false);
    }
  };

  const demoRoles = ["Patient", "Doctor", "Admin"];

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-teal-50 via-white to-cyan-50 px-4 py-10">
      <div className="w-full max-w-3xl">
        {/* Logo */}
        <div className="text-center mb-7">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700 shadow-sm">
            <Activity size={30} strokeWidth={2.5} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Sign in to CareSync
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Access your patient appointments, specialist schedule,
            <br className="hidden sm:block" />
            or admin console.
          </p>
        </div>

        {/* Login Form */}
        <div className="rounded-2xl bg-white p-5 shadow-lg shadow-teal-900/5 sm:p-7">
          <form
            onSubmit={handleSubmit}
            aria-busy={loading || googleLoading}
            className="space-y-5"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Email
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="you@caresync.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                  }}
                  disabled={loading || googleLoading}
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm text-gray-800 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
                  disabled={loading || googleLoading}
                  required
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-11 text-sm text-gray-800 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading || googleLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Message */}
            {message && (
              <div
                role="alert"
                aria-live="polite"
                className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                  messageType === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {messageType === "success" ? (
                  <CheckCircle2 size={18} className="shrink-0" />
                ) : (
                  <AlertCircle size={18} className="shrink-0" />
                )}

                <span>{message}</span>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading || googleLoading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Login
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs font-medium text-gray-400">OR</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={googleLoading || loading}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-200 bg-white py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 size={18} className="animate-spin text-teal-600" />
            ) : (
              <svg
                width="19"
                height="19"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.01 13.22l7.98 6.19C11.89 13.72 17.46 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.35 5.7c4.3-3.97 7.42-9.83 7.42-17.35z"
                />
                <path
                  fill="#FBBC05"
                  d="M9.99 28.59A14.4 14.4 0 0 1 9.22 24c0-1.59.27-3.12.77-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.58 10.78l7.41-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.94-2.14 15.92-5.82l-7.35-5.7c-2.04 1.37-4.65 2.18-8.57 2.18-6.54 0-12.11-4.22-14.01-9.91l-7.41 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}

            <span>
              {googleLoading
                ? "Connecting to Google..."
                : "Continue with Google"}
            </span>
          </button>

          {/* Quick Demo Credentials */}
          <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Quick Demo Credentials
            </h3>

            <p className="mb-3 text-xs text-gray-400">
              Select an account type to view its demo access.
            </p>

            <div className="grid grid-cols-3 gap-2">
              {demoRoles.map((role) => (
                <div
                  key={role}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-2 text-center text-xs font-semibold text-gray-600"
                >
                  {role}
                </div>
              ))}
            </div>

            <p className="mt-3 text-center text-[10px] text-gray-400">
              Demo accounts must be configured by the administrator.
            </p>
          </div>

          {/* Register Link */}
          <p className="mt-6 text-center text-xs text-gray-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-bold text-teal-700 transition hover:text-teal-800"
            >
              Register here
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-400">
          © <CurrentYear /> CareSync. All rights reserved.
        </p>
      </div>
    </main>
  );
}
