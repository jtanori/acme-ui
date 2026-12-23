"use client";

export const components: Record<string, React.ComponentType<any>> = {
  a: (props: any) => <a {...props} className="text-primary underline underline-offset-4 hover:text-primary" />,
  h1: (props: any) => <h1 {...props} className="text-2xl font-bold tracking-tight mb-4" />,
  h2: (props: any) => <h2 {...props} className="text-xl font-bold tracking-tight mt-8 mb-4" />,
  h3: (props: any) => <h3 {...props} className="text-lg font-bold tracking-tight mt-6 mb-3" />,
  p: (props: any) => <p {...props} className="mb-4 leading-relaxed" />,
  code: (props: any) => <code {...props} className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono" />,
  pre: (props: any) => <pre {...props} className="bg-muted border border-border rounded-lg p-4 overflow-x-auto" />,
  ul: (props: any) => <ul {...props} className="list-disc pl-6 mb-4 space-y-1" />,
  ol: (props: any) => <ol {...props} className="list-decimal pl-6 mb-4 space-y-1" />,
  li: (props: any) => <li {...props} className="mb-1" />,
  blockquote: (props: any) => (
    <blockquote {...props} className="border-l-2 border-primary pl-4 italic text-muted-foreground my-4" />
  ),
  hr: () => <hr className="my-4 border-border" />,
};

export function MDX({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
