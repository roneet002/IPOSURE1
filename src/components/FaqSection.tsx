import type { ToolFaq } from "@/lib/types";

/**
 * The FAQ accordion used by the rates and calculator pages (part of the ported tools suite).
 * A caller that already owns a heading row passes it in; the rest fall back to the default
 * (`faq.defaultHeading` se aata he — Admin → Settings → "Calculator categories + FAQ heading").
 */
export default function FaqSection({ faqs, heading }: { faqs: ToolFaq[]; heading?: string }) {
  if (!faqs.length) return null;
  const title = heading?.trim() || "Frequently asked questions";
  return (
    <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <h2 className="font-semibold text-gray-900 mb-3">{title}</h2>
      <div className="space-y-2">
        {faqs.map((faq, index) => (
          <details key={index} className="group rounded-lg border border-gray-100 bg-gray-50/60 px-4 py-3">
            <summary className="cursor-pointer list-none font-medium text-gray-800 flex items-center justify-between gap-3">
              {faq.question}
              <span className="text-gray-400 group-open:rotate-45 transition-transform">+</span>
            </summary>
            <p className="mt-2 text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
