import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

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
  themeColor: "#ffffff",
};

/*
 * Runs before paint so the page never flashes the wrong theme.
 * Reads the stored choice (dev-pulse-theme: light, dark, auto) and
 * puts the .dark class on <html> when the choice is dark, or when
 * the choice is auto and the system prefers dark.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('dev-pulse-theme')||'auto';var d=t==='dark'||(t==='auto'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body
        className={`${fraunces.variable} ${inter.variable} min-h-dvh bg-paper font-sans text-ink antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {children}
      </body>
    </html>
  );
}
