"use client";

import * as React from "react";
import { Sidebar, SidebarSection } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";
import { LayoutDashboard, Users, FileText, Network } from "lucide-react";

interface AdminLayoutClientProps {
  children: React.ReactNode;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
}

export function AdminLayoutClient({ children, user }: AdminLayoutClientProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  const adminSections: SidebarSection[] = [
    {
      label: "Platform Admin",
      items: [
        { label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
        { label: "Architecture", href: "/admin/architecture", icon: <Network className="h-[18px] w-[18px]" /> },
        { label: "Global Users", href: "/admin/users", icon: <Users className="h-[18px] w-[18px]" /> },
        { label: "Audit Logs", href: "/admin/audit", icon: <FileText className="h-[18px] w-[18px]" /> },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-surface-soft">
      <TopNav user={user} clinicName="Platform Administration" />
      <Sidebar
        clinicName="Platform Admin"
        user={user}
        customSections={adminSections}
        onCollapse={setSidebarCollapsed}
      />
      <main
        className="pt-16 min-h-screen transition-all duration-300 ease-in-out"
        style={{ marginLeft: sidebarCollapsed ? 68 : 260 }}
      >
        <div className="p-6 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
