import { business } from "@/data/business";

export function MobileCallBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t bg-white p-2 md:hidden">
      <a
        href={`tel:${business.phoneE164}`}
        className="block rounded-md bg-accent-dark py-3 text-center font-bold text-white"
      >
        Call {business.phone}
      </a>
    </div>
  );
}
