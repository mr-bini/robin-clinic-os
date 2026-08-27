"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Security", href: "#security" },
];

export function MarketingNav() {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 h-[72px] transition-all duration-200",
        scrolled
          ? "bg-canvas/80 backdrop-blur-xl border-b border-hairline/50 shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="mx-auto max-w-[1280px] w-[calc(100%-48px)] h-full flex items-center justify-between">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold text-sm">
            R
          </div>
          <span className="text-[15px] font-semibold text-ink hidden sm:block">
            Robin Clinic OS
          </span>
        </Link>

        {/* Center: Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-2 text-[14px] font-medium text-body hover:text-ink rounded-lg hover:bg-surface-soft transition-colors duration-150"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Right: CTA */}
        <div className="flex items-center gap-2">
          <Link
            href="/auth/login"
            className="hidden sm:inline-flex items-center justify-center h-10 px-5 text-[14px] font-medium rounded-lg text-body hover:text-ink hover:bg-surface-soft transition-colors duration-150"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="inline-flex items-center justify-center h-10 px-5 text-[14px] font-medium rounded-lg bg-primary text-on-primary hover:bg-primary-active transition-colors duration-150"
          >
            Get Started
          </Link>

          {/* Mobile Toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-muted hover:text-ink hover:bg-surface-soft transition-colors ml-1"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden absolute top-[72px] left-0 right-0 bg-canvas border-b border-hairline shadow-elevated z-50">
          <div className="px-5 py-4 space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="block px-3 py-2.5 text-[14px] font-medium text-body hover:text-ink hover:bg-surface-soft rounded-lg transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <div className="border-t border-hairline mt-2 pt-2">
              <Link
                href="/auth/login"
                className="block px-3 py-2.5 text-[14px] font-medium text-body hover:text-ink hover:bg-surface-soft rounded-lg transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
