import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getContent } from "@/lib/content";

// Questrial (SIL Open Font License), self-hosted so builds need no network access.
const questrial = localFont({
  src: "../fonts/questrial-latin-400.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-questrial",
});

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  return {
    title: { default: settings.name, template: `%s · ${settings.name}` },
    description: `${settings.name}: ${settings.tagline}. Fresh bread, pastries and coffee in London.`,
  };
}

export const viewport: Viewport = { themeColor: "#a85a43" };

/** Shared by the public site, (site)/layout.tsx, and the staff dashboard, dashboard/layout.tsx. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={questrial.variable}>
      <body>{children}</body>
    </html>
  );
}
