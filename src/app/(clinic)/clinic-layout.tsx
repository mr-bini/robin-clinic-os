"use client";

import * as React from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";

interface ClinicLayoutProps {
  children: React.ReactNode;
  clinicName: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export function ClinicLayout({ children, clinicName, user }: ClinicLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  return (
    <div className="min-h-screen bg-surface-soft">
      <TopNav user={user} clinicName={clinicName} />
      <Sidebar
        clinicName={clinicName}
        user={user}
        onCollapse={setSidebarCollapsed}
      />
      <main
        className="pt-16 min-h-screen transition-all duration-300 ease-in-out"
        style={{ marginLeft: sidebarCollapsed ? 68 : 260 }}
      >
        <div className="p-6 max-w-[1400px]">{children}</div>
      </main>
    </div>
  );
}
