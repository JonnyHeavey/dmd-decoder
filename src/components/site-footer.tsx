import Link from "next/link";

const linkClass =
  "rounded-sm text-muted-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:text-foreground";

/** Deliberately quiet: the detail lives on the About page. */
export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-8 text-xs leading-relaxed text-subtle-foreground sm:px-6 md:flex-row md:items-baseline md:justify-between md:gap-8">
        <p className="max-w-xl">
          An educational tool, not medical advice. Everything runs in your browser;
          nothing you enter is sent anywhere.
        </p>
        <nav className="flex shrink-0 flex-wrap gap-x-5 gap-y-1">
          <Link href="/about#limits" className={linkClass}>
            Limits
          </Link>
          <Link href="/about#sources" className={linkClass}>
            Sources
          </Link>
          <Link href="/about#support" className={linkClass}>
            Support
          </Link>
          <a
            href="https://github.com/JonnyHeavey/dmd-decoder/issues"
            target="_blank"
            rel="noreferrer"
            className={linkClass}
          >
            Report a problem
          </a>
        </nav>
      </div>
    </footer>
  );
}
