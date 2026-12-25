"use client";
import * as React from "react";
import { Toaster as SonnerToaster, type ToasterProps } from "sonner";
import { CircleCheck, CircleAlert, TriangleAlert, Info, Loader2 } from "lucide-react";

function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      data-slot="sonner"
      position="bottom-right"
      closeButton
      icons={{
        success: <CircleCheck className="size-4 text-success" />,
        error: <CircleAlert className="size-4 text-destructive" />,
        warning: <TriangleAlert className="size-4 text-warning" />,
        info: <Info className="size-4 text-info" />,
        loading: <Loader2 className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--success-bg": "var(--popover)",
          "--error-bg": "var(--popover)",
          "--warning-bg": "var(--popover)",
          "--info-bg": "var(--popover)",
          "--border-radius": "var(--radius-lg)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
