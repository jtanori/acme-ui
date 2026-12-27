import { execSync } from "child_process";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "fs";
import { join } from "path";
import { createServer } from "http";
import { tmpdir } from "os";

const PORT = 8765;
const REGISTRY_DIR = join(process.cwd(), "dist", "r");

function serveRegistry() {
  return new Promise<{ close: () => void }>((resolve) => {
    const server = createServer((req, res) => {
      if (!req.url) {
        res.statusCode = 404;
        res.end();
        return;
      }
      const fileName = req.url.replace(/\?.*$/, "");
      const filePath = join(REGISTRY_DIR, fileName.slice(1));
      try {
        if (fileName === "/" || fileName === "") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ items: [] }));
          return;
        }
        const content = readFileSync(filePath, "utf-8");
        res.writeHead(200, {
          "Content-Type": "application/json; charset=utf-8",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(content);
      } catch {
        res.statusCode = 404;
        res.end("not found");
      }
    });
    server.listen(PORT, () => {
      resolve({
        close: () => server.close(),
      });
    });
  });
}

async function main() {
  console.log("🔧 Starting consumer E2E verification...\n");

  const server = await serveRegistry();
  const baseUrl = `http://localhost:${PORT}`;
  const tmpDir = mkdtempSync(join(tmpdir(), "acme-consumer-test-"));

  try {
    // Init project
    execSync(`cd ${tmpDir} && npm init -y`, { stdio: "pipe" });
    execSync(`cd ${tmpDir} && pnpm add -D tailwindcss @tailwindcss/postcss postcss autoprefixer`, { stdio: "pipe" });

    // components.json
    const componentsJson = {
      "$schema": "https://ui.shadcn.com/schema.json",
      "style": "new-york",
      "rsc": true,
      "tsx": true,
      "tailwind": { "config": "", "css": "app/globals.css", "baseColor": "neutral", "cssVariables": true },
      "aliases": { "components": "@/components", "utils": "@/lib/utils", "ui": "@/components/ui", "lib": "@/lib", "hooks": "@/hooks" },
      "iconLibrary": "lucide",
      "registries": {
        "@acme": { "url": `${baseUrl}/{name}.json` }
      }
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
            baseUrl: ".",
            paths: { "@/*": ["./*"] },
            skipLibCheck: true,
            noEmit: true,
          },
          include: ["**/*.ts", "**/*.tsx"],
        },
        null,
        2
      )
    );

    // Install theme-base
    console.log("Installing theme-base...");
    execSync(`cd ${tmpDir} && npx shadcn@latest add --yes @acme/theme-base`, { stdio: "inherit" });

    // Install button (drags utils + spinner)
    console.log("Installing button...");
    execSync(`cd ${tmpDir} && npx shadcn@latest add --yes @acme/button`, { stdio: "inherit" });

    // Verify button files exist
    const buttonPath = join(tmpDir, "components", "ui", "button.tsx");
    const spinnerPath = join(tmpDir, "components", "ui", "spinner.tsx");
    const utilsPath = join(tmpDir, "lib", "utils.ts");
    if (!exists(buttonPath)) throw new Error("button.tsx not installed");
    if (!exists(spinnerPath)) throw new Error("spinner.tsx not installed");
    if (!exists(utilsPath)) throw new Error("utils.ts not installed");
    console.log("✓ button + spinner + utils installed");

    // Install auth block (transitive dependencies must resolve through @acme/*)
    console.log("Installing auth block...");
    execSync(`cd ${tmpDir} && npx shadcn@latest add --yes @acme/auth`, { stdio: "inherit" });
    const authPath = join(tmpDir, "components", "auth-block.tsx");
    const authAlertPath = join(tmpDir, "components", "ui", "alert.tsx");
    if (!exists(authPath)) throw new Error("auth-block.tsx not installed");
    if (!exists(authAlertPath)) throw new Error("alert.tsx (auth transitive dependency) not installed");
    console.log("✓ auth + transitive dependencies installed");

    // Install dashboard block (drags full tree)
    console.log("Installing dashboard block...");
    execSync(`cd ${tmpDir} && npx shadcn@latest add --yes @acme/dashboard`, { stdio: "inherit" });
    console.log("✓ dashboard block installed");

    console.log("\n✓ Consumer E2E verification passed");
  } finally {
    server.close();
    rmSync(tmpDir, { recursive: true, force: true });
  }
}

function exists(path: string): boolean {
  try {
    require("fs").statSync(path);
    return true;
  } catch {
    return false;
  }
}

main().catch((err) => {
  console.error("✗ Consumer E2E verification failed:", err.message);
  process.exit(1);
});
