import { Info } from "lucide-react";

export function ComponentSectionInfo({ message }: { message: string }) {
  return (
    <div
      role="note"
      className="my-4 flex items-start gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground"
    >
      <Info aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
      <p>{message}</p>
    </div>
  );
}
