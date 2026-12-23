import { writeFileSync, mkdirSync, readFileSync } from "fs";
import { join } from "path";

const REGISTRY_DIR = join(import.meta.dirname, "..");
const OUTPUT_DIR = join(REGISTRY_DIR, "dist", "r");

interface RegistryItem {
  name: string;
  type: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{ path: string; type: string; target?: string }>;
  css?: Record<string, Record<string, string>>;
}

function buildRegistry(outDir: string = OUTPUT_DIR) {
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

  // Index
  writeFileSync(
    join(outDir, "index.json"),
    JSON.stringify(
      registryJson.items.map((i: RegistryItem) => ({
        name: i.name,
        type: i.type,
      })),
      null,
      2
    )
  );

  console.log(`\n✓ Registry built: ${registryJson.items.length} items`);
}

const outDir = process.argv.find((a) => a.startsWith("--out-dir="))
  ? process.argv.find((a) => a.startsWith("--out-dir="))!.split("=")[1]
  : OUTPUT_DIR;

buildRegistry(outDir);
