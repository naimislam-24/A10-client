"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Home, Search, ArrowLeft } from "lucide-react";
import Notfound from "@/app/image/not-found.jpeg";

export default function NotFound() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-[#F4FAFA] flex flex-col">
      <section className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 items-center gap-12">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <h1 className="text-[120px] sm:text-[160px] leading-none font-extrabold text-[#0B3045]">
              404
            </h1>

            <h2 className="text-3xl sm:text-5xl font-bold text-[#123B50] mt-4">
              Page Not Found
            </h2>

            <p className="text-gray-500 text-lg sm:text-xl mt-6 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Sorry! The page you are looking for might have been moved,
              deleted, or never existed.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-10 justify-center lg:justify-start">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold shadow-lg shadow-teal-100 transition-all duration-300"
              >
                <Home size={20} />
                Back to Homepage
              </Link>

              <button
                onClick={() => router.back()}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full border border-[#0D9488] text-[#0D9488] hover:bg-teal-50 font-semibold transition-all duration-300"
              >
                <ArrowLeft size={20} />
                Go Back
              </button>
            </div>

            <div className="mt-8">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2 text-[#0D766E] hover:text-[#0B3045] font-medium transition-colors"
              >
                <Search size={19} />
                Search for Doctors
              </Link>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative w-full max-w-xl mx-auto">
            <Image
              src={Notfound}
              alt="CareSync 404 Page Not Found"
              width={900}
              height={900}
              priority
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-[#E3F7F5] text-center">
        <div className="flex items-center justify-center gap-3 text-[#0D9488]">
          <span className="text-2xl">♡</span>
          <span className="font-semibold tracking-[0.2em] text-sm">
            BETTER HEALTH. A HEALTHIER TOMORROW.
          </span>
        </div>

        <p className="text-gray-500 text-sm mt-3">
          © 2026 CareSync. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
