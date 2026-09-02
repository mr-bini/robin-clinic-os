"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  Users,
  Calendar,
  ListOrdered,
  Stethoscope,
  FlaskConical,
  Pill,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
  Contact,
} from "lucide-react";

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

export interface SidebarSection {
  label: string;
  items: SidebarItem[];
}

interface SidebarProps {
  clinicName: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
  };
  customSections?: SidebarSection[];
  onCollapse?: (collapsed: boolean) => void;
}

const defaultSections: SidebarSection[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: <LayoutDashboard className="h-[18px] w-[18px]" /> },
    ],
  },
  {
    label: "Clinical",
    items: [
      { label: "Patients", href: "/patients", icon: <Users className="h-[18px] w-[18px]" /> },
      { label: "Appointments", href: "/appointments", icon: <Calendar className="h-[18px] w-[18px]" /> },
      { label: "Queue", href: "/queue", icon: <ListOrdered className="h-[18px] w-[18px]" /> },
      { label: "Doctor", href: "/doctor", icon: <Stethoscope className="h-[18px] w-[18px]" /> },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Lab", href: "/lab", icon: <FlaskConical className="h-[18px] w-[18px]" /> },
      { label: "Pharmacy", href: "/pharmacy", icon: <Pill className="h-[18px] w-[18px]" /> },
      { label: "Billing", href: "/billing", icon: <Receipt className="h-[18px] w-[18px]" /> },
      { label: "Staff", href: "/staff", icon: <Contact className="h-[18px] w-[18px]" /> },
    ],
  },
  {
    label: "Analytics",
    items: [
      { label: "Reports", href: "/reports", icon: <BarChart3 className="h-[18px] w-[18px]" /> },
      { label: "Settings", href: "/settings", icon: <Settings className="h-[18px] w-[18px]" /> },
    ],
  },
];

export function Sidebar({ user, customSections, onCollapse, clinicName }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  const sectionsToRender = customSections || defaultSections;

  React.useEffect(() => {
    onCollapse?.(collapsed);
  }, [collapsed, onCollapse]);

  function handleCollapse() {
    setCollapsed(!collapsed);
  }

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 bottom-0 z-40 flex flex-col bg-canvas border-r border-hairline transition-all duration-300 ease-in-out",
        collapsed ? "w-[68px]" : "w-[260px]"
      )}
    >
      {/* Brand Header */}
      <div className={cn(
        "h-16 flex items-center border-b border-hairline shrink-0",
        collapsed ? "justify-center px-2" : "px-5"
      )}>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-sm shrink-0">
            R
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-ink tracking-tight leading-none">{clinicName || "Robin"}</span>
              <span className="text-[11px] text-muted leading-none mt-0.5">Clinic OS</span>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        {sectionsToRender.map((section, sectionIdx) => (
          <div key={section.label} className={cn(sectionIdx > 0 && "mt-6")}>
            {!collapsed && (
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-muted-soft uppercase tracking-wider">
                {section.label}
              </p>
            )}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isExact = pathname === item.href;
                const isNested = pathname.startsWith(item.href + "/");
                // Don't treat /admin or /dashboard as active for nested routes like /admin/users
                const isRootPath = item.href === "/admin" || item.href === "/dashboard";
                const isActive = isRootPath ? isExact : (isExact || isNested);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg text-[13px] font-medium transition-all duration-150",
                      collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2",
                      isActive
                        ? "bg-primary/8 text-primary"
                        : "text-body hover:text-ink hover:bg-surface-soft"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary" />
                    )}
                    <span className={cn(
                      "shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted group-hover:text-ink"
                    )}>
                      {item.icon}
                    </span>
                    {!collapsed && <span>{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Section */}
      <div className={cn(
        "border-t border-hairline shrink-0",
        collapsed ? "p-2" : "p-3"
      )}>
        {collapsed ? (
          <div className="flex justify-center">
            <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-ink truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-[11px] text-muted truncate">{user.email}</p>
            </div>
            <button
              className="p-1.5 rounded-md text-muted hover:text-semantic-down hover:bg-surface-soft transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <button
        onClick={handleCollapse}
        className="absolute -right-3 top-20 h-6 w-6 bg-canvas border border-hairline rounded-full flex items-center justify-center text-muted hover:text-ink hover:bg-surface-soft transition-all duration-150 shadow-sm z-50"
      >
        <svg
          className={cn("h-3 w-3 transition-transform duration-200", collapsed && "rotate-180")}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
    </aside>
  );
}
