import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "URL Shortener - Fast & Analytics-Driven Link Management",
  description: "Generate concise URLs with real-time insight into traffic, geography, and device usage. Precise link shortening for modern teams.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} h-full`}>
      <body className="h-full bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
