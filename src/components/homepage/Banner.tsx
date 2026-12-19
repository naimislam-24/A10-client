"use client";

import { useState } from "react";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
  Video,
} from "lucide-react";

const doctors = [
  {
    id: 1,
    name: "Dr. Nusrat Jahan",
    specialty: "Pediatrics",
    city: "Chattogram",
    fee: "1,000",
    rating: "4.9",
    initials: "NJ",
  },
  {
    id: 2,
    name: "Dr. Arif Hossain",
    specialty: "Cardiology",
    city: "Dhaka",
    fee: "1,500",
    rating: "4.8",
    initials: "AH",
  },
  {
    id: 3,
    name: "Dr. Farzana Ahmed",
    specialty: "Dermatology",
    city: "Sylhet",
    fee: "1,200",
    rating: "4.9",
    initials: "FA",
  },
  {
    id: 4,
    name: "Dr. Mahmud Rahman",
    specialty: "Neurology",
    city: "Dhaka",
    fee: "1,800",
    rating: "4.8",
    initials: "MR",
  },
];

const specialties = ["Cardiology", "Neurology", "Pediatrics", "Dermatology"];

const cities = ["Dhaka", "Chattogram", "Sylhet"];

const tabs = ["Live Doctors", "Quick AI Triage", "Trust Metrics"] as const;

type Tab = (typeof tabs)[number];

export default function Banner() {
  const [activeTab, setActiveTab] = useState<Tab>("Live Doctors");
  const [doctorIndex, setDoctorIndex] = useState(0);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [searched, setSearched] = useState(false);
  const [triageStep, setTriageStep] = useState(false);

  const doctor = doctors[doctorIndex];

  const filteredDoctors = doctors.filter((item) => {
    const matchesSearch = `${item.name} ${item.specialty}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCity =
      !city.trim() ||
      item.city.toLowerCase().includes(city.trim().toLowerCase());

    return matchesSearch && matchesCity;
  });

  const changeDoctor = (direction: number) => {
    setDoctorIndex(
      (current) => (current + direction + doctors.length) % doctors.length,
    );
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearched(true);
  };

  const selectSpecialty = (value: string) => {
    setSearch(value);
    setSearched(true);
  };

  const selectCity = (value: string) => {
    setCity(value);
    setSearched(true);
  };

  return (
    <main className="min-h-screen bg-[#eaf5f4] text-[#102528]">
      {/* Hero section */}
      <section className="relative overflow-hidden px-4 py-10 sm:px-8 lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#e2f2f1] via-[#f2f9f8] to-[#dceceb]" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 lg:grid-cols-[1.18fr_0.82fr] lg:gap-12">
          {/* Left content */}
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#d3eae7] px-3 py-1.5 text-xs font-semibold text-[#087e80]">
              <ShieldCheck size={15} />
              Verified Specialists • Real-Time Guaranteed Slots
            </div>

            <h1 className="text-[38px] font-extrabold leading-[1.08] tracking-[-0.045em] text-[#101d20] sm:text-5xl xl:text-6xl">
              Intelligent Healthcare &amp;
              <span className="mt-1 block text-[#008f91] underline decoration-[#7ac9c4] decoration-[4px] underline-offset-8">
                Specialist Booking
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-7 text-[#506365] sm:text-lg">
              Explore verified medical specialists, inspect guaranteed In-Person
              or Online video slots, and get instant AI triage guidance with
              transparent clinical pricing.
            </p>

            {/* Search form */}
            <form
              onSubmit={handleSearch}
              className="mt-7 flex flex-col gap-3 rounded-2xl border border-white bg-white p-3 shadow-[0_8px_24px_rgba(23,72,72,0.12)] sm:flex-row sm:items-center"
            >
              <label className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2">
                <Search size={19} className="shrink-0 text-[#698184]" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearched(false);
                  }}
                  placeholder="Search specialty, condition, or doctor..."
                  aria-label="Search specialty or doctor"
                  className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#738387]"
                />
              </label>

              <div className="hidden h-8 w-px bg-slate-200 sm:block" />

              <label className="flex items-center gap-2 px-2 py-2 sm:w-[145px]">
                <MapPin size={18} className="shrink-0 text-[#698184]" />
                <input
                  value={city}
                  onChange={(event) => {
                    setCity(event.target.value);
                    setSearched(false);
                  }}
                  placeholder="City (e.g. Dhaka)"
                  aria-label="City"
                  className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#738387]"
                />
              </label>

              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#008d91] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#006f73]"
              >
                Find Specialist
                <ArrowRight size={17} />
              </button>
            </form>

            {/* Popular searches */}
            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-[#65787a]">Popular:</span>

              {specialties.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => selectSpecialty(item)}
                  className="rounded-full bg-white/70 px-3 py-1.5 font-semibold text-[#284447] transition hover:bg-[#d0eae6]"
                >
                  {item}
                </button>
              ))}

              {cities.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => selectCity(item)}
                  className="inline-flex items-center gap-1 rounded-full px-2 py-1.5 text-[#52696b] hover:bg-white"
                >
                  <MapPin size={13} />
                  {item}
                </button>
              ))}
            </div>

            {/* AI shortcut */}
            <button
              type="button"
              onClick={() => {
                setActiveTab("Quick AI Triage");
                setTriageStep(false);
              }}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#008b89] hover:underline"
            >
              <Bot size={18} />
              Unsure which specialist? Try AI Health Assistant
              <ArrowRight size={15} />
            </button>
          </div>

          {/* Right live ecosystem card */}
          <div className="rounded-[26px] border border-white bg-white/90 p-5 shadow-[0_12px_35px_rgba(32,76,76,0.13)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2 text-[11px] font-bold tracking-wider text-[#008d89]">
                  <span className="h-2 w-2 rounded-full bg-[#2bbd9b]" />
                  LIVE TELEHEALTH ECOSYSTEM
                </div>

                <h2 className="text-xl font-bold tracking-tight text-[#102528] sm:text-2xl">
                  Instant Care Coordination
                </h2>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e0f2ef] text-[#008d91]">
                <HeartPulse size={25} />
              </div>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Care coordination"
              className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-[#f0f5f4] p-1"
            >
              {tabs.map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`rounded-lg px-1 py-2.5 text-[11px] font-semibold transition sm:text-xs ${
                    activeTab === tab
                      ? "bg-white text-[#008d91] shadow-sm"
                      : "text-[#667779] hover:text-[#008d91]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-4" role="tabpanel">
              {/* Live doctors */}
              {activeTab === "Live Doctors" && (
                <div className="rounded-2xl border border-[#dce7e5] bg-[#f8fbfa] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#cdebe6] text-lg font-bold text-[#007d80]">
                      {doctor.initials}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-[#102528]">
                        {doctor.name}
                      </h3>

                      <p className="mt-0.5 text-sm text-[#627779]">
                        {doctor.specialty} • {doctor.city}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#008d91]">
                        ৳{doctor.fee} / visit
                      </p>
                    </div>

                    <div className="flex items-center gap-1 text-sm font-semibold text-amber-600">
                      <Star size={15} fill="currentColor" />
                      {doctor.rating}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#dce7e5] pt-3">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-label="Previous doctor"
                        onClick={() => changeDoctor(-1)}
                        className="rounded-lg border border-[#d4e3e0] bg-white p-2 hover:bg-[#e2f2ef]"
                      >
                        <ChevronLeft size={18} />
                      </button>

                      <button
                        type="button"
                        aria-label="Next doctor"
                        onClick={() => changeDoctor(1)}
                        className="rounded-lg border border-[#d4e3e0] bg-white p-2 hover:bg-[#e2f2ef]"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSearch(doctor.name);
                        setCity("");
                        setSearched(true);
                      }}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#008d91] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#006f73]"
                    >
                      Book Slot
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Quick AI triage */}
              {activeTab === "Quick AI Triage" && (
                <div className="rounded-2xl border border-[#dce7e5] bg-[#f8fbfa] p-4">
                  <div className="flex items-center gap-2 text-[#008d91]">
                    <Bot size={23} />
                    <h3 className="font-bold">AI Health Assistant</h3>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-[#52696b]">
                    Find the right specialist for your healthcare needs.
                  </p>

                  {triageStep ? (
                    <p className="mt-3 rounded-lg bg-[#e0f2ef] p-3 text-sm text-[#087e80]">
                      Choose a specialty from the search section to explore
                      available doctors.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setTriageStep(true)}
                      className="mt-3 rounded-lg bg-[#008d91] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Get Started
                    </button>
                  )}
                </div>
              )}

              {/* Trust metrics */}
              {activeTab === "Trust Metrics" && (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "10,000+",
                      label: "Consultations Completed",
                      icon: Users,
                    },
                    {
                      value: "98.4%",
                      label: "Patient Satisfaction",
                      icon: Star,
                    },
                    {
                      value: "0%",
                      label: "Double-Booked Slots",
                      icon: CalendarCheck,
                    },
                    {
                      value: "24/7",
                      label: "AI Symptom Triage",
                      icon: Bot,
                    },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-xl border border-[#dce7e5] bg-[#f8fbfa] p-3"
                    >
                      <metric.icon size={18} className="mb-1 text-[#008d91]" />

                      <p className="text-xl font-bold text-[#008d91]">
                        {metric.value}
                      </p>

                      <p className="mt-1 text-xs text-[#627779]">
                        {metric.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Specialist registration */}
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#e1f1ef] p-4">
              <div>
                <h3 className="text-sm font-bold">
                  Are you a licensed specialist?
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#52696b]">
                  Manage daily slots, patient queues &amp; digital
                  prescriptions.
                </p>
              </div>

              <a
                href="/register"
                className="shrink-0 rounded-lg bg-[#008d91] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#006f73]"
              >
                Join Now
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Search results */}
      {searched && (
        <section className="mx-auto max-w-[1440px] px-4 py-8 sm:px-8 lg:px-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Available Specialists</h2>

            <button
              onClick={() => {
                setSearched(false);
                setSearch("");
                setCity("");
              }}
              className="text-sm font-semibold text-[#008d91]"
            >
              Clear search
            </button>
          </div>

          {filteredDoctors.length === 0 ? (
            <p className="rounded-xl bg-white p-5 text-[#52696b]">
              No specialists found. Try another specialty or city.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDoctors.map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[#d4e3e0] bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#d3eae7] font-bold text-[#008d91]">
                    {item.initials}
                  </div>

                  <h3 className="text-lg font-bold">{item.name}</h3>

                  <p className="mt-1 text-sm text-[#52696b]">
                    {item.specialty} • {item.city}
                  </p>

                  <p className="mt-2 font-semibold text-[#008d91]">
                    ৳{item.fee} / visit
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Feature highlights */}
      <section className="mx-auto grid max-w-[1440px] gap-4 px-4 py-8 sm:grid-cols-3 sm:px-8 lg:px-10">
        {[
          {
            icon: ShieldCheck,
            title: "Verified Specialists",
            description: "Explore specialist profiles and expertise.",
          },
          {
            icon: CalendarCheck,
            title: "Easy Slot Booking",
            description: "Find convenient consultation times.",
          },
          {
            icon: Video,
            title: "Online Consultation",
            description: "Connect with doctors from anywhere.",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="flex items-start gap-3 rounded-2xl border border-white bg-white/70 p-5"
          >
            <div className="rounded-xl bg-[#d3eae7] p-3 text-[#008d91]">
              <feature.icon size={22} />
            </div>

            <div>
              <h3 className="font-bold">{feature.title}</h3>
              <p className="mt-1 text-sm text-[#52696b]">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
