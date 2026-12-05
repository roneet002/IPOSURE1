"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/admin-client";

interface Stats {
  openIpos: number;
  upcomingIpos: number;
  listedIpos: number;
  news: number;
  subscribers: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Stats>("/api/admin/stats")
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  const cards = [
    { label: "Open IPOs", value: stats?.openIpos, href: "/admin/ipos" },
    { label: "Upcoming IPOs", value: stats?.upcomingIpos, href: "/admin/ipos" },
    { label: "Listed IPOs", value: stats?.listedIpos, href: "/admin/performance" },
    { label: "News", value: stats?.news, href: "/admin/news" },
    { label: "Subscribers", value: stats?.subscribers, href: "/admin/subscribers" },
  ];

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Dashboard</h1>
      <p className="text-sm text-muted mt-1">IPO SURE admin — sab sections yahan se manage hote hain.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-6">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="bg-white border border-line rounded-xl p-4 hover:border-brand/40 transition-colors">
            <p className="font-black text-2xl text-ink">{stats ? c.value : "—"}</p>
            <p className="text-[11px] font-extrabold text-muted uppercase tracking-wide mt-1">{c.label}</p>
          </Link>
        ))}
      </div>
      <div className="bg-white border border-line rounded-xl p-5 mt-6">
        <p className="font-black text-sm text-ink">Quick links</p>
        <div className="flex flex-wrap gap-2 mt-3">
          <Link href="/admin/ipos" className="admin-btn">+ Add IPO</Link>
          <Link href="/admin/gmp" className="admin-btn-ghost">Update GMP</Link>
          <Link href="/admin/news" className="admin-btn-ghost">Add News</Link>
          <Link href="/admin/faqs" className="admin-btn-ghost">Add FAQ</Link>
          <Link href="/admin/glossary" className="admin-btn-ghost">Add Glossary term</Link>
        </div>
      </div>
    </div>
  );
}
