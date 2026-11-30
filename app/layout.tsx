import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: "KoLab — campaigns run by creator clans",
  description:
    "A prototype where brands run KOL campaigns through small creator teams, matched by the KoLab team.",
};

export const viewport: Viewport = {
  themeColor: "#26150B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Loaded in the browser, so the build needs no font download. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400;1,9..144,500&family=Poppins:wght@500;600&display=swap"
        />
        <style>{`:root{--font-sans:'DM Sans';--font-serif:'Fraunces';--font-logo:'Poppins'}`}</style>
      </head>
      <body className="min-h-dvh bg-bg text-text antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
