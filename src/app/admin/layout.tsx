import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Админ", template: "%s · Админ · Sweet House" },
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-petal">{children}</div>;
}
