import * as React from "react";

import { Navbar } from "@/components/layout/Navbar";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/20">
      <Navbar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
