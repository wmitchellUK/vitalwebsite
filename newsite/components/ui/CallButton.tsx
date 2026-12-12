import { business } from "@/data/business";

export function CallButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={`tel:${business.phoneE164}`}
      className={`inline-flex items-center justify-center rounded-md bg-accent px-5 py-3 font-semibold text-white hover:opacity-90 ${className}`}
    >
      Call {business.phone}
    </a>
  );
}
