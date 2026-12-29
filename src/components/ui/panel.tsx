import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ className, ...props }: ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "rounded-panel border border-border bg-surface shadow-panel",
        className,
      )}
      {...props}
    />
  );
}

interface PanelHeaderProps {
  /** Small label above the title, e.g. "Step 1". */
  eyebrow?: string;
  title: string;
  titleId?: string;
  description?: ReactNode;
  action?: ReactNode;
}

export function PanelHeader({
  eyebrow,
  title,
  titleId,
  description,
  action,
}: PanelHeaderProps) {
  return (
    <header className="flex flex-col items-start gap-2.5 px-5 pt-5 sm:flex-row sm:justify-between sm:gap-4 sm:px-6 sm:pt-6">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 font-mono text-[11px] font-medium tracking-wider text-subtle-foreground uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2
          id={titleId}
          className="text-[17px] font-semibold tracking-tight text-balance"
        >
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}

export function PanelBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("px-5 py-5 sm:px-6 sm:py-6", className)} {...props} />;
}
