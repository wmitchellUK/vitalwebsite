import type { Faq } from "@/lib/schema";

export function FaqSection({ faqs, title }: { faqs: Faq[]; title: string }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-bold">{title}</h2>
      <dl className="space-y-5">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="font-semibold">{f.q}</dt>
            <dd className="mt-1 text-gray-700">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
