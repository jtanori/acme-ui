"use client";

import { A11yNotes } from "./a11y-notes";
import { BlockDemo } from "./block-demo";
import { ContractTable } from "./contract-table";
import { SectionHeading } from "./section-heading";
import { BLOCK_DETAIL_SECTIONS } from "@/lib/docs-sections";
import type { ContractInfo } from "@/lib/contracts";

/**
 * Block docs used to be a tab bar (Ejemplos / Instalación / API / A11y) that hid
 * the contract prose the MDX already contained — Instalación was even duplicated
 * between the tab and the prose. Both halves are now anchored sections around
 * that prose, so the right-hand TOC is the only navigation, same as component
 * pages: demo on top, contract tables at the bottom.
 */
export function BlockDemoSection({ name }: { name: string }) {
  return (
    <div className="mt-8">
      <SectionHeading id={BLOCK_DETAIL_SECTIONS.demo.id} title={BLOCK_DETAIL_SECTIONS.demo.title} />
      <BlockDemo name={name} />
    </div>
  );
}

export function BlockSpecSections({
  name,
  contract,
}: {
  name: string;
  contract?: ContractInfo | null;
}) {
  return (
    <div className="mt-10 grid gap-10">
      <div>
        <SectionHeading id={BLOCK_DETAIL_SECTIONS.api.id} title={BLOCK_DETAIL_SECTIONS.api.title} />
        <ContractTable component={name} contract={contract} />
      </div>
      <div>
        <SectionHeading id={BLOCK_DETAIL_SECTIONS.a11y.id} title={BLOCK_DETAIL_SECTIONS.a11y.title} />
        <A11yNotes name={name} contract={contract} />
      </div>
    </div>
  );
}
