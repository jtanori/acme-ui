import * as React from "react";

/**
 * Marco de una sección del kitchen sink.
 *
 * La cabecera vive FUERA de la specimen: antes el mismo `border` envolvía
 * cabecera y cuerpo, así que cada sección era una card y dentro del demo
 * había más cards ("card dentro de card"). Ahora la cabecera es una regla y
 * el cuerpo es una única superficie (Nivel 1) donde se apoya el specimen.
 *
 * `description` es la prosa de la sección: va con la cabecera, no dentro del
 * specimen, para que lo que hay dentro sea solo el componente.
 */
export function KitchenSinkSection({
  id,
  number,
  title,
  tag,
  description,
  children,
}: {
  id: string;
  number: number;
  title: string;
  tag: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 grid gap-3" aria-labelledby={`${id}-title`}>
      <header className="grid gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs font-medium text-muted-foreground"
          >
            {number}
          </span>
          <h2 id={`${id}-title`} className="text-base font-semibold tracking-tight text-foreground">
            {title}
          </h2>
          <code className="rounded-md border border-border bg-card px-2 py-1 font-mono text-xs text-muted-foreground">
            {tag}
          </code>
        </div>
        {description ? (
          <p className="max-w-3xl text-sm text-muted-foreground">{description}</p>
        ) : null}
      </header>
      <div>{children}</div>
    </section>
  );
}
