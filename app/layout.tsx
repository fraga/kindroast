import "./globals.css";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import ThemeToggle from "./components/ThemeToggle";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Kind Roast",
  description: "Upload an image for a playful, kind roast",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" }
  ]
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} min-h-dvh bg-gradient-to-b from-slate-50 to-white text-slate-900 antialiased dark:from-slate-950 dark:to-slate-900 dark:text-slate-100`}>
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/50 dark:border-slate-800 dark:bg-slate-900/70 supports-[backdrop-filter]:dark:bg-slate-900/60">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-sky-500"></div>
              <span className="text-sm font-semibold tracking-wide">Kind Roast</span>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <a className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200" href="#">MVP</a>
            </div>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
