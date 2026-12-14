"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";
import { CONTENT_MANIFEST } from "@/lib/content-manifest";

type SettingsMap = Record<string, string>;

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState<SettingsMap | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<SettingsMap>("/api/admin/settings")
      .then(setSettings)
      .catch((e) => setError(e.message));
  }, []);

  const set = (key: string, value: string) => setSettings((s) => ({ ...s!, [key]: value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMsg("");
    try {
      await apiFetch("/api/admin/settings", { method: "PUT", body: JSON.stringify(settings) });
      setMsg("Settings saved ✔");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p className="text-sm text-muted font-semibold">Loading…</p>;

  const pair = (base: string, label: string, en: string, hi: string) => (
    <div className="grid sm:grid-cols-2 gap-3 sm:col-span-2">
      <Field label={`${label} (English)`}>
        <input className="admin-input" value={settings[`${base}.en`] ?? ""} onChange={(e) => set(`${base}.en`, e.target.value)} placeholder={en} />
      </Field>
      <Field label={`${label} (हिंदी)`}>
        <input className="admin-input" value={settings[`${base}.hi`] ?? ""} onChange={(e) => set(`${base}.hi`, e.target.value)} placeholder={hi} />
      </Field>
    </div>
  );

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Site Settings</h1>
      <p className="text-sm text-muted mt-1">Home page copy, SEO, contact aur announcement — sab yahan se.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <form onSubmit={save} className="space-y-4 mt-5 max-w-3xl">
        <Group title="Site">
          <Field label="Site name"><input className="admin-input" value={settings["site_name"] ?? ""} onChange={(e) => set("site_name", e.target.value)} /></Field>
          <Field label="Tagline"><input className="admin-input" value={settings["tagline"] ?? ""} onChange={(e) => set("tagline", e.target.value)} /></Field>
        </Group>

        <Group title="Announcement bar">
          <Field label="Announcement text (leave empty to hide)"><input className="admin-input" value={settings["announcement_bar"] ?? ""} onChange={(e) => set("announcement_bar", e.target.value)} /></Field>
        </Group>

        <Group title="Hero">
          {pair("hero_eyebrow", "Eyebrow", "IPO • GMP • LISTING — SIMPLIFIED", "IPO • GMP • लिस्टिंग — आसान")}
          {pair("hero_title", "Title", "Har IPO, ek saaf-saaf page.", "हर IPO, एक साफ़-साफ़ पेज।")}
          {pair("hero_subtitle", "Subtitle", "Open IPOs, upcoming issues aur listing gains — calm layout me.", "ओपन IPO, आने वाले इश्यू और लिस्टिंग गेन — शांत लेआउट में।")}
          {pair("hero_cta_primary", "Primary CTA", "Explore Open IPOs", "ओपन IPO देखें")}
          {pair("hero_cta_secondary", "Secondary CTA", "Today's GMP", "आज का GMP")}
        </Group>

        <Group title="Footer + Newsletter">
          {pair("footer_about", "Footer about", "Har IPO ka ek saaf-saaf page.", "हर IPO का एक साफ़-साफ़ पेज।")}
          {pair("newsletter_title", "Newsletter title", "IPO updates, weekly.", "IPO अपडेट, हर हफ़्ते।")}
          {pair("newsletter_subtitle", "Newsletter subtitle", "Ek email, har week.", "एक ईमेल, हर हफ़्ते।")}
        </Group>

        <Group title="GMP + Disclaimer">
          {pair("gmp_updated_label", "GMP updated label", "Updated: Today morning", "अपडेट: आज सुबह")}
          {pair("disclaimer", "Disclaimer", "This is not investment advice.", "यह निवेश सलाह नहीं है।")}
        </Group>

        <Group title="Contact">
          <Field label="Contact email"><input className="admin-input" type="email" value={settings["contact_email"] ?? ""} onChange={(e) => set("contact_email", e.target.value)} /></Field>
          <Field label="Contact phone"><input className="admin-input" value={settings["contact_phone"] ?? ""} onChange={(e) => set("contact_phone", e.target.value)} /></Field>
          <Field label="Address"><input className="admin-input" value={settings["contact_address"] ?? ""} onChange={(e) => set("contact_address", e.target.value)} /></Field>
          <Field label={'Socials (JSON — example: {"twitter":"https://x.com/...","youtube":"https://youtube.com/..."})'} full>
            <textarea className="admin-input font-mono text-xs" rows={3} value={settings["socials"] ?? "{}"} onChange={(e) => set("socials", e.target.value)} />
          </Field>
        </Group>

        <Group title="SEO">
          {pair("seo_title", "SEO title", "IPO SURE — Mainboard IPO List, GMP, Allotment & Listing Performance", "IPO SURE — मेनबोर्ड IPO लिस्ट, GMP, अलॉटमेंट और लिस्टिंग")}
          {pair("seo_description", "SEO description", "Every Mainboard IPO on one clean page — open issues, GMP, allotment status, calendar and listing performance.", "हर मेनबोर्ड IPO एक साफ़ पेज पर — ओपन इश्यू, GMP, अलॉटमेंट, कैलेंडर और लिस्टिंग।")}
        </Group>

        <h2 className="font-black text-lg text-ink pt-3">Page Sections — section wise content</h2>
        <p className="text-sm text-muted">
          Har page ke har section ka title / subtitle / eyebrow / extra content / CTA button yahan se badlein. Khaali chhodne par default text dikhta he; CTA label + link dono khaali ho to button nahi dikhta.
        </p>
        {CONTENT_MANIFEST.map((g) => (
          <Group key={`${g.page}-${g.section}`} title={`${g.page} — ${g.section}`}>
            {g.fields.map((f) =>
              f.single ? (
                <Field key={f.key} label={f.label} full>
                  <input className="admin-input" value={settings[f.key] ?? ""} onChange={(e) => set(f.key, e.target.value)} placeholder="https://… (empty = no CTA)" />
                </Field>
              ) : (
                pair(f.key, f.label, "Default text (empty = default)", "Default text (empty = default)")
              )
            )}
          </Group>
        ))}

        <div className="flex gap-2 items-center">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Saving..." : "Save settings"}</button>
          {msg && <p className="text-sm font-bold text-gain">{msg}</p>}
        </div>
      </form>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-line rounded-xl p-5">
      <p className="font-black text-sm text-ink mb-3">{title}</p>
      <div className="grid sm:grid-cols-2 gap-3">{children}</div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}
