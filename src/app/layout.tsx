import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Robin Clinic OS — Modern Clinic Management for Ethiopia",
  description:
    "Replace fragmented paper workflows with one unified digital platform. Manage patients, appointments, laboratory, pharmacy, billing, and more — built for Ethiopian clinics.",
  keywords: [
    "clinic management",
    "EMR",
    "electronic medical records",
    "Ethiopia",
    "healthcare",
    "patient management",
    "billing",
    "laboratory",
    "pharmacy",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
