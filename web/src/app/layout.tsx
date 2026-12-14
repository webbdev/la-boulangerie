import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnchorScroll } from "@/components/AnchorScroll";
import { ChatWidget } from "@/components/ChatWidget";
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getContent();
  return (
    <html lang="en-GB" className={questrial.variable}>
      <body>
        <Header settings={settings} />
        <main>{children}</main>
        <Footer settings={settings} />
        <AnchorScroll />
        <Suspense>
          <ChatWidget name={settings.name} />
        </Suspense>
      </body>
    </html>
  );
}
