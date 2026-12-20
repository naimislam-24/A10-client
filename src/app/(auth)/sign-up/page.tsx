"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  UserRound,
  Stethoscope,
  UploadCloud,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  HeartPulse,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";
import { CurrentYear } from "@/components/shared/CurrentYear";

type UserRole = "patient" | "doctor";

interface SignupForm {
  name: string;
  email: string;
  password: string;
  phone: string;
  image: string;
  role: UserRole;
  department: string;
  specialtyTitle: string;
  licenseNumber: string;
  consultationFee: string;
  clinic: string;
  city: string;
}

const initialForm: SignupForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  image: "",
  role: "patient",
  department: "Cardiology",
  specialtyTitle: "",
  licenseNumber: "",
  consultationFee: "",
  clinic: "",
  city: "",
};

const departments = [
  "Cardiology",
  "Neurology",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
  "Gynecology",
  "Psychiatry",
  "Ophthalmology",
  "General Medicine",
  "Dentistry",
  "Other",
];

export default function SignUpPage() {
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("patient");
  const [form, setForm] = useState<SignupForm>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");

  // Handle input changes
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle role selection
  const handleRoleChange = (selectedRole: UserRole) => {
    setRole(selectedRole);

    setForm((prev) => ({
      ...prev,
      role: selectedRole,
    }));

    setMessage("");
  };

  // Upload profile image to ImgBB
  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessageType("error");
      setMessage("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessageType("error");
      setMessage("Image size must be less than 5MB.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

    if (!apiKey) {
      setMessageType("error");
      setMessage("ImgBB API key is not configured.");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const imageData = new FormData();
      imageData.append("image", file);

      const response = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        {
          method: "POST",
          body: imageData,
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Image upload failed.");
      }

      setForm((prev) => ({
        ...prev,
        image: result.data.url,
      }));

      setMessageType("success");
      setMessage("Profile image uploaded successfully.");
    } catch {
      setMessageType("error");
      setMessage("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // Registration with Better Auth
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");

    // Password validation
    if (form.password.length < 6) {
      setMessageType("error");
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(form.password) || !/[a-z]/.test(form.password)) {
      setMessageType("error");
      setMessage(
        "Password must contain at least one uppercase and one lowercase letter.",
      );
      return;
    }

    // Doctor validation
    if (role === "doctor") {
      if (
        !form.department ||
        !form.specialtyTitle.trim() ||
        !form.licenseNumber.trim() ||
        !form.consultationFee ||
        !form.clinic.trim() ||
        !form.city.trim()
      ) {
        setMessageType("error");
        setMessage("Please complete all specialist credentials.");
        return;
      }

      if (
        !Number.isFinite(Number(form.consultationFee)) ||
        Number(form.consultationFee) < 0
      ) {
        setMessageType("error");
        setMessage("Please enter a valid consultation fee.");
        return;
      }
    }

    setLoading(true);

    try {
      const { error } = await signUp.email({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        image: form.image || undefined,

        // Additional user fields
        role: role,
        phone: form.phone.trim(),
        department: role === "doctor" ? form.department : "",
        specialtyTitle: role === "doctor" ? form.specialtyTitle.trim() : "",
        licenseNumber: role === "doctor" ? form.licenseNumber.trim() : "",
        consultationFee: role === "doctor" ? form.consultationFee : "",
        clinic: role === "doctor" ? form.clinic.trim() : "",
        city: role === "doctor" ? form.city.trim() : "",
      });

      if (error) {
        setMessageType("error");
        setMessage(error.message || "Registration failed.");
        return;
      }

      setMessageType("success");
      setMessage("Account created successfully!");

      // Redirect after successful registration
      //   router.push("/dashboard");
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Registration error:", error);

      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f9f9] px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-3xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e0f4f1] text-[#079b91] shadow-sm">
            <Activity size={30} strokeWidth={2.5} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Create your CareSync Account
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Register as a Patient to book verified specialists, or as a
            Doctor/Operator to manage consultations.
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-[0_8px_40px_rgba(0,0,0,0.04)] sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Role Selection */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleRoleChange("patient")}
                className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                  role === "patient"
                    ? "border-[#079b91] bg-[#e8f7f4] ring-1 ring-[#079b91]"
                    : "border-gray-200 bg-white hover:border-[#8bcac3]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <UserRound
                    size={20}
                    className={
                      role === "patient" ? "text-[#078c83]" : "text-gray-500"
                    }
                  />

                  <span className="text-sm font-semibold text-gray-800">
                    Patient (User)
                  </span>
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Book consultations & AI triage
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleRoleChange("doctor")}
                className={`rounded-xl border p-4 text-left transition-all duration-200 ${
                  role === "doctor"
                    ? "border-[#079b91] bg-[#e8f7f4] ring-1 ring-[#079b91]"
                    : "border-gray-200 bg-white hover:border-[#8bcac3]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Stethoscope
                    size={20}
                    className={
                      role === "doctor" ? "text-[#078c83]" : "text-gray-500"
                    }
                  />

                  <span className="text-sm font-semibold text-gray-800">
                    Doctor / Specialist
                  </span>
                </div>

                <p className="mt-1 text-xs text-gray-500">
                  Publish slots & manage queue
                </p>
              </button>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Full Name <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Dr. / Patient Name"
                  required
                  autoComplete="name"
                  className="w-full rounded-lg border border-gray-200 bg-[#f9fbfb] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Email Address <span className="text-red-500">*</span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full rounded-lg border border-gray-200 bg-[#f9fbfb] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Password <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min 6 chars (A-Z & a-z)"
                    required
                    autoComplete="new-password"
                    className="w-full rounded-lg border border-gray-200 bg-[#f9fbfb] px-4 py-3 pr-12 text-sm text-gray-800 outline-none transition focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#079b91]"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+88017..."
                  autoComplete="tel"
                  className="w-full rounded-lg border border-gray-200 bg-[#f9fbfb] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                />
              </div>
            </div>

            {/* Profile Image */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Profile Image URL (or Upload via ImgBB)
              </label>

              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://i.ibb.co/..."
                  className="min-w-0 flex-1 rounded-lg border border-gray-200 bg-[#f9fbfb] px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                />

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:border-[#079b91] hover:bg-[#e8f7f4] hover:text-[#078c83]">
                  {uploading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <UploadCloud size={17} />
                  )}

                  {uploading ? "Uploading..." : "Upload"}

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>

              {form.image && (
                <p className="mt-2 flex items-center gap-2 text-xs text-[#078c83]">
                  <CheckCircle2 size={14} />
                  Profile image is ready.
                </p>
              )}
            </div>

            {/* Doctor Credentials */}
            {role === "doctor" && (
              <div className="rounded-xl border border-[#d5e9e5] bg-[#f2faf8] p-4 sm:p-5">
                <div className="mb-5 flex items-center gap-2">
                  <HeartPulse size={19} className="text-[#079b91]" />

                  <h2 className="text-sm font-bold tracking-wide text-[#078c83]">
                    SPECIALIST CREDENTIALS
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Department */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Department <span className="text-red-500">*</span>
                    </label>

                    <select
                      name="department"
                      value={form.department}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    >
                      {departments.map((department) => (
                        <option key={department} value={department}>
                          {department}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Specialty Title */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Specialty Title <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="specialtyTitle"
                      value={form.specialtyTitle}
                      onChange={handleChange}
                      placeholder="e.g. Consultant Cardiologist"
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    />
                  </div>

                  {/* BMDC */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      BMDC / License Number{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="licenseNumber"
                      value={form.licenseNumber}
                      onChange={handleChange}
                      placeholder="BMDC-A-12345"
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    />
                  </div>

                  {/* Consultation Fee */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Consultation Fee (BDT){" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="number"
                      name="consultationFee"
                      value={form.consultationFee}
                      onChange={handleChange}
                      placeholder="1000"
                      min="0"
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    />
                  </div>

                  {/* Clinic */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      Clinic Affiliation <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="clinic"
                      value={form.clinic}
                      onChange={handleChange}
                      placeholder="Clinic or Hospital Name"
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    />
                  </div>

                  {/* City */}
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                      City <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Dhaka"
                      required
                      className="w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#079b91] focus:ring-2 focus:ring-[#079b91]/10"
                    />
                  </div>
                </div>

                <p className="mt-4 text-xs leading-5 text-gray-500">
                  Your professional credentials should be accurate. Doctor
                  accounts should be verified before providing consultations.
                </p>
              </div>
            )}

            {/* Feedback */}
            {message && (
              <div
                className={`flex items-start gap-2 rounded-lg p-3 text-sm ${
                  messageType === "success"
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                {messageType === "success" ? (
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                )}

                <p>{message}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || uploading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#079b91] to-[#078c83] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#079b91]/20 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#079b91]/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <UserRound size={19} />
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Sign In */}
          <div className="mt-6 border-t border-gray-100 pt-5 text-center">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="font-bold text-[#079b91] transition hover:text-[#056f69]"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-400">
          © <CurrentYear /> CareSync. All rights reserved.
        </p>
      </div>
    </main>
  );
}
