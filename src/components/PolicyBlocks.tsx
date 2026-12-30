import { contentBlocks } from "@/lib/api";

export interface PolicyBlock {
  heading: string;
  body: string;
}

/**
 * Privacy / Terms page body. Admin → Settings → "<Page> page" →
 * "Body blocks (har line: Heading | Body text)" bharta he to wahi blocks dikhenge;
 * khaali ho to `fallback` (code ka built-in legal text) chalega.
 */
export default function PolicyBlocks({
  raw,
  fallback,
}: {
  raw: string | null | undefined;
  fallback: PolicyBlock[];
}) {
  const admin = contentBlocks(raw);
  const rows = admin.length > 0 ? admin : fallback;
  return (
    <>
      {rows.map((b, i) => (
        <div key={`${b.heading}-${i}`}>
          {b.heading && <p className="font-bold text-ink mb-1 break-words">{b.heading}</p>}
          {b.body && <p className="break-words">{b.body}</p>}
        </div>
      ))}
    </>
  );
}
