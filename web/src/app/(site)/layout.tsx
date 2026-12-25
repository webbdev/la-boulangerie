import { Suspense } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnchorScroll } from "@/components/AnchorScroll";
import { ChatWidget } from "@/components/ChatWidget";
import { getContent } from "@/lib/content";

/** Public pages: site header, footer and the customer chat. The staff dashboard has its own layout. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings } = await getContent();
  return (
    <>
      <Header settings={settings} />
      <main>{children}</main>
      <Footer settings={settings} />
      <AnchorScroll />
      <Suspense>
        <ChatWidget name={settings.name} />
      </Suspense>
    </>
  );
}
