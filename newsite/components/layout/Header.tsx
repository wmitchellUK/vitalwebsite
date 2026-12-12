import Image from "next/image";
import Link from "next/link";
import { headerNav } from "@/data/nav";
import { CallButton } from "@/components/ui/CallButton";

export function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="Vital Energy Solutions home">
          <Image src="/logo.png" alt="Vital Energy" width={459} height={79} loading="eager" className="h-9 w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-5 text-sm font-semibold md:flex">
          {headerNav.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <CallButton />
        </nav>
        {/* Mobile menu: no client JS, uses <details>. */}
        <details className="relative md:hidden">
          <summary className="flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center rounded-md border px-3 font-semibold">
            Menu
          </summary>
          <nav aria-label="Main" className="absolute right-0 z-40 mt-2 w-56 rounded-md border bg-white p-2 shadow-lg">
            {headerNav.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded px-3 py-3 font-semibold hover:bg-gray-100">{l.label}</Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
