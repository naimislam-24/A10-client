"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BriefcaseMedical,
  Camera,
  Loader2,
  Lock,
  Phone,
  Save,
  ShieldCheck,
  Stethoscope,
  UploadCloud,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { ErrorState } from "@/components/dashboard/shared/ErrorState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAsyncData } from "@/hooks/use-async-data";
import { getApiErrorMessage } from "@/lib/api-error";
import { useSession } from "@/lib/auth-client";
import { uploadImageFile } from "@/lib/image-upload";
import { cn } from "@/lib/utils";
import { profileService } from "@/services/profile.service";
import type { ProfileRecord, UpdateProfilePayload } from "@/types/profile";
import type { UserRole } from "@/types";

const BIO_MAX_LENGTH = 500;
const PHONE_PATTERN = /^[+0-9][0-9\s\-()]{5,29}$/;

const roleIcons: Record<UserRole, LucideIcon> = {
  admin: ShieldCheck,
  doctor: Stethoscope,
  patient: UserRound,
};

const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  doctor: "Doctor",
  patient: "Patient",
};

const roleBadgeStyles: Record<UserRole, string> = {
  admin:
    "border-violet-500/25 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  doctor:
    "border-teal-500/25 bg-teal-500/10 text-teal-700 dark:text-teal-300",
  patient:
    "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
};

function normalizeRole(value: unknown): UserRole {
  const role = String(value ?? "").trim().toLowerCase();

  return role === "admin" || role === "doctor" || role === "patient"
    ? role
    : "patient";
}

function getInitials(name: string): string {
  return (
    name
      .replace(/^Dr\.?\s+/i, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CS"
  );
}

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function CenteredLoading({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-6 animate-spin text-primary" />
      <p className="text-sm">{message}</p>
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const RoleIcon = roleIcons[role];

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-8 shrink-0 gap-1.5 rounded-full px-3 text-xs font-semibold",
        roleBadgeStyles[role],
      )}
    >
      <RoleIcon className="size-3.5" />
      {roleLabels[role]}
    </Badge>
  );
}

function ProfileCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-3xl border-border/70 shadow-sm">
      <CardHeader className="border-b border-border/70">
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 p-5 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-5 rounded-2xl border border-border/70 p-5 sm:flex-row sm:items-center">
          <Skeleton className="size-24 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-56 max-w-full" />
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-9 w-44 rounded-lg" />
              <Skeleton className="h-9 w-28 rounded-lg" />
            </div>
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </div>
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-10 w-full rounded-xl" />
            </div>
          ))}
          <div className="space-y-2 sm:col-span-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-28 w-full rounded-xl" />
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border/70 pt-6">
          <Skeleton className="h-9 w-24 rounded-lg" />
          <Skeleton className="h-9 w-48 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

function ProfileForm({
  profile,
  email,
  onSaved,
}: {
  profile: ProfileRecord;
  email: string;
  onSaved: (profile: ProfileRecord) => void;
}) {
  const { refetch } = useSession();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(profile.name);
  const [image, setImage] = useState(profile.image ?? "");
  const [phone, setPhone] = useState(profile.phone);
  const [bio, setBio] = useState(profile.bio);
  const [department, setDepartment] = useState(profile.department);
  const [specialtyTitle, setSpecialtyTitle] = useState(profile.specialtyTitle);
  const [clinic, setClinic] = useState(profile.clinic);
  const [city, setCity] = useState(profile.city);
  const [consultationFee, setConsultationFee] = useState(
    profile.consultationFee,
  );
  const [licenseNumber, setLicenseNumber] = useState(profile.licenseNumber);

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isBusy = isUploading || isSaving;
  const previewImage = image.trim();
  const isDoctor = profile.role === "doctor";

  const refreshSession = async () => {
    try {
      await refetch();
    } catch {
      // The session atom also resyncs on focus/visibility; the save itself
      // succeeded, so this is not surfaced as a failure.
    }
  };

  const resetForm = () => {
    setName(profile.name);
    setImage(profile.image ?? "");
    setPhone(profile.phone);
    setBio(profile.bio);
    setDepartment(profile.department);
    setSpecialtyTitle(profile.specialtyTitle);
    setClinic(profile.clinic);
    setCity(profile.city);
    setConsultationFee(profile.consultationFee);
    setLicenseNumber(profile.licenseNumber);
  };

  // Upload to ImgBB through the server proxy, then persist the returned URL in
  // `user.image` right away so the navbar/sidebar/preview update immediately.
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file || isBusy) return;

    setIsUploading(true);

    try {
      const uploadedUrl = await uploadImageFile(file);

      setImage(uploadedUrl);

      try {
        const response = await profileService.updateProfile(
          { image: uploadedUrl },
          email,
        );
        const updated = response.data.profile;

        onSaved(updated);
        await refreshSession();

        toast.success("Profile photo updated", {
          description:
            "Your new image is live across the navbar, sidebar, and dashboards.",
        });
      } catch (saveError) {
        toast.error("Image uploaded, but it couldn't be saved", {
          description: getApiErrorMessage(
            saveError,
            'Select "Save Profile Changes" to try saving it again.',
          ),
        });
      }
    } catch (uploadError) {
      toast.error("Image upload failed", {
        description:
          uploadError instanceof Error
            ? uploadError.message
            : "Please try another image and try again.",
      });
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleRemoveImage = async () => {
    if (isBusy) return;

    setIsUploading(true);

    try {
      const response = await profileService.updateProfile(
        { image: null },
        email,
      );
      const updated = response.data.profile;

      setImage("");
      onSaved(updated);
      await refreshSession();

      toast.success("Profile photo removed");
    } catch (removeError) {
      toast.error("Couldn't remove your photo", {
        description: getApiErrorMessage(removeError, "Please try again."),
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isBusy) return;

    const trimmedName = name.trim().replace(/\s+/g, " ");

    if (trimmedName.length < 2) {
      toast.error("Full name is required", {
        description: "Enter your full name (at least 2 characters).",
      });
      return;
    }

    const trimmedPhone = phone.trim();

    if (trimmedPhone && !PHONE_PATTERN.test(trimmedPhone)) {
      toast.error("Enter a valid phone number", {
        description: "Use digits, spaces, or + ( ) - only, e.g. +8801712345678.",
      });
      return;
    }

    const trimmedImage = image.trim();

    if (trimmedImage && !isValidHttpUrl(trimmedImage)) {
      toast.error("Enter a valid avatar image URL", {
        description: "The URL must start with http:// or https://.",
      });
      return;
    }

    const payload: UpdateProfilePayload = {
      name: trimmedName,
      phone: trimmedPhone,
      bio: bio.trim(),
      image: trimmedImage || null,
    };

    if (isDoctor) {
      const trimmedFee = consultationFee.trim();

      if (
        trimmedFee &&
        (!Number.isFinite(Number(trimmedFee)) || Number(trimmedFee) < 0)
      ) {
        toast.error("Enter a valid consultation fee", {
          description: "The fee must be zero or a positive number.",
        });
        return;
      }

      payload.department = department.trim();
      payload.specialtyTitle = specialtyTitle.trim();
      payload.clinic = clinic.trim();
      payload.city = city.trim();
      payload.consultationFee = trimmedFee;
      payload.licenseNumber = licenseNumber.trim();
    }

    setIsSaving(true);

    try {
      const response = await profileService.updateProfile(payload, email);
      const updated = response.data.profile;

      setName(updated.name);
      setImage(updated.image ?? "");
      setPhone(updated.phone);
      setBio(updated.bio);

      if (isDoctor) {
        setDepartment(updated.department);
        setSpecialtyTitle(updated.specialtyTitle);
        setClinic(updated.clinic);
        setCity(updated.city);
        setConsultationFee(updated.consultationFee);
        setLicenseNumber(updated.licenseNumber);
      }

      onSaved(updated);
      await refreshSession();

      toast.success("Profile updated successfully", {
        description: "Your changes are now live across CareSync.",
      });
    } catch (saveError) {
      toast.error("Couldn't save your profile", {
        description: getApiErrorMessage(
          saveError,
          "Please try again in a moment.",
        ),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="overflow-hidden rounded-3xl border-border/70 shadow-sm">
      <CardHeader className="border-b border-border/70 bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-transparent">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
            <UserRound className="size-5" />
          </span>
          <div>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription className="mt-1">
              Update your public profile details and how patients and admins
              reach you.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-5 sm:p-6 lg:p-8">
        <form onSubmit={handleSubmit} className="space-y-8" noValidate>
          {/* Avatar preview + ImgBB upload */}
          <section className="flex flex-col gap-5 rounded-2xl border border-teal-500/15 bg-teal-500/[0.04] p-4 sm:flex-row sm:items-center sm:p-5">
            <div className="relative shrink-0 self-start sm:self-center">
              <Avatar className="size-24 ring-4 ring-background shadow-md">
                {previewImage && (
                  <AvatarImage
                    src={previewImage}
                    alt={name.trim() || profile.name || "Profile preview"}
                  />
                )}
                <AvatarFallback className="bg-gradient-to-br from-teal-500 to-emerald-600 text-2xl font-semibold text-white">
                  {getInitials(name || profile.name)}
                </AvatarFallback>
              </Avatar>
              <span className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border-2 border-background bg-teal-600 text-white shadow-sm">
                <Camera className="size-3.5" />
              </span>
            </div>

            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <p className="truncate text-base font-semibold text-foreground">
                  {name.trim() || profile.name}
                </p>
                <p className="truncate text-sm text-muted-foreground">
                  {profile.email}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isBusy}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isBusy}
                  className="gap-2 border-teal-500/30 text-teal-700 hover:bg-teal-500/10 hover:text-teal-800 dark:text-teal-300 dark:hover:text-teal-200"
                >
                  {isUploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <UploadCloud className="size-4" />
                  )}
                  {isUploading ? "Uploading..." : "Upload via ImgBB"}
                </Button>
                {previewImage && (
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => void handleRemoveImage()}
                    disabled={isBusy}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    Remove image
                  </Button>
                )}
              </div>

              <p className="text-xs leading-5 text-muted-foreground">
                JPG, PNG, WEBP, GIF or AVIF · up to 5MB. Uploads go through the
                CareSync server, so the ImgBB API key is never exposed to the
                browser.
              </p>
            </div>
          </section>

          {/* Profile fields */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-image-url">Avatar Image URL</Label>
              <Input
                id="profile-image-url"
                name="image"
                type="url"
                inputMode="url"
                placeholder="https://i.ibb.co/..."
                value={image}
                onChange={(event) => setImage(event.target.value)}
                disabled={isBusy}
                className="h-10 rounded-xl bg-background"
              />
              <p className="text-xs text-muted-foreground">
                Paste a direct image link or upload a new file above. Leave it
                empty to use your initials instead.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your full name"
                autoComplete="name"
                maxLength={80}
                required
                disabled={isBusy}
                className="h-10 rounded-xl bg-background"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-email" className="flex items-center gap-1.5">
                Email
                <Lock className="size-3 text-muted-foreground" />
              </Label>
              <Input
                id="profile-email"
                type="email"
                value={profile.email}
                readOnly
                disabled
                aria-readonly="true"
                className="h-10 cursor-not-allowed rounded-xl bg-muted/50 text-muted-foreground"
              />
              <p className="text-xs text-muted-foreground">
                Your sign-in email can&apos;t be changed here.
              </p>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="profile-phone">Phone</Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+8801712345678"
                  autoComplete="tel"
                  maxLength={30}
                  disabled={isBusy}
                  className="h-10 rounded-xl bg-background pl-9"
                />
              </div>
            </div>

            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="profile-bio">Bio</Label>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {bio.length}/{BIO_MAX_LENGTH}
                </span>
              </div>
              <Textarea
                id="profile-bio"
                name="bio"
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="A short introduction about yourself, your experience, or what patients should know."
                rows={4}
                maxLength={BIO_MAX_LENGTH}
                disabled={isBusy}
                className="min-h-28 rounded-xl bg-background"
              />
            </div>
          </div>

          {/* Doctor-only professional fields */}
          {isDoctor && (
            <section className="space-y-5 rounded-2xl border border-border/70 bg-muted/20 p-4 sm:p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                  <BriefcaseMedical className="size-4" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    Professional Information
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Shown on your public specialist profile. Verification is
                    managed by CareSync admins.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-department">Department</Label>
                  <Input
                    id="profile-department"
                    name="department"
                    value={department}
                    onChange={(event) => setDepartment(event.target.value)}
                    placeholder="e.g. Cardiology"
                    maxLength={80}
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-specialty">Specialty Title</Label>
                  <Input
                    id="profile-specialty"
                    name="specialtyTitle"
                    value={specialtyTitle}
                    onChange={(event) => setSpecialtyTitle(event.target.value)}
                    placeholder="e.g. Consultant Cardiologist"
                    maxLength={100}
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-clinic">Clinic Affiliation</Label>
                  <Input
                    id="profile-clinic"
                    name="clinic"
                    value={clinic}
                    onChange={(event) => setClinic(event.target.value)}
                    placeholder="Clinic or hospital name"
                    maxLength={120}
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-city">City</Label>
                  <Input
                    id="profile-city"
                    name="city"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="Dhaka"
                    maxLength={80}
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-fee">Consultation Fee (BDT)</Label>
                  <Input
                    id="profile-fee"
                    name="consultationFee"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    value={consultationFee}
                    onChange={(event) => setConsultationFee(event.target.value)}
                    placeholder="1000"
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-license">BMDC / License Number</Label>
                  <Input
                    id="profile-license"
                    name="licenseNumber"
                    value={licenseNumber}
                    onChange={(event) => setLicenseNumber(event.target.value)}
                    placeholder="BMDC-A-12345"
                    maxLength={60}
                    disabled={isBusy}
                    className="h-10 rounded-xl bg-background"
                  />
                </div>
              </div>
            </section>
          )}

          {/* Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-muted-foreground">
              Changes apply immediately across your navbar, sidebar, and
              dashboards.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={isBusy}
                className="h-10 justify-center rounded-xl"
              >
                Reset
              </Button>
              <Button
                type="submit"
                disabled={isBusy}
                className="h-10 min-w-48 justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-sm hover:from-teal-700 hover:to-emerald-700"
              >
                {isSaving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                {isSaving ? "Saving changes..." : "Save Profile Changes"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function ProfileContent({
  email,
  role,
}: {
  email: string;
  role: UserRole;
}) {
  const loadProfile = useCallback(
    () => profileService.getProfile(email).then((response) => response.data.profile),
    [email],
  );

  const { data: profile, isLoading, error, reload, setData } =
    useAsyncData<ProfileRecord>(
      loadProfile,
      "We couldn't load your profile right now.",
    );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-br from-teal-50 via-background to-emerald-50/70 dark:from-teal-950/20 dark:via-background dark:to-emerald-950/20">
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-teal-700 uppercase dark:text-teal-400">
              <span className="h-px w-6 bg-teal-500/60" />
              Account
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Profile Settings
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              Manage your CareSync identity, contact information, and profile
              image.
            </p>
          </div>
          <RoleBadge role={profile?.role ?? role} />
        </header>

        {isLoading && !profile ? (
          <ProfileCardSkeleton />
        ) : error && !profile ? (
          <ErrorState
            title="Couldn't load your profile"
            description={error}
            onRetry={reload}
          />
        ) : profile ? (
          <ProfileForm
            key={profile.id}
            profile={profile}
            email={email}
            onSaved={(updated) => setData(updated)}
          />
        ) : null}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      const intended = "/profile";

      router.replace(`/sign-in?redirect=${encodeURIComponent(intended)}`);
    }
  }, [isPending, user, router]);

  if (isPending) {
    return <CenteredLoading message="Checking your session…" />;
  }

  if (!user) {
    return <CenteredLoading message="Redirecting to sign in…" />;
  }

  return <ProfileContent email={user.email} role={normalizeRole(user.role)} />;
}
