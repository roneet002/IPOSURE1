"use client";

import { useEffect, useState } from "react";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // already logged in? → dashboard
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => {
        if (r.ok) window.location.href = "/admin";
      })
      .catch(() => {});
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login failed");
      } else {
        window.location.href = "/admin";
      }
    } catch {
      setError("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <p className="font-black text-2xl">
            IPO <span className="text-brand">SURE</span>.
          </p>
          <p className="text-xs font-bold text-muted mt-1">Admin Panel — Login</p>
        </div>
        <form onSubmit={submit} className="bg-white border border-line rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <label className="admin-label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@moneynaama.com"
              required
              autoComplete="username"
            />
          </div>
          <div>
            <label className="admin-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>
          {error && <p className="text-sm font-bold text-loss">{error}</p>}
          <button type="submit" disabled={loading} className="admin-btn w-full">
            {loading ? "Logging in..." : "Login →"}
          </button>
          <p className="text-[11px] text-muted text-center">
            Demo logins: superadmin@moneynaama.com / admin@moneynaama.com / editor@moneynaama.com
          </p>
        </form>
      </div>
    </main>
  );
}
