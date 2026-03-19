import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "YT Control Center — AI YouTube Automation Engine",
  description:
    "Mission control for your AI-powered YouTube empire. Zero recording. Zero editing. Zero burnout.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-void">{children}</body>
    </html>
  );
}
