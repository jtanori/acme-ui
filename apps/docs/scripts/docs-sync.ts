import { execSync } from "child_process";
import { writeFileSync, mkdirSync, readFileSync, existsSync, readdirSync, copyFileSync, rmSync } from "fs";
import { join } from "path";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const REGISTRY_DIR = join(ROOT, "packages", "registry");
const DOCS_DIR = join(ROOT, "apps", "docs");
const DIST_R = join(REGISTRY_DIR, "dist", "r");

const REGISTRY_DEPENDENCY_PREFIX = "@acme/";

function dependencyName(dep: string): string {
  return dep.startsWith(REGISTRY_DEPENDENCY_PREFIX)
    ? dep.slice(REGISTRY_DEPENDENCY_PREFIX.length)
    : dep;
}

async function main() {
  console.log("🔄 docs:sync — consumidor cero\n");

  // a) build registry
  console.log("a) Ejecutando pnpm build:registry...");
  execSync("pnpm build:registry", { cwd: ROOT, stdio: "inherit" });

  // b) copy tokens
  console.log("b) Copiando tokens a app/tokens.generated.css...");
  const rawTokensCss = readFileSync(join(ROOT, "packages", "tokens", "globals.css"), "utf-8");
  // globals.css imports tailwindcss and declares the dark variant once; strip
  // them from the generated copy so importing it does not duplicate them.
  const tokensCss = rawTokensCss
    .replace(/^\s*@import\s+"tailwindcss";\s*$/m, "")
    .replace(/^\s*@custom-variant\s+dark\s*\(&:is\(\.dark \*\)\);\s*$/m, "")
    .trimStart();
  writeFileSync(join(DOCS_DIR, "app", "tokens.generated.css"), tokensCss);

  // c) read registry.json y orden topológico
  console.log("c) Calculando orden topológico...");
  const registryJson = JSON.parse(readFileSync(join(REGISTRY_DIR, "registry.json"), "utf-8"));
  const items = registryJson.items as Array<{
    name: string;
    type: string;
    registryDependencies?: string[];
    files: Array<{ path: string; type: string; target?: string }>;
  }>;

  const itemNames = new Set(items.map((i) => i.name));
  const visited = new Set<string>();
  const order: string[] = [];
  const temp = new Set<string>();

  function visit(name: string) {
    if (visited.has(name)) return;
    if (temp.has(name)) {
      throw new Error(`Circular dependency detected: ${name}`);
    }
    temp.add(name);
    const item = items.find((i) => i.name === name);
    for (const dep of item?.registryDependencies ?? []) {
      const depName = dependencyName(dep);
      if (!itemNames.has(depName)) {
        throw new Error(`${name}: registryDependency not found: ${dep}`);
      }
      visit(depName);
    }
    temp.delete(name);
    visited.add(name);
    order.push(name);
  }

  for (const item of items) {
    visit(item.name);
  }

  // d) filtrar ui y lib
  const toInstall = order.filter(
    (name) => {
      const item = items.find((i) => i.name === name);
      return item?.type === "registry:ui" || item?.type === "registry:lib";
    }
  );

  console.log(`   Items a instalar: ${toInstall.join(", ")}`);

  // e) copiar archivos directamente desde el registry (consumer-zero)
  const uiDir = join(DOCS_DIR, "components", "ui");
  const libDir = join(DOCS_DIR, "lib");

  mkdirSync(uiDir, { recursive: true });
  mkdirSync(libDir, { recursive: true });

  let installedCount = 0;
  const installed: string[] = [];

  for (const name of toInstall) {
    const item = items.find((i) => i.name === name)!;
    for (const file of item.files) {
      const sourcePath = join(REGISTRY_DIR, file.path);
      const targetPath = file.target
        ? join(DOCS_DIR, file.target)
        : join(uiDir, `${name}.tsx`);

      mkdirSync(join(targetPath, ".."), { recursive: true });
      copyFileSync(sourcePath, targetPath);
      installedCount++;
      installed.push(name);
    }
  }

  // Ensure utils.ts exists in docs lib
  const utilsSource = join(REGISTRY_DIR, "lib", "utils.ts");
  const utilsTarget = join(libDir, "utils.ts");
  if (existsSync(utilsSource)) {
    copyFileSync(utilsSource, utilsTarget);
  }

  // e2) copiar blocks a components/blocks (los demos los renderizan tal cual
  // se instalan, vía @/components/blocks/*; se regenera desde cero en cada sync)
  console.log("e2) Copiando blocks de demostración...");
  const blocksDir = join(DOCS_DIR, "components", "blocks");
  rmSync(blocksDir, { recursive: true, force: true });
  for (const item of items.filter((i) => i.type === "registry:block")) {
    for (const file of item.files) {
      const sourcePath = join(REGISTRY_DIR, file.path);
      const targetPath = join(blocksDir, item.name, file.path.split("/").pop()!);
      mkdirSync(join(targetPath, ".."), { recursive: true });
      copyFileSync(sourcePath, targetPath);
    }
  }

  // f) post-check imports
  console.log("f) Verificando imports de archivos instalados...");
  const installedFiles = readdirSync(uiDir).filter((f) => f.endsWith(".tsx"));
  let badImports = 0;
  for (const file of installedFiles) {
    const content = readFileSync(join(uiDir, file), "utf-8");
    if (content.includes("@/registry/") || content.includes("../../packages/")) {
      console.warn(`  ⚠ ${file} tiene imports no resolubles`);
      badImports++;
    }
  }
  if (badImports > 0) {
    throw new Error(`${badImports} archivos con imports no resolubles`);
  }

  // g) log
  console.log(`\n✓ ${installedCount} archivos instalados en apps/docs/components/ui/`);
  console.log("   Items:", [...new Set(installed)].join(", "));
}

main().catch((err) => {
  console.error("\n✗ docs:sync falló:", err.message);
  process.exit(1);
});
