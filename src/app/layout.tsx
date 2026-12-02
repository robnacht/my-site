import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { profile } from "@/profile";
import { resolvedTheme } from "@/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: `${profile.displayName} — Decision Services`,
  description: profile.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const theme = resolvedTheme();
  // Your palette and fonts become CSS variables here; globals.css maps them
  // into Tailwind utilities. One theme file, zero CSS edits.
  const themeVars = {
    "--paper": theme.paper,
    "--surface": theme.surface,
    "--ink": theme.ink,
    "--muted": theme.muted,
    "--line": theme.line,
    "--accent": theme.accent,
    "--accent-ink": theme.accentInk,
    "--heading-font": theme.headingFont,
    "--body-font": theme.bodyFont,
  } as CSSProperties;

  return (
    <html lang="en" className={fontVariables} style={themeVars}>
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-line bg-ink text-surface">
          <div className="mx-auto flex max-w-3xl items-baseline justify-end px-6 py-5">
            <nav className="flex gap-5 text-sm font-medium text-surface">
              <Link href="/" className="transition hover:underline">
                Home
              </Link>
              <Link href="/about" className="transition hover:underline">
                About
              </Link>
            </nav>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line bg-ink text-surface">
          <div className="mx-auto max-w-3xl px-6 py-6 text-center text-sm">
            <p className="font-semibold">
            ·    {profile.displayName} · A Portfolio of Decision Services   · Good Decisions at Any Scale ·
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
