import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { DashboardNav } from "@/components/dashboard/DashboardNav";

export const metadata: Metadata = {
  title: { default: "Staff dashboard", template: "%s · Staff dashboard" },
  robots: { index: false, follow: false },
};

/** Staff dashboard: its own header, no public footer or customer chat. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <header className="border-b border-[#d3a596] bg-terra px-[max(5vw,16px)] text-on">
        <div className="wrap flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:py-4">
          <Link href="/dashboard" className="flex min-h-11 items-center gap-3 font-display text-[21px] no-underline">
            <Logo size={34} />
            La Boulangerie
          </Link>
          <DashboardNav />
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
