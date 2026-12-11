import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev Pulse",
  description:
    "Your daily morning briefing: AI tools, Bitcoin, freelance market, your stack, and AI automation.",
  applicationName: "Dev Pulse",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050505",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-dvh bg-[#050505] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
