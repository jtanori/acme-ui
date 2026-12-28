# Contrato: utils
- **Tipo:** `registry:lib` · **Archivo:** `lib/utils.ts` · **Deps:** `clsx`, `tailwind-merge`
- **API:** `cn(...inputs: ClassValue[]): string`, `formatMessage(template: string, params: Record<string, string | number>): string` (sustituye `{param}`; placeholders ausentes intactos; sin parser ICU).
- **Reglas:** R7. Orden invariante: `twMerge(clsx(inputs))`. La última clase siempre gana en colisiones Tailwind.
- **Checklist:**
  - [ ] `cn("px-4", "px-2") === "px-2"`.
  - [ ] Ignora falsy/undefined sin espacios sobrantes.
