import * as React from "react";

export function KitchenSinkSection({
  id,
  number,
  title,
  tag,
  children,
}: {
  id: string;
  number: number;
  title: string;
  tag: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className="scroll-mt-24 overflow-hidden rounded-xl border border-border bg-card"
      aria-labelledby={id}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 id={id} className="text-base font-semibold tracking-tight text-foreground">
          <span className="mr-2 font-mono text-xs font-normal text-muted-foreground">{number}.</span>
          {title}
        </h2>
        <code className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">
          {tag}
        </code>
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}
