import type { Metadata, Viewport } from "next";
import { Kanit } from "next/font/google";
import { ToastProvider } from "@/components/ui";
import { content } from "@/lib/content";
import "./globals.css";

// Kanit ไม่ใช่ variable font จึงต้องระบุ weight ที่ใช้ (ตาม tokens: 400/500/600)
const kanit = Kanit({
  variable: "--font-kanit",
  weight: ["400", "500", "600"],
  subsets: ["thai", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `ระบบรับสมัครนักเรียน ${content.school.nameTh}`,
  description: `รับสมัครนักเรียน ปีการศึกษา ${content.admission.academicYearBE}`,
};

// viewport-fit=cover: ให้ env(safe-area-inset-*) มีค่าบน iPhone (FooterActionBar เว้นที่เหนือแถบ home)
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${kanit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
