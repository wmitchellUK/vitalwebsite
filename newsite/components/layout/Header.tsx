import Image from "next/image";
import Link from "next/link";
import { CallButton } from "@/components/ui/CallButton";

export function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" aria-label="Vital Energy Solutions home">
          <Image src="/logo.png" alt="Vital Energy" width={459} height={79} priority className="h-9 w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm font-semibold md:flex">
          <Link href="/cities">Service areas</Link>
          <Link href="/#estimate">Free estimate</Link>
          <CallButton />
        </nav>
      </div>
    </header>
  );
}
