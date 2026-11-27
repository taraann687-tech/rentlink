import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center">
          <Logo />
          <p className="mt-8 font-display text-6xl font-extrabold tracking-tight text-brand sm:text-7xl">404</p>
          <h1 className="mt-3 font-display text-xl font-bold text-ink">This page has moved out</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-slate-500">
            The house you are looking for may have been rented, removed, or the address was mistyped.
            Try searching again — there is always another home.
          </p>
        </div>
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          <Button asChild>
            <Link href="/properties">
              <Search className="size-4" /> Search properties
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="size-4" /> Back home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
