import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
title: "Nerva AI — Real-Time AI Interview Assistant",
description: "AI-powered interview preparation, coding support, transcripts, and mock interviews.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
return (
<html lang="en">
  <body className="min-h-screen antialiased">{children}</body>
</html>
);
}