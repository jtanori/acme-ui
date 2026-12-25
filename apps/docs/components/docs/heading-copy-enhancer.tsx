"use client";

import * as React from "react";

export function HeadingCopyEnhancer() {
  const [status, setStatus] = React.useState("");

  React.useEffect(() => {
    const resetTimers = new Map<HTMLButtonElement, number>();

    const onClick = async (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const button = target?.closest<HTMLButtonElement>("[data-heading-copy]");
      if (!button) return;
      const id = button.dataset.headingCopy;
      if (!id) return;

      const url = `${window.location.origin}${window.location.pathname}#${id}`;
      try {
        if (!navigator.clipboard) throw new Error("clipboard unavailable");
        await navigator.clipboard.writeText(url);
        button.dataset.copied = "true";
        setStatus("Enlace copiado");
        const existing = resetTimers.get(button);
        if (existing) window.clearTimeout(existing);
        const timer = window.setTimeout(() => {
          delete button.dataset.copied;
          resetTimers.delete(button);
        }, 1500);
        resetTimers.set(button, timer);
      } catch {
        delete button.dataset.copied;
        setStatus("No se pudo copiar el enlace");
      }
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      for (const timer of resetTimers.values()) window.clearTimeout(timer);
      resetTimers.clear();
    };
  }, []);

  return (
    <span role="status" aria-live="polite" className="sr-only">
      {status}
    </span>
  );
}
