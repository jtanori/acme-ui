"use client";

import * as React from "react";

/**
 * Portal target for overlay components rendered inside the docs sandbox.
 * Points at the sandbox preview element so portals escape clipping while
 * inheriting the sandbox's local theme tokens (light/dark) instead of the
 * page theme.
 */
export const SandboxPortalContext = React.createContext<HTMLElement | null>(null);
