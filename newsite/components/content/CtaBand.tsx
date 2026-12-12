import { LeadForm } from "@/components/forms/LeadForm";
import { CallButton } from "@/components/ui/CallButton";

export function CtaBand({ source }: { source: string }) {
  return (
    <section aria-labelledby="cta-heading" className="mx-auto mt-12 max-w-3xl rounded-xl bg-navy/5 p-6 md:p-8">
      <h2 id="cta-heading" className="text-2xl font-bold">Get a free estimate</h2>
      <p className="mt-2">Tell us about your home and we will call you back, or call us now.</p>
      <div className="mt-4"><CallButton /></div>
      <div className="mt-6"><LeadForm source={source} /></div>
    </section>
  );
}
