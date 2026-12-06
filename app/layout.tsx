import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAHARA | فرصتك تبدأ بمهارتك",
  description: "منصة تربط أصحاب المهارات بالعملاء وفرص العمل والتدريب المهني.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}