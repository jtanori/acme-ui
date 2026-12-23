import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

interface FormFieldProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactElement;
}

function FormField({ label, error, hint, required, children, className, ...props }: FormFieldProps) {
  const id = React.useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div data-slot="form-field" className={cn("grid gap-1.5", className)} {...props}>
      <Label htmlFor={id}>
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive"> *</span>
        )}
      </Label>

      {React.cloneElement(children, {
        id,
        "aria-invalid": !!error || undefined,
        "aria-describedby": message ? messageId : undefined,
      } as Partial<unknown>)}

      {message && (
        <p
          id={messageId}
          data-slot="form-message"
          data-state={error ? "error" : "hint"}
          className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export { FormField, Label };
