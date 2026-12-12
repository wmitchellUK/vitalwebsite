import reviews from "@/data/reviews.json";

// Renders only real reviews from data/reviews.json. Empty file => nothing shown, no rating schema.
export function ReviewsStrip() {
  const list = reviews as { author: string; rating: number; text: string }[];
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-5xl px-4 py-10">
      <h2 className="mb-4 text-2xl font-bold">What our customers say</h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {list.map((r) => (
          <li key={r.author} className="rounded-lg border p-4">
            <p aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}</p>
            <p className="mt-2">{r.text}</p>
            <p className="mt-2 text-sm font-semibold">{r.author}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
