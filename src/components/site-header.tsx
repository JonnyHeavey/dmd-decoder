import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

function Logo() {
  // Two exon tiles meeting at a chevron joint.
  return (
    <svg viewBox="0 0 28 20" className="h-5 w-7" aria-hidden="true">
      <path d="M2 2h9l4 8-4 8H2z" className="fill-upstream" />
      <path d="M14 2h12v16H14l4-8z" className="fill-downstream" />
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-md">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">DMD Decoder</span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/key-terms"
            className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Key terms
          </Link>
          <Link
            href="/about"
            className="rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            About
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
