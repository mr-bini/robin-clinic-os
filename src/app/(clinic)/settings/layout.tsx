import { ReactNode } from "react";
import Link from "next/link";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your clinic configurations and catalog.</p>
      </div>

      <nav className="flex items-center gap-4 border-b pb-2">
        <Link 
          href="/settings" 
          className="text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md hover:bg-gray-50 transition-colors"
        >
          General Profile
        </Link>
        <Link 
          href="/settings/services" 
          className="text-sm font-medium text-blue-600 px-3 py-2 rounded-md bg-blue-50 transition-colors"
        >
          Service Catalog
        </Link>
      </nav>

      <div className="pt-4">
        {children}
      </div>
    </div>
  );
}
