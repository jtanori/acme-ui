"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * The docs shell scrolls inside `<main>` (a flex child), not on the window, so
 * Next's own scroll restoration never sees it: navigating to another page kept
 * the previous scroll offset and the new page opened mid-content. This resets
 * the region on every pathname change while leaving in-page anchor jumps alone.
 */
export function ScrollReset({ target = "[data-docs-scroll]" }: { target?: string }) {
  const pathname = usePathname();

  React.useEffect(() => {
    const region = document.querySelector<HTMLElement>(target);
    if (region) {
      region.scrollTop = 0;
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, target]);

  return null;
}
