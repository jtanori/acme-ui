import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const REGISTRY_DIR = fileURLToPath(new URL("../dist/r", import.meta.url));
const REGISTRY_JSON = fileURLToPath(new URL("../registry.json", import.meta.url));
const SHADCN_VERSION = "4.24.1";
const SELECTED_ITEMS = [
  "theme-base",
  "button",
  "badge",
  "dialog",
  "sheet",
  "sidebar",
  "auth",
  "shell",
  "crud",
  "public-pages",
  "calendar",
  "combobox",
  "header",
  "navbar",
  "footer",
];

function serveRegistry(): Promise<{ url: string; close: () => void }> {
  return new Promise((resolve, reject) => {
    const server = createServer((req, res) => {
      if (!req.url) {
        res.statusCode = 404;
        res.end();
        return;
      }
      const fileName = decodeURIComponent(req.url.replace(/\?.*$/, "")).replace(/^\/+/, "");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.end();
        return;
      }
      if (!fileName.endsWith(".json") || fileName.includes("..") || fileName.includes("/")) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      try {
        const content = readFileSync(join(REGISTRY_DIR, fileName), "utf-8");
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(content);
      } catch {
        res.statusCode = 404;
        res.end("not found");
      }
    });
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      resolve({ url: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}

function run(command: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: "inherit",
      env: { ...process.env, CI: "1", npm_config_yes: "true" },
    });
    child.once("error", reject);
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} failed (code ${code}${signal ? `, signal ${signal}` : ""})`));
    });
  });
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function collectNpmDependencies(selected: string[]): string[] {
  const registry = JSON.parse(readFileSync(REGISTRY_JSON, "utf-8")) as {
    items: Array<{ name: string; dependencies?: string[]; registryDependencies?: string[] }>;
  };
  const byName = new Map(registry.items.map((item) => [item.name, item]));
  const deps = new Set<string>();
  const visited = new Set<string>();
  const visit = (name: string) => {
    if (visited.has(name)) return;
    visited.add(name);
    const item = byName.get(name);
    if (!item) throw new Error(`registry item not found: ${name}`);
    for (const dep of item.dependencies ?? []) deps.add(dep);
    for (const dep of item.registryDependencies ?? []) {
      visit(dep.startsWith("@acme/") ? dep.slice("@acme/".length) : dep);
    }
  };
  for (const name of selected) visit(name);
  return [...deps].sort();
}

function walkFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkFiles(full));
    else if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(entry.name)) files.push(full);
  }
  return files;
}

async function main() {
  console.log("🔧 Starting Vite/React consumer verification...\n");
  assert(existsSync(REGISTRY_DIR), `registry output missing: ${REGISTRY_DIR} (run pnpm build:registry first)`);

  const server = await serveRegistry();
  const tmpDir = mkdtempSync(join(tmpdir(), "acme-consumer-test-"));

  try {
    writeFileSync(
      join(tmpDir, "package.json"),
      JSON.stringify(
        {
          name: "acme-consumer-fixture",
          private: true,
          type: "module",
          scripts: { typecheck: "tsc --noEmit", build: "vite build" },
        },
        null,
        2
      )
    );

    console.log("Installing fixture toolchain...");
    await run("pnpm", ["add", "react", "react-dom"], tmpDir);
    await run(
      "pnpm",
      ["add", "-D", "vite", "@vitejs/plugin-react", "tailwindcss", "@tailwindcss/vite", "typescript@5.9.3", "@types/react", "@types/react-dom", "@types/node"],
      tmpDir
    );

    const componentsJson = {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: false,
      tsx: true,
      tailwind: { config: "", css: "app/globals.css", baseColor: "neutral", cssVariables: true },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks",
      },
      iconLibrary: "lucide",
      registries: { "@acme": { url: `${server.url}/{name}.json` } },
    };
    writeFileSync(join(tmpDir, "components.json"), JSON.stringify(componentsJson, null, 2));
    writeFileSync(
      join(tmpDir, "tsconfig.json"),
      JSON.stringify(
        {
          compilerOptions: {
            target: "ES2020",
            lib: ["ES2020", "DOM", "DOM.Iterable"],
            module: "ESNext",
            moduleResolution: "Bundler",
            jsx: "react-jsx",
            strict: true,
            paths: { "@/*": ["./*"] },
            skipLibCheck: true,
            noEmit: true,
          },
          include: ["*.ts", "*.tsx", "components/**/*.ts", "components/**/*.tsx", "lib/**/*.ts"],
        },
        null,
        2
      )
    );
    mkdirSync(join(tmpDir, "app"), { recursive: true });
    writeFileSync(join(tmpDir, "index.html"), '<!doctype html><html><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>');
    writeFileSync(
      join(tmpDir, "vite.config.ts"),
      `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
});
`
    );

    console.log(`Installing ACME registry items via shadcn@${SHADCN_VERSION}...`);
    await run("npx", ["--yes", `shadcn@${SHADCN_VERSION}`, "add", "--yes", "@acme/theme-base"], tmpDir);
    await run(
      "npx",
      [
        "--yes",
        `shadcn@${SHADCN_VERSION}`,
        "add",
        "--yes",
        ...SELECTED_ITEMS.filter((name) => name !== "theme-base").map((name) => `@acme/${name}`),
      ],
      tmpDir
    );

    const expectedFiles = [
      "app/globals.css",
      "lib/utils.ts",
      "components/ui/button.tsx",
      "components/ui/spinner.tsx",
      "components/ui/badge.tsx",
      "components/ui/dialog.tsx",
      "components/ui/sheet.tsx",
      "components/ui/sidebar.tsx",
      "components/ui/alert.tsx",
      "components/auth-block.tsx",
      "components/shell-layout.tsx",
      "components/app-sidebar.tsx",
      "components/site-header.tsx",
      "components/crud-block.tsx",
      "components/public-pages-block.tsx",
      "components/ui/calendar.tsx",
      "components/ui/combobox.tsx",
      "components/ui/input-group.tsx",
      "app/(app)/_components/header.tsx",
      "app/(marketing)/_components/navbar.tsx",
      "app/(marketing)/_components/footer.tsx",
    ];
    for (const file of expectedFiles) {
      assert(existsSync(join(tmpDir, file)), `${file} was not installed from the local registry`);
    }
    console.log("✓ registry items installed from local server");

    const npmDeps = collectNpmDependencies(SELECTED_ITEMS);
    if (npmDeps.length > 0) {
      console.log("Ensuring registry npm dependencies are installed...");
      await run("pnpm", ["add", ...npmDeps], tmpDir);
    }

    const installedFiles = walkFiles(tmpDir).filter((file) => !file.endsWith("vite.config.ts"));
    const nextImports: string[] = [];
    for (const file of installedFiles) {
      const source = readFileSync(file, "utf-8");
      if (/\bfrom\s+["']next\/|import\s*\(\s*["']next\/|require\s*\(\s*["']next\//.test(source)) {
        nextImports.push(relative(tmpDir, file));
      }
    }
    assert(nextImports.length === 0, `Next-coupled imports found in installed files: ${nextImports.join(", ")}`);
    const installedPackageJson = JSON.parse(readFileSync(join(tmpDir, "package.json"), "utf-8"));
    assert(!("next" in (installedPackageJson.dependencies ?? {})), "next must not be installed in the Vite fixture");
    console.log("✓ installed registry files are framework/router neutral (no next/* imports)");

    const themeCss = readFileSync(join(tmpDir, "app/globals.css"), "utf-8");
    const requiredTokens = [
      "--background",
      "--foreground",
      "--card",
      "--card-foreground",
      "--primary",
      "--primary-foreground",
      "--primary-soft-foreground",
      "--destructive-soft-foreground",
      "--success-soft-foreground",
      "--warning-soft-foreground",
      "--info-soft-foreground",
      "--scrim",
      "--sidebar",
      "--sidebar-foreground",
      "--z-modal",
      "--radius-xl",
    ];
    const missingTokens = requiredTokens.filter((token) => !new RegExp(`${token.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&")}\\s*:`).test(themeCss));
    assert(missingTokens.length === 0, `installed theme missing required tokens: ${missingTokens.join(", ")}`);
    console.log("✓ installed theme exposes required semantic tokens");

    const cssImport = themeCss.includes('@import "tailwindcss"') || themeCss.includes("@import 'tailwindcss'")
      ? '@import "../app/globals.css";\n'
      : '@import "tailwindcss";\n@import "../app/globals.css";\n';
    mkdirSync(join(tmpDir, "src"), { recursive: true });
    writeFileSync(join(tmpDir, "src/index.css"), cssImport);
    writeFileSync(
      join(tmpDir, "main.tsx"),
      `import { createRoot } from "react-dom/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AuthBlock } from "@/components/auth-block";
import { CrudPage } from "@/components/crud-block";
import { ShellLayout } from "@/components/shell-layout";
import { Calendar } from "@/components/ui/calendar";
import { Combobox } from "@/components/ui/combobox";
import "./src/index.css";

function App() {
  return (
    <ShellLayout activePath="/dashboard" pathname="/dashboard">
      <div className="grid gap-3 p-4">
        <div className="flex gap-2">
          <Button>Guardar</Button>
          <Badge variant="defaultSoft">AI</Badge>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button variant="outline">Abrir diálogo</Button></DialogTrigger>
          <DialogContent>
            <DialogTitle>Demo</DialogTitle>
            <DialogDescription>Demo de diálogo instalado desde el registry.</DialogDescription>
          </DialogContent>
        </Dialog>
        <Sheet>
          <SheetTrigger asChild><Button variant="outline">Abrir sheet</Button></SheetTrigger>
          <SheetContent><SheetTitle>Demo</SheetTitle></SheetContent>
        </Sheet>
        <AuthBlock onSubmit={() => {}} />
        <Calendar mode="single" selected={new Date(2026, 11, 27)} />
        <Combobox options={[{ value: "mx", label: "México" }]} />
        <CrudPage />
      </div>
    </ShellLayout>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
`
    );

    console.log("Running consumer typecheck...");
    await run("pnpm", ["exec", "tsc", "--noEmit"], tmpDir);
    console.log("✓ consumer typecheck passed");

    console.log("Running consumer Vite build...");
    await run("pnpm", ["exec", "vite", "build"], tmpDir);
    assert(existsSync(join(tmpDir, "dist", "index.html")), "Vite build did not produce dist/index.html");
    const cssFiles = existsSync(join(tmpDir, "dist", "assets"))
      ? readdirSync(join(tmpDir, "dist", "assets")).filter((file) => file.endsWith(".css"))
      : [];
    assert(cssFiles.length > 0, "Vite build did not emit a CSS bundle");
    assert(statSync(join(tmpDir, "dist", "assets", cssFiles[0])).size > 0, "Vite CSS bundle is empty");
    console.log("✓ consumer Vite build passed");

    console.log("\n✓ Consumer Vite/React verification passed");
  } finally {
    server.close();
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error("✗ Consumer verification failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
});
