"use client";

import { Separator } from "@/components/ui/separator";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function SeparatorPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const vertical = asString(props, "orientation", "horizontal") === "vertical";
    return (
      <div className={vertical ? "flex h-20 items-center" : "w-full max-w-xs"}>
        <Separator orientation={vertical ? "vertical" : "horizontal"} />
      </div>
    );
  })(props, update);
}
