import type { Metadata } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: "Admin Login — IPO SURE",
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F8F9FA] font-sans text-ink">{children}</body>
    </html>
  );
}
