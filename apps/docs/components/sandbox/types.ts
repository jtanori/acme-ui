import type * as React from "react";

export type SandboxPropValue = string | boolean;
export type SandboxProps = Record<string, SandboxPropValue>;
export type SandboxUpdate = (key: string, value: SandboxPropValue) => void;

export type SandboxControl =
  | {
      type: "select";
      key: string;
      label: string;
      options: readonly { value: string; label: string }[];
    }
  | {
      type: "boolean";
      key: string;
      label: string;
    }
  | {
      type: "text";
      key: string;
      label: string;
      placeholder?: string;
    };

export interface SandboxDefinition {
  name: string;
  controls: readonly SandboxControl[];
  defaultProps: SandboxProps;
  render: (props: SandboxProps, update: SandboxUpdate) => React.ReactNode;
  generateCode: (props: SandboxProps) => string;
}
