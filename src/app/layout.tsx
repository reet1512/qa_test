import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Agentic QA Orchestrator",
  description: "AI-native QA orchestration and deployment intelligence for game studios."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
