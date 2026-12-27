import { readFileSync, existsSync } from "fs";
import { join } from "path";

const REGISTRY_DIR = join(import.meta.dirname, "..");

interface RegistryItem {
  name: string;
  type: string;
  dependencies?: string[];
  registryDependencies?: string[];
  files: Array<{ path: string }>;
}

const REGISTRY_DEPENDENCY_PREFIX = "@acme/";

function dependencyName(dep: string): string {
  return dep.startsWith(REGISTRY_DEPENDENCY_PREFIX)
    ? dep.slice(REGISTRY_DEPENDENCY_PREFIX.length)
    : dep;
}

function validateRegistry() {
  const registryJson = JSON.parse(
    readFileSync(join(REGISTRY_DIR, "registry.json"), "utf-8")
  );

  const errors: string[] = [];
  const items = registryJson.items as RegistryItem[];
  const itemNames = new Set(items.map((i) => i.name));

  for (const item of items) {
    for (const file of item.files) {
      if (!existsSync(join(REGISTRY_DIR, file.path))) {
        errors.push(`${item.name}: file not found: ${file.path}`);
      }
    }

    for (const dep of item.registryDependencies ?? []) {
      if (!dep.startsWith(REGISTRY_DEPENDENCY_PREFIX)) {
        errors.push(`${item.name}: registryDependency must be namespaced as @acme/<name>: ${dep}`);
        continue;
      }
      const depName = dependencyName(dep);
      if (!itemNames.has(depName)) {
        errors.push(`${item.name}: registryDependency not found: ${dep}`);
      }
    }

    const validTypes = [
      "registry:ui",
      "registry:component",
      "registry:block",
      "registry:lib",
      "registry:hook",
      "registry:theme",
      "registry:page",
    ];
    if (!validTypes.includes(item.type)) {
      errors.push(`${item.name}: invalid type: ${item.type}`);
    }
  }

  // Check for circular dependencies
  const visited = new Set<string>();
  const recursionStack = new Set<string>();

  function hasCycle(name: string): boolean {
    if (recursionStack.has(name)) return true;
    if (visited.has(name)) return false;

    visited.add(name);
    recursionStack.add(name);

    const item = items.find((i) => i.name === name);
    for (const dep of item?.registryDependencies ?? []) {
      if (hasCycle(dependencyName(dep))) return true;
    }

    recursionStack.delete(name);
    return false;
  }

  for (const item of items) {
    if (hasCycle(item.name)) {
      errors.push(`Circular dependency detected involving: ${item.name}`);
    }
  }

  if (errors.length > 0) {
    console.error("Registry validation failed:\n");
    for (const error of errors) {
      console.error(`  ✗ ${error}`);
    }
    process.exit(1);
  }

  console.log(`✓ Registry valid: ${items.length} items, no circular deps`);
}

validateRegistry();
