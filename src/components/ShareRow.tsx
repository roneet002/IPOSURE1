"use client";

import { useState, useSyncExternalStore } from "react";

/**
 * Circular share buttons (WhatsApp / X / Telegram / copy-link) — news detail
 * page ke top aur bottom meta row me. Page URL useSyncExternalStore se milta
 * hai: server render me "" (stable), client me actual href — hydration
 * mismatch nahi hota aur koi setState-in-effect bhi nahi.
 */
export default function ShareRow({
  title,
  label,
  copyLabel,
  copiedLabel,
}: {
  title: string;
  label: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const [copied, setCopied] = useState(false);
  const url = useSyncExternalStore(
    () => () => {},
    () => window.location.href,
    () => ""
  );
  const e = encodeURIComponent;

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  const targets = [
    {
      name: "WhatsApp",
      bg: "bg-[#25D366]",
      href: `https://wa.me/?text=${e(`${title} ${url}`)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.7.7.7-2.6-.2-.4A7 7 0 0 1 12 5Zm-2.9 3.4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.9 4.5 3.9 2.2.9 2.7.7 3.2.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3l-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a5.6 5.6 0 0 1-2.8-2.4c-.1-.2 0-.4.1-.5l.6-.7c.1-.2.1-.3 0-.5l-.8-2c-.2-.4-.4-.4-.6-.4h-.7Z" />
        </svg>
      ),
    },
    {
      name: "X",
      bg: "bg-[#111111]",
      href: `https://twitter.com/intent/tweet?text=${e(title)}&url=${e(url)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      ),
    },
    {
      name: "Telegram",
      bg: "bg-[#229ED9]",
      href: `https://t.me/share/url?url=${e(url)}&text=${e(title)}`,
      icon: (
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
          <path d="M21.7 4.3 2.9 11.6c-.8.3-.8 1.4 0 1.7l4.6 1.5 1.7 5.3c.2.7 1.1.9 1.6.3l2.5-2.8 4.8 3.5c.6.4 1.4.1 1.6-.6l3-13.2c.2-.8-.6-1.5-1.4-1.2ZM9.4 14.2l8.2-5.1-6.6 6.2-.2 2.6-1.4-3.7Z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-0.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
        {copied ? copiedLabel : label}
      </span>
      {targets.map((s) => (
        <a
          key={s.name}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${s.name}`}
          className={`flex size-8 items-center justify-center rounded-full text-white transition hover:opacity-85 ${s.bg}`}
        >
          {s.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={copyLabel}
        className="flex size-8 items-center justify-center rounded-full bg-[#64748b] text-white transition hover:opacity-85"
      >
        {copied ? (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 12.5 9.5 18 20 6.5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1.2 1.2" />
            <path d="M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1.2-1.2" />
          </svg>
        )}
      </button>
    </div>
  );
}
