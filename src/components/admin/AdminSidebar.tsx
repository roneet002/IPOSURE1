"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Role } from "@/lib/auth";

const LINKS: { href: string; label: string; minRole: Role }[] = [
  { href: "/admin", label: "Dashboard", minRole: "editor" },
  { href: "/admin/ipos", label: "IPOs", minRole: "editor" },
  { href: "/admin/subscriptions", label: "Subscription", minRole: "editor" },
  { href: "/admin/performance", label: "Performance", minRole: "editor" },
  { href: "/admin/timeline", label: "Allotment Timeline", minRole: "editor" },
  { href: "/admin/news", label: "News", minRole: "editor" },
  { href: "/admin/podcasts", label: "Podcasts", minRole: "editor" },
  { href: "/admin/faqs", label: "FAQs", minRole: "editor" },
  { href: "/admin/glossary", label: "Glossary", minRole: "editor" },
  { href: "/admin/learn", label: "Learn Articles", minRole: "editor" },
  { href: "/admin/settings", label: "Settings", minRole: "admin" },
  { href: "/admin/subscribers", label: "Subscribers", minRole: "admin" },
  { href: "/admin/users", label: "Users", minRole: "superadmin" },
];

const RANK: Record<Role, number> = { editor: 1, admin: 2, superadmin: 3 };

export default function AdminSidebar({ role }: { role: Role }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = LINKS.filter((l) => RANK[role] >= RANK[l.minRole]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }

  return (
    <>
      {/* mobile top bar */}
      <div className="lg:hidden bg-navy text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <span className="font-black text-sm">MoneyNaama Admin</span>
        <button
          className="text-xs font-bold bg-white/10 rounded px-3 py-1.5"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Close ✕" : "Menu ☰"}
        </button>
      </div>

      <aside
        className={`${
          open ? "block" : "hidden"
        } lg:block w-full lg:w-60 bg-navy text-white shrink-0 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen overflow-y-auto`}
      >
        <div className="px-5 py-4 border-b border-white/10 hidden lg:flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand inline-block" />
          <span className="font-black text-sm">MoneyNaama.</span>
          <span className="text-[10px] font-bold bg-white/10 rounded px-2 py-0.5 ml-auto uppercase">{role}</span>
        </div>
        <nav className="p-3 space-y-1">
          {links.map((l) => {
            const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`block px-3 py-2 rounded-lg text-[13px] font-bold ${
                  active ? "bg-brand text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-bold text-white/50 hover:bg-white/10 hover:text-white"
          >
            Logout →
          </button>
        </nav>
      </aside>
    </>
  );
}
