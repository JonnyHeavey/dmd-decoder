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
        <a href="/" className="flex items-center gap-2.5 rounded-md">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">DMD Decoder</span>
        </a>
        <nav className="flex items-center gap-1">
          <a
            href="#limits"
            className="hidden rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Limits
          </a>
          <a
            href="#sources"
            className="hidden rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:block"
          >
            Sources
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
