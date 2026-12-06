import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MAHARA | مهارة — فرصتك تبدأ بمهارتك",
  description: "منصة مهارة للخدمات المهنية وفرص العمل والتدريب، باللغة العربية والإنجليزية.",
  applicationName: "MAHARA",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
