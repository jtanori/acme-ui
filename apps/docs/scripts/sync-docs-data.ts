import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const DOCS_DIR = join(ROOT, "apps", "docs");
const GENERATED_DIR = join(DOCS_DIR, "lib", "generated");

async function main() {
  console.log("🔄 sync-docs-data\n");

  mkdirSync(GENERATED_DIR, { recursive: true });

  // 1. Leer SPEC.md y generar rules.json
  const specPath = join(ROOT, "SPEC.md");
  const spec = readFileSync(specPath, "utf-8");

  const rules: Array<{ id: string; category: string; description: string }> = [];

  // Extraer todas las reglas R<n> mencionadas en SPEC.md
  // Formato individual: **R3:** descripción
  const individualRegex = /\*\*R(\d+):\*\*[^\n]*/g;
  let match: RegExpExecArray | null;
  while ((match = individualRegex.exec(spec)) !== null) {
    rules.push({
      id: `R${match[1]}`,
      category: "Individual",
      description: match[0],
    });
  }

  // Formato índice maestro: (R7–R12): R7 desc · R8 desc · ...
  // y también grupos de una sola regla: (R36): R36 desc
  const masterRegex = /\(R(\d+)(?:[–-]R(\d+))?\):\*\*\s*([^*]+)/g;
  let m;
  while ((m = masterRegex.exec(spec)) !== null) {
    const group = m[3];
    const individualRegex2 = /(R\d+)\s+([^·]+?)(?:·|$)/g;
    let im;
    while ((im = individualRegex2.exec(group)) !== null) {
      const id = im[1];
      if (!rules.find((r) => r.id === id)) {
        rules.push({ id, category: "General", description: im[0] });
      }
    }
  }

  // Validación final: asegurar que todas las reglas declaradas estén presentes
  const allRuleIdsInSpec = new Set<string>();
  const anyRRegex = /\bR(\d{1,2})\b/g;
  let am;
  while ((am = anyRRegex.exec(spec)) !== null) {
    const num = parseInt(am[1], 10);
    if (num >= 1) {
      allRuleIdsInSpec.add(`R${num}`);
    }
  }

  // Deduplicar
  const uniqueRules = Array.from(new Map(rules.map((r) => [r.id, r])).values());

  writeFileSync(
    join(GENERATED_DIR, "rules.json"),
    JSON.stringify({ count: uniqueRules.length, rules: uniqueRules }, null, 2)
  );
  console.log(`   rules.json: ${uniqueRules.length} reglas`);

  // 2. Leer tokens y generar tokens.json
  const tokensCss = readFileSync(join(ROOT, "packages", "tokens", "globals.css"), "utf-8");
  const rootMatch = tokensCss.match(/:root\s*\{([\s\S]+?)\}/g);
  const darkMatch = tokensCss.match(/\.dark\s*\{([\s\S]+?)\}/g);

  const parseVars = (block: string): Record<string, string> => {
    const vars: Record<string, string> = {};
    const varRegex = /--([\w-]+):\s*([^;]+);/g;
    let m: RegExpExecArray | null;
    while ((m = varRegex.exec(block)) !== null) {
      vars[m[1]] = m[2].trim();
    }
    return vars;
  };

  const rootVars: Record<string, string> = {};
  const darkVars: Record<string, string> = {};

  if (rootMatch) {
    for (const m of rootMatch) {
      Object.assign(rootVars, parseVars(m));
    }
  }
  // Dark inherits root, then overrides
  Object.assign(darkVars, rootVars);
  if (darkMatch) {
    for (const m of darkMatch) {
      Object.assign(darkVars, parseVars(m));
    }
  }

  const tokens = {
    light: rootVars,
    dark: darkVars,
  };

  writeFileSync(
    join(GENERATED_DIR, "tokens.json"),
    JSON.stringify(tokens, null, 2)
  );
  console.log(`   tokens.json: light=${Object.keys(tokens.light).length} dark=${Object.keys(tokens.dark).length}`);

  // 2b. Versión canónica desde SPEC.md (contractsVersion) -> site.json
  const versionMatch = spec.match(/\*\*contractsVersion:\*\*\s*([0-9A-Za-z.+-]+)/);
  if (!versionMatch) {
    console.error("\n✗ No se encontró contractsVersion en SPEC.md");
    process.exit(1);
  }
  const version = versionMatch[1].trim();
  writeFileSync(
    join(GENERATED_DIR, "site.json"),
    JSON.stringify({ version }, null, 2)
  );
  console.log(`   site.json: version ${version}`);

  // 3. Validar que no falte ninguna regla declarada en SPEC.md
  const highestRule = Math.max(
    ...[...allRuleIdsInSpec].map((id) => parseInt(id.slice(1), 10)),
    0
  );
  const expected = Array.from({ length: highestRule }, (_, i) => `R${i + 1}`);
  const missing = expected.filter((id) => !allRuleIdsInSpec.has(id));
  if (missing.length > 0) {
    console.error(`\n✗ Faltan reglas en SPEC.md: ${missing.join(", ")}`);
    process.exit(1);
  }

  console.log("\n✓ sync-docs-data completado");
}

main().catch((err) => {
  console.error("✗ sync-docs-data falló:", err.message);
  process.exit(1);
});
