import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        // Legacy patient routes kept as redirects to the current pages.
        source: "/dashboard/patient/payment-history",
        destination: "/dashboard/patient/payments",
        permanent: false,
      },
      {
        // Cancelling now happens from My Appointments (pending visits only).
        source: "/dashboard/patient/cancel-appointment",
        destination: "/dashboard/patient/appointments",
        permanent: false,
      },
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
