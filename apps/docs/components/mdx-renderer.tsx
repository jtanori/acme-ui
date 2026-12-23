"use client";

export function MDXRenderer({
  children,
  frontMatter,
}: {
  children: React.ReactNode;
  frontMatter: Record<string, string | string[] | undefined>;
}) {
  return <div className="markdown-content">{children}</div>;
}
