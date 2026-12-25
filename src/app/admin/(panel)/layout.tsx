import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { poppins } from "@/lib/fonts";
import "../../globals.css";

export const metadata: Metadata = {
  title: { default: "Admin — MoneyNaama", template: "%s | MoneyNaama Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/admin/login");

  return (
    <html lang="en" className={poppins.variable}>
      <body className="bg-[#F8F9FA] font-sans text-ink">
        <div className="flex flex-col lg:flex-row min-h-screen">
          <AdminSidebar role={user.role} />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">{children}</main>
        </div>
      </body>
    </html>
  );
}
