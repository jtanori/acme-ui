"use client";

import { Skeleton } from "@/components/ui/skeleton";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function SkeletonPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => {
    const shape = asString(props, "shape", "line");
    if (shape === "avatar") return <Skeleton className="size-10 rounded-full" />;
    if (shape === "block") return <Skeleton className="h-24 w-56" />;
    return <Skeleton className="h-4 w-56" />;
  })(props, update);
}
