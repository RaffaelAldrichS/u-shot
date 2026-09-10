import { ThemeProvider } from "@/components/theme-provider";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "u-shot — Fast & Analytics-Driven Link Management",
  description: "Generate concise URLs with real-time insight into traffic, geography, and device usage. Precise link shortening for modern teams with u-shot.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://u-shot.local"),
  openGraph: {
    title: "u-shot — Fast & Analytics-Driven Link Management",
    description: "Generate concise URLs with real-time insight into traffic, geography, and device usage.",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full`} suppressHydrationWarning>
      <body className="h-full bg-background text-foreground antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
