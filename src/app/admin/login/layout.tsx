import type { Metadata } from "next";
import { poppins } from "@/lib/fonts";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Admin Login — MoneyNaama",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="bg-[#F8F9FA] font-sans text-ink">{children}</body>
    </html>
  );
}
