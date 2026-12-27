"use client";

import { Spinner } from "@/components/ui/spinner";

import type { SandboxProps, SandboxUpdate } from "../types";

const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export function SpinnerPreview({ previewProps: props, update }: { previewProps: SandboxProps; update: SandboxUpdate }) {
  return ((props: SandboxProps, update: SandboxUpdate) => <Spinner className={asString(props, "size", "size-6")} />)(props, update);
}
