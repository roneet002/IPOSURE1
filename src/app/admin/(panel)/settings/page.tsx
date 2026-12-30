"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";
import { CONTENT_MANIFEST, SITE_COPY_GROUPS } from "@/lib/content-manifest";
import { APP_LOCALES, LOCALE_LABELS, type AppLocale } from "@/lib/locales";
import RichTextEditor from "@/components/admin/RichTextEditor";

type SettingsMap = Record<string, string>;

/** Site copy fields jisme rich text editor chahiye (legal bodies + footer note). */
const RICH_KEYS = new Set(["legal.disclaimer", "legal.sources", "legal.risk", "footer.communityNote"]);

/**
 * Site copy ka settings key: numbers / URLs / slug-lists bhasha se independent hain
 * (bare key), baaki localized fields active language ke suffix ke saath.
 */
function copyKey(base: string, lang: AppLocale): string {
  return base.startsWith("calc.") || base.endsWith("Href") || base === "glossary.curated" ? base : `${base}.${lang}`;
}

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState<SettingsMap | null>(null);
  const [lang, setLang] = useState<AppLocale>("en");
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

  /* ---- active-language field helpers (localized keys = `<base>.<lang>`) ---- */
  const val = (base: string) => settings[`${base}.${lang}`] ?? "";
  const setL = (base: string, v: string) => set(`${base}.${lang}`, v);

  const input = (base: string, label: string, placeholder?: string) => (
    <Field key={base} label={label}>
      <input className="admin-input" value={val(base)} onChange={(e) => setL(base, e.target.value)} placeholder={placeholder} />
    </Field>
  );
  const area = (base: string, label: string, rows = 3, placeholder?: string) => (
    <Field key={base} label={label} full>
      <textarea className="admin-input" rows={rows} value={val(base)} onChange={(e) => setL(base, e.target.value)} placeholder={placeholder} />
    </Field>
  );
  const rich = (base: string, label: string, folder = "site") => (
    <Field key={base} label={label} full>
      <RichTextEditor value={val(base)} onChange={(v) => setL(base, v)} folder={folder} minHeight={120} placeholder="Khaali chhodne par default text dikhta he" />
    </Field>
  );

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Site Settings</h1>
      <p className="text-sm text-muted mt-1">
        Home page copy, SEO, page-top banner, footer aur legal content — sab yahan se. Localized fields sirf abhi chuni gayi bhasha me dikhte hain.
      </p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <form onSubmit={save} className="space-y-4 mt-5 max-w-3xl">
        {/* ---------------- Non-localized ---------------- */}
        <Group title="Site">
          <Field label="Site name"><input className="admin-input" value={settings["site_name"] ?? ""} onChange={(e) => set("site_name", e.target.value)} /></Field>
          <Field label="Tagline"><input className="admin-input" value={settings["tagline"] ?? ""} onChange={(e) => set("tagline", e.target.value)} /></Field>
        </Group>

        <Group title="Contact">
          <Field label="Contact email"><input className="admin-input" type="email" value={settings["contact_email"] ?? ""} onChange={(e) => set("contact_email", e.target.value)} /></Field>
          <Field label="Contact phone"><input className="admin-input" value={settings["contact_phone"] ?? ""} onChange={(e) => set("contact_phone", e.target.value)} /></Field>
          <Field label="Address" full><input className="admin-input" value={settings["contact_address"] ?? ""} onChange={(e) => set("contact_address", e.target.value)} /></Field>
          <Field label={'Socials (JSON — keys: x, twitter, youtube, instagram, facebook, linkedin, telegram, whatsapp. Footer me icons bante hain; telegram/whatsapp ke channel tiles bhi. Example: {"youtube":"https://www.youtube.com/@yourhandle"})'} full>
            <textarea className="admin-input font-mono text-xs" rows={5} value={settings["socials"] ?? "{}"} onChange={(e) => set("socials", e.target.value)} />
          </Field>
        </Group>

        {/* ---------------- Language tab (controls every localized field below) ---------------- */}
        <div className="sticky top-0 z-10 -mx-1 bg-[#faf7ef]/95 backdrop-blur px-1 py-3 border-y border-line">
          <p className="admin-label mb-2">Editing language — is bhasha ke saare localized fields niche edit honge</p>
          <div className="flex flex-wrap gap-2">
            {APP_LOCALES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-sm font-bold transition ${
                  lang === l ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"
                }`}
              >
                {LOCALE_LABELS[l]}
              </button>
            ))}
          </div>
        </div>

        {/* ---------------- Localized content ---------------- */}
        <Group title={`Page-top banner — har page par header ke turant baad (${LOCALE_LABELS[lang]})`}>
          {rich("announcement_bar", "Banner content (rich text — khaali = banner nahi dikhega)")}
        </Group>

        <Group title={`Hero (${LOCALE_LABELS[lang]})`}>
          {input("hero_eyebrow", "Eyebrow", "IPO • LISTING — SIMPLIFIED")}
          {input("hero_title", "Title", "Har IPO, ek saaf-saaf page.")}
          {area("hero_subtitle", "Subtitle", 2, "Open IPOs, upcoming issues aur listing gains — calm layout me.")}
          {input("hero_cta_primary", "Primary CTA", "Explore Open IPOs")}
          {input("hero_cta_secondary", "Secondary CTA", "Listing Performance")}
        </Group>

        <Group title={`SEO (${LOCALE_LABELS[lang]})`}>
          {input("seo_title", "SEO title", "MoneyNaama — Mainboard IPO List, Allotment & Listing Performance")}
          {area("seo_description", "SEO description", 3, "Every Mainboard IPO on one clean page…")}
        </Group>

        <Group title={`Footer — brand column + newsletter (${LOCALE_LABELS[lang]})`}>
          {rich("footer_about", "Footer about (brand column ke niche)")}
          {input("newsletter_title", "Newsletter title", "IPO updates, weekly.")}
          {input("newsletter_subtitle", "Newsletter subtitle", "Ek email, har week.")}
        </Group>

        <Group title={`Short disclaimer (${LOCALE_LABELS[lang]})`}>
          {rich("disclaimer", "Disclaimer (rich text)")}
        </Group>

        {/* ---------------- Site copy (getSiteContent defaults + calc rate card) ---------------- */}
        <h2 className="font-black text-lg text-ink pt-3">Site copy — header menu, footer, tools, news labels, rate card ({LOCALE_LABELS[lang]})</h2>
        <p className="text-sm text-muted">
          Ye strings code me default ke roop bhi maujood hain — yahan kuch bharne wahi text public site par chalega,
          khaali chhodne par default. Numbers/URL wali fields bhasha se badalti nahi (har bhasha me same).
          Footer + legal block ke liye rich text editor niche maujood he.
        </p>
        {SITE_COPY_GROUPS.map((g) => (
          <Group key={g.title} title={`${g.title} (${LOCALE_LABELS[lang]})`}>
            {g.fields.map((f) => {
              const key = copyKey(f.key, lang);
              return (
                <Field key={f.key} label={f.label} full={f.multiline || RICH_KEYS.has(f.key)}>
                  {RICH_KEYS.has(f.key) ? (
                    <RichTextEditor value={settings[key] ?? ""} onChange={(v) => set(key, v)} folder="site" minHeight={110} placeholder="Khaali = default text" />
                  ) : f.multiline ? (
                    <textarea className="admin-input" rows={5} value={settings[key] ?? ""} onChange={(e) => set(key, e.target.value)} placeholder="Khaali = default text" />
                  ) : (
                    <input className="admin-input" value={settings[key] ?? ""} onChange={(e) => set(key, e.target.value)} placeholder="Khaali = default text" />
                  )}
                  {f.hint && <p className="text-[11px] text-muted mt-1 leading-snug">{f.hint}</p>}
                </Field>
              );
            })}
          </Group>
        ))}

        {/* ---------------- Per-section content (manifest) ---------------- */}
        <h2 className="font-black text-lg text-ink pt-3">Page Sections — section wise content ({LOCALE_LABELS[lang]})</h2>
        <p className="text-sm text-muted">
          Har page ke har section ka title / subtitle / eyebrow / extra content / CTA button yahan se badlein. Khaali chhodne par default text dikhta he; CTA label + link dono khaali ho to button nahi dikhta.
        </p>
        {CONTENT_MANIFEST.map((g) => (
          <Group key={`${g.page}-${g.section}`} title={`${g.page} — ${g.section}`}>
            {g.fields.map((f) => {
              const key = f.single ? f.key : `${f.key}.${lang}`;
              const hint = f.hint ? <p className="text-[11px] text-muted mt-1 leading-snug">{f.hint}</p> : null;
              if (f.single)
                return (
                  <Field key={f.key} label={f.label} full>
                    <input
                      className="admin-input"
                      value={settings[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.key.endsWith("show") ? "blank = visible, 0 = hidden" : "https://… (empty = no CTA)"}
                    />
                    {hint}
                  </Field>
                );
              if (f.multiline)
                return (
                  <Field key={f.key} label={f.label} full>
                    <textarea
                      className="admin-input"
                      rows={6}
                      value={settings[key] ?? ""}
                      onChange={(e) => set(key, e.target.value)}
                      placeholder="Khaali = code ka default text"
                    />
                    {hint}
                  </Field>
                );
              return (
                <Field key={f.key} label={f.label} full>
                  <input
                    className="admin-input"
                    value={settings[key] ?? ""}
                    onChange={(e) => set(key, e.target.value)}
                    placeholder="Default text (empty = default)"
                  />
                  {hint}
                </Field>
              );
            })}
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
