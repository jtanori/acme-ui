import type { SandboxProps } from "../types";

export const asString = (props: SandboxProps, key: string, fallback: string): string =>
  typeof props[key] === "string" ? (props[key] as string) : fallback;

export const asBoolean = (props: SandboxProps, key: string): boolean => props[key] === true;

export const asNumber = (props: SandboxProps, key: string, fallback: number): number => {
  const value = Number(props[key]);
  return Number.isFinite(value) ? value : fallback;
};
