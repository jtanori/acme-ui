"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { SandboxProps } from "../types";
import { asBoolean, asString } from "./shared";

export function PaginationPreview(props: SandboxProps) {
  const active = asString(props, "activePage", "2");
  const showEllipsis = asBoolean(props, "showEllipsis");
  const pages = showEllipsis ? ["1", "2", "3", "4"] : ["1", "2", "3"];
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#pagina-anterior" />
        </PaginationItem>
        {pages.map((page, index) => (
          <PaginationItem key={page} className="contents">
            {showEllipsis && index === 3 ? (
              <PaginationEllipsis />
            ) : null}
            <PaginationLink href={`#pagina-${page}`} isActive={active === page}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext href="#pagina-siguiente" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
