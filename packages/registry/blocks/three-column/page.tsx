"use client";

import type { ReactNode } from "react";
import {
  MasterDetailBlock,
  type MasterDetailBlockProps,
  type MasterDetailItem,
} from "@/components/master-detail-block";

export function ThreeColumnBlock<T extends MasterDetailItem>({
  renderResources,
  items,
  selectedId,
  ...props
}: MasterDetailBlockProps<T> & {
  renderResources: (item: T | undefined) => ReactNode;
}) {
  const selected = items?.find((item) => item.id === selectedId);

  return (
    <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(0,1fr)_16rem]">
      <MasterDetailBlock
        {...props}
        items={items}
        selectedId={selectedId}
      />

      <aside className="hidden min-h-0 overflow-auto border-l p-4 xl:block">
        {renderResources(selected)}
      </aside>
    </div>
  );
}
