import { writeFileSync, mkdirSync, readFileSync, copyFileSync, existsSync } from "fs";
import { join } from "path";

const REGISTRY_DIR = join(import.meta.dirname, "..");
const ROOT_DIR = join(REGISTRY_DIR, "..", "..");
const OUTPUT_DIR = join(REGISTRY_DIR, "dist", "r");
const GENERATED_DIR = join(ROOT_DIR, "apps", "docs", "lib", "generated");
const GENERATED_PUBLIC_FILES = ["contracts.json", "tokens.json", "rules.json"];

interface RegistryItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{ path: string; type: string; target?: string }>;
  css?: Record<string, Record<string, string>>;
}

function buildRegistry(outDir: string = OUTPUT_DIR, includeGenerated = false) {
  const registryJson = JSON.parse(
    readFileSync(join(REGISTRY_DIR, "registry.json"), "utf-8")
  );

  mkdirSync(outDir, { recursive: true });

  for (const item of registryJson.items as RegistryItem[]) {
    const itemWithContent = {
      ...item,
      files: item.files.map((file) => ({
        ...file,
        content: readFileSync(join(REGISTRY_DIR, file.path), "utf-8"),
      })),
    };

    writeFileSync(
      join(outDir, `${item.name}.json`),
      JSON.stringify(itemWithContent, null, 2)
    );
    console.log(`✓ Built ${item.name}.json`);
  }

  // Index enriquecido (compatible con shadcn: name/type + metadatos consumer)
  writeFileSync(
    join(outDir, "index.json"),
    JSON.stringify(
      registryJson.items.map((i: RegistryItem) => ({
        name: i.name,
        type: i.type,
        title: i.title,
        description: i.description,
        ...(i.dependencies ? { dependencies: i.dependencies } : {}),
        ...(i.registryDependencies ? { registryDependencies: i.registryDependencies } : {}),
        files: i.files.map((file) => ({
          path: file.path,
          type: file.type,
          ...(file.target ? { target: file.target } : {}),
        })),
      })),
      null,
      2
    )
  );

  if (includeGenerated) {
    for (const file of GENERATED_PUBLIC_FILES) {
      const source = join(GENERATED_DIR, file);
      if (!existsSync(source)) {
        throw new Error(
          `Generated file missing: ${source}. Run docs sync:all (sync-data + sync-contracts) before building the public registry.`
        );
      }
      copyFileSync(source, join(outDir, file));
      console.log(`✓ Copied ${file}`);
    }
  }

  console.log(`\n✓ Registry built: ${registryJson.items.length} items`);
}

function resolveOutDir(): string {
  const eqArg = process.argv.find((a) => a.startsWith("--out-dir="));
  if (eqArg) return eqArg.split("=")[1];
  const idx = process.argv.indexOf("--out-dir");
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return OUTPUT_DIR;
}

buildRegistry(resolveOutDir(), process.argv.includes("--with-generated"));
