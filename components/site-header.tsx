import Link from "next/link";
import { WrenchIcon } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-base font-semibold"
        >
          <WrenchIcon className="size-5 text-primary" />
          Dev Garage
        </Link>
      </div>
    </header>
  );
}
