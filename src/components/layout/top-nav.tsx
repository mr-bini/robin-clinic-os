"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { signOut } from "next-auth/react";
import {
  Menu,
  X,
  ChevronDown,
  Search,
  Bell,
  LogOut,
  User,
  Settings,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
}

interface TopNavProps {
  items?: NavItem[];
  clinicName?: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  variant?: "light" | "dark";
}

export function TopNav({ items = [], clinicName, user, variant = "light" }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [searchFocused, setSearchFocused] = React.useState(false);

  const isDark = variant === "dark";

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-16 flex items-center border-b",
        isDark
          ? "bg-surface-dark text-on-dark border-surface-dark-elevated"
          : "bg-canvas/80 backdrop-blur-xl text-ink border-hairline"
      )}
    >
      <div className="w-full px-6 flex items-center justify-between gap-4">
        {/* Left: Logo (marketing) or Search (app) */}
        {user ? (
          <div className="flex-1 max-w-md">
            <div className={cn(
              "relative flex items-center rounded-lg transition-all duration-200",
              searchFocused
                ? "bg-canvas shadow-elevated ring-1 ring-primary/20"
                : "bg-surface-soft"
            )}>
              <Search className="h-4 w-4 text-muted ml-3 shrink-0" />
              <input
                type="text"
                placeholder="Search patients, invoices, medications..."
                className="w-full h-9 px-3 bg-transparent text-sm text-ink placeholder:text-muted-soft focus:outline-none"
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
              />
              <kbd className="hidden md:inline-flex items-center gap-0.5 mr-3 px-1.5 py-0.5 text-[10px] font-mono text-muted-soft bg-surface-strong rounded border border-hairline">
                ⌘K
              </kbd>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
                R
              </div>
              {clinicName && (
                <span className="text-base font-semibold hidden sm:block">{clinicName}</span>
              )}
            </Link>
            <div className="hidden md:flex items-center gap-1">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                    isDark
                      ? "text-on-dark-soft hover:text-on-dark hover:bg-surface-dark-elevated"
                      : "text-body hover:text-ink hover:bg-surface-soft"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-1">
          {user ? (
            <>
              {/* Notifications */}
              <button
                className={cn(
                  "relative p-2 rounded-lg transition-colors",
                  isDark
                    ? "text-on-dark-soft hover:text-on-dark hover:bg-surface-dark-elevated"
                    : "text-muted hover:text-ink hover:bg-surface-soft"
                )}
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-canvas" />
              </button>

              {/* Divider */}
              <div className="w-px h-6 bg-hairline mx-1" />

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className={cn(
                    "flex items-center gap-2.5 p-1 rounded-lg transition-colors",
                    isDark
                      ? "hover:bg-surface-dark-elevated"
                      : "hover:bg-surface-soft"
                  )}
                >
                  <Avatar
                    firstName={user.firstName}
                    lastName={user.lastName}
                    size="sm"
                  />
                  <div className="hidden md:flex flex-col items-start">
                    <span className="text-[13px] font-medium text-ink leading-none">
                      {user.firstName} {user.lastName}
                    </span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-muted hidden md:block" />
                </button>

                {userMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setUserMenuOpen(false)}
                    />
                    <div className="absolute right-0 top-full mt-2 w-56 bg-canvas border border-hairline rounded-xl shadow-elevated-lg z-50 py-1.5">
                      <div className="px-3.5 py-2.5 border-b border-hairline">
                        <p className="text-[13px] font-medium text-ink">{user.firstName} {user.lastName}</p>
                        <p className="text-[11px] text-muted mt-0.5">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/settings"
                          className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-body hover:bg-surface-soft transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <User className="h-4 w-4 text-muted" />
                          Profile
                        </Link>
                        <Link
                          href="/settings"
                          className="flex items-center gap-2.5 px-3.5 py-2 text-[13px] text-body hover:bg-surface-soft transition-colors"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <Settings className="h-4 w-4 text-muted" />
                          Settings
                        </Link>
                      </div>
                      <div className="border-t border-hairline pt-1">
                        <button
                          className="flex items-center gap-2.5 w-full px-3.5 py-2 text-[13px] text-semantic-down hover:bg-surface-soft transition-colors"
                          onClick={() => {
                            setUserMenuOpen(false);
                            signOut({ callbackUrl: "/auth/login" });
                          }}
                        >
                          <LogOut className="h-4 w-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="inline-flex items-center justify-center h-8 px-3 text-[13px] font-medium rounded-lg text-body hover:text-ink hover:bg-surface-soft transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center h-8 px-3 text-[13px] font-medium rounded-lg bg-primary text-on-primary hover:bg-primary-active transition-colors"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            className={cn(
              "md:hidden p-2 rounded-lg transition-colors ml-1",
              isDark
                ? "text-on-dark-soft hover:text-on-dark hover:bg-surface-dark-elevated"
                : "text-muted hover:text-ink hover:bg-surface-soft"
            )}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className={cn(
          "absolute top-16 left-0 right-0 border-b md:hidden z-50",
          isDark
            ? "bg-surface-dark border-surface-dark-elevated"
            : "bg-canvas border-hairline"
        )}>
          <div className="px-4 py-3 space-y-1">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block px-3 py-2 text-sm font-medium rounded-lg transition-colors",
                  isDark
                    ? "text-on-dark-soft hover:text-on-dark hover:bg-surface-dark-elevated"
                    : "text-body hover:text-ink hover:bg-surface-soft"
                )}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
