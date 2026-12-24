#!/usr/bin/env node
/**
 * ACME-UI — System audit against the real repository architecture.
 *
 * Source of truth:
 *  - packages/registry/registry.json (items + declared files)
 *  - packages/registry/contracts/*.md
 *  - apps/docs central demo indexes (components/demos/index.tsx, block-demos/index.tsx)
 *  - apps/docs/content/docs/** generated/versioned MDX
 *  - packages/tokens/globals.css + docs CSS integration
 *
 * Zero dependencies. Never edits source files. The JSON report is generated
 * (default scripts/audit-report.json, ignored by git; override with --out or
 * AUDIT_REPORT_PATH).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function usage() {
  console.log(`Usage: node scripts/audit-system.mjs [--out <path>]

Options:
  --out <path>   Write JSON report to <path> (default: scripts/audit-report.json
                 or AUDIT_REPORT_PATH). Use --out - to skip writing a file.
  --help         Show this help.`);
}

function parseArgs(argv) {
  let outArg = process.env.AUDIT_REPORT_PATH || null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) throw new Error('--out requires a path (or -)');
      outArg = argv[++i];
    } else if (arg.startsWith('--out=')) {
      outArg = arg.slice('--out='.length);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { outArg };
}

function relPath(...parts) {
  return path.join(...parts).split(path.sep).join('/');
}

function absPath(rel) {
  return path.join(ROOT, rel);
}

function readText(rel) {
  const file = absPath(rel);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf-8');
}

function fileExists(rel) {
  return fs.existsSync(absPath(rel));
}

const checks = [];
function addCheck(section, item, ok, details = '') {
  checks.push({ section, item, ok: Boolean(ok), details });
  return Boolean(ok);
}

function stripFrontmatter(content) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(content);
  if (!match) return null;
  return { frontmatter: match[1], body: content.slice(match[0].length) };
}

function checkMdx(rel) {
  const content = readText(rel);
  if (content === null) return { ok: false, reason: 'missing' };
  const parsed = stripFrontmatter(content);
  if (!parsed) return { ok: false, reason: 'missing frontmatter' };
  const hasTitle = /^title:\s*\S+/m.test(parsed.frontmatter);
  const hasDescription = /^description:\s*\S+/m.test(parsed.frontmatter);
  if (!hasTitle || !hasDescription) return { ok: false, reason: 'frontmatter needs title + description' };
  const meaningfulLines = parsed.body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^#{1,6}\s+/.test(line));
  if (meaningfulLines.length === 0) return { ok: false, reason: 'empty body' };
  return { ok: true, reason: `${meaningfulLines.length} content lines` };
}

function checkSourceFile(rel, kind, contractContent = '') {
  const content = readText(rel);
  if (content === null) return { ok: false, reason: 'missing' };
  if (!content.trim()) return { ok: false, reason: 'empty file' };

  const withoutComments = content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  if (!withoutComments) return { ok: false, reason: 'only comments' };

  const hasExport = /\bexport\b/.test(withoutComments);
  if (!hasExport) return { ok: false, reason: 'missing export' };

  const hasPlaceholder = /\b(TODO|FIXME)\b/.test(withoutComments);
  const hasImplementation = /\breturn\b|=>/.test(withoutComments);
  if (hasPlaceholder && !hasImplementation) {
    return { ok: false, reason: 'TODO/FIXME placeholder without implementation' };
  }

  if ((kind === 'ui' || kind === 'block') && /\bdata-slot\b/.test(contractContent) && !/data-slot=/.test(content)) {
    return { ok: false, reason: 'contract declares data-slot but source does not use data-slot=' };
  }

  return { ok: true, reason: `${content.split('\n').length} lines` };
}

function parseDemoMap(content, constName) {
  if (!content) return null;
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\{([\\s\\S]*?)\\n\\};`);
  const match = re.exec(content);
  if (!match) return null;
  const keys = new Set();
  const keyRe = /(?:^|\n)\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_-]+))\s*:/g;
  let m;
  while ((m = keyRe.exec(match[1])) !== null) {
    keys.add(m[1] || m[2] || m[3]);
  }
  return keys;
}

function registryItemFiles(item) {
  return (Array.isArray(item.files) ? item.files : [])
    .map((f) => (f && typeof f.path === 'string' ? f.path : null))
    .filter(Boolean);
}

function contractPathFor(name) {
  return relPath('packages', 'registry', 'contracts', `${name}.md`);
}

function printSection(title) {
  console.log(`\n${title}`);
  console.log('-'.repeat(Math.max(title.length, 80)));
}

function main() {
  let outArg;
  try {
    ({ outArg } = parseArgs(process.argv.slice(2)));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    usage();
    process.exit(1);
  }

  const report = {
    ui: {},
    blocks: {},
    other: {},
    docsPages: {},
    cssTokens: {},
  };

  console.log('\n🔍 ACME-UI SYSTEM AUDIT — real repository architecture');
  console.log('================================================================');

  // ---------------------------------------------------------------------------
  // Registry inventory (dynamic from registry.json)
  // ---------------------------------------------------------------------------
  printSection('📦 Registry inventory (packages/registry/registry.json)');
  let registry = null;
  const registryRaw = readText('packages/registry/registry.json');
  try {
    registry = registryRaw ? JSON.parse(registryRaw) : null;
  } catch (err) {
    addCheck('registry', 'registry.json parse', false, err.message);
  }
  const items = registry && Array.isArray(registry.items) ? registry.items : [];
  addCheck('registry', 'registry.json items', items.length > 0, `${items.length} items`);

  const uiItems = items.filter((item) => item.type === 'registry:ui');
  const blockItems = items.filter((item) => item.type === 'registry:block');
  const otherItems = items.filter((item) => !['registry:ui', 'registry:block'].includes(item.type));
  console.log(`  UI: ${uiItems.length} · Blocks: ${blockItems.length} · Other (theme/lib): ${otherItems.length} · Total: ${items.length}`);

  const uiDemosPath = 'apps/docs/components/demos/index.tsx';
  const blockDemosPath = 'apps/docs/components/block-demos/index.tsx';
  const uiDemosContent = readText(uiDemosPath);
  const blockDemosContent = readText(blockDemosPath);
  const uiDemoKeys = parseDemoMap(uiDemosContent, 'DEMOS');
  const blockDemoKeys = parseDemoMap(blockDemosContent, 'BLOCK_DEMOS');

  const uiDemoApiOk = Boolean(
    uiDemosContent
    && /export\s+function\s+ComponentDemo\b/.test(uiDemosContent)
    && /export\s+function\s+hasDemo\b/.test(uiDemosContent),
  );
  const blockDemoApiOk = Boolean(
    blockDemosContent
    && /export\s+function\s+BlockDemoContent\b/.test(blockDemosContent)
    && /export\s+function\s+hasBlockDemo\b/.test(blockDemosContent),
  );
  addCheck('demos', 'component demo index', uiDemoApiOk && Boolean(uiDemoKeys), `${uiDemoKeys ? uiDemoKeys.size : 0} keys`);
  addCheck('demos', 'block demo index', blockDemoApiOk && Boolean(blockDemoKeys), `${blockDemoKeys ? blockDemoKeys.size : 0} keys`);

  // ---------------------------------------------------------------------------
  // UI components
  // ---------------------------------------------------------------------------
  printSection('📦 UI components (from registry.json)');
  console.log('Component'.padEnd(18) + 'Source'.padEnd(18) + 'Contract'.padEnd(12) + 'MDX'.padEnd(14) + 'Demo'.padEnd(10) + 'Synced'.padEnd(10) + 'Status');
  for (const item of uiItems) {
    const name = item.name;
    const files = registryItemFiles(item);
    const contractRel = contractPathFor(name);
    const contractContent = readText(contractRel) || '';
    const mdxRel = relPath('apps/docs/content/docs/components', `${name}.mdx`);
    const syncedRel = relPath('apps/docs/components/ui', `${name}.tsx`);

    const sourceResults = files.map((fileRel) => {
      const rel = relPath('packages/registry', fileRel);
      const result = checkSourceFile(rel, 'ui', contractContent);
      addCheck('ui', `${name} source:${fileRel}`, result.ok, result.reason);
      return result;
    });
    const sourceOk = files.length > 0 && sourceResults.every((r) => r.ok);

    const contractOk = addCheck('ui', `${name} contract`, Boolean(contractContent), contractRel);
    const mdxResult = checkMdx(mdxRel);
    const mdxOk = addCheck('ui', `${name} mdx`, mdxResult.ok, mdxResult.reason);
    const demoOk = addCheck('ui', `${name} demo`, Boolean(uiDemoKeys && uiDemoKeys.has(name)), uiDemosPath);
    const syncedOk = addCheck('ui', `${name} synced`, fileExists(syncedRel), syncedRel);

    report.ui[name] = {
      files: files.map((f, i) => ({ path: f, ok: sourceResults[i].ok, reason: sourceResults[i].reason })),
      contract: contractOk,
      mdx: mdxOk,
      demo: demoOk,
      synced: syncedOk,
    };

    const complete = sourceOk && contractOk && mdxOk && demoOk && syncedOk;
    const fmt = (ok, label) => (ok ? `✅ ${label}` : `❌ ${label}`).padEnd(label.length > 12 ? 18 : 14);
    console.log(
      name.padEnd(18)
      + fmt(sourceOk, sourceOk ? 'OK' : 'FAIL')
      + fmt(contractOk, contractOk ? 'OK' : 'MISSING')
      + fmt(mdxOk, mdxOk ? 'OK' : 'FAIL')
      + fmt(demoOk, demoOk ? 'OK' : 'MISSING')
      + fmt(syncedOk, syncedOk ? 'OK' : 'MISSING')
      + (complete ? '🟢 COMPLETE' : '🔴 INCOMPLETE'),
    );
  }

  // ---------------------------------------------------------------------------
  // Blocks
  // ---------------------------------------------------------------------------
  printSection('🏗️  Blocks (from registry.json)');
  console.log('Block'.padEnd(18) + 'Files'.padEnd(16) + 'Contract'.padEnd(12) + 'MDX'.padEnd(14) + 'Demo'.padEnd(10) + 'Status');
  for (const item of blockItems) {
    const name = item.name;
    const files = registryItemFiles(item);
    const contractRel = contractPathFor(name);
    const contractContent = readText(contractRel) || '';
    const mdxRel = relPath('apps/docs/content/docs/blocks', `${name}.mdx`);

    const fileResults = files.map((fileRel) => {
      const rel = relPath('packages/registry', fileRel);
      const result = checkSourceFile(rel, 'block', contractContent);
      addCheck('blocks', `${name} file:${fileRel}`, result.ok, result.reason);
      return { path: fileRel, ...result };
    });
    const filesOk = files.length > 0 && fileResults.every((r) => r.ok);
    const contractOk = addCheck('blocks', `${name} contract`, Boolean(contractContent), contractRel);
    const mdxResult = checkMdx(mdxRel);
    const mdxOk = addCheck('blocks', `${name} mdx`, mdxResult.ok, mdxResult.reason);
    const demoOk = addCheck('blocks', `${name} demo`, Boolean(blockDemoKeys && blockDemoKeys.has(name)), blockDemosPath);

    report.blocks[name] = {
      files: fileResults,
      contract: contractOk,
      mdx: mdxOk,
      demo: demoOk,
    };

    const complete = filesOk && contractOk && mdxOk && demoOk;
    const fmt = (ok, label) => (ok ? `✅ ${label}` : `❌ ${label}`).padEnd(label.length > 12 ? 18 : 14);
    console.log(
      name.padEnd(18)
      + fmt(filesOk, filesOk ? `${files.length} OK` : 'FAIL')
      + fmt(contractOk, contractOk ? 'OK' : 'MISSING')
      + fmt(mdxOk, mdxOk ? 'OK' : 'FAIL')
      + fmt(demoOk, demoOk ? 'OK' : 'MISSING')
      + (complete ? '🟢 COMPLETE' : '🔴 INCOMPLETE'),
    );
  }

  // ---------------------------------------------------------------------------
  // Other registry items (theme/lib)
  // ---------------------------------------------------------------------------
  printSection('🧩 Other registry items (theme / lib)');
  for (const item of otherItems) {
    const files = registryItemFiles(item);
    for (const fileRel of files) {
      const rel = relPath('packages/registry', fileRel);
      const ok = addCheck('other', `${item.name} file:${fileRel}`, fileExists(rel), rel);
      console.log(`  ${ok ? '✓' : '✗'} ${item.name} → ${fileRel}`);
    }
    const contractOk = addCheck('other', `${item.name} contract`, fileExists(contractPathFor(item.name)), contractPathFor(item.name));
    report.other[item.name] = { files: files.map((f) => ({ path: f, ok: fileExists(relPath('packages/registry', f)) })), contract: contractOk };
  }

  // ---------------------------------------------------------------------------
  // Conceptual docs pages (dynamic from filesystem)
  // ---------------------------------------------------------------------------
  printSection('📚 Conceptual docs pages (apps/docs/content/docs/*.mdx, excluding index)');
  const docsDir = absPath('apps/docs/content/docs');
  const docsFiles = fs.existsSync(docsDir)
    ? fs.readdirSync(docsDir).filter((f) => f.endsWith('.mdx') && f !== 'index.mdx').sort()
    : [];
  addCheck('docs', 'conceptual pages present', docsFiles.length > 0, `${docsFiles.length} pages`);
  for (const file of docsFiles) {
    const rel = relPath('apps/docs/content/docs', file);
    const result = checkMdx(rel);
    const ok = addCheck('docs', `page:${file}`, result.ok, result.reason);
    report.docsPages[file] = { ok, reason: result.reason };
    console.log(`  ${ok ? '✓' : '✗'} ${file} — ${result.reason}`);
  }

  // ---------------------------------------------------------------------------
  // CSS / tokens integration (real checks affecting the score)
  // ---------------------------------------------------------------------------
  printSection('🎨 CSS / tokens integration');
  const globalsRel = 'apps/docs/app/globals.css';
  const tokensGenRel = 'apps/docs/app/tokens.generated.css';
  const tokensPkgRel = 'packages/tokens/globals.css';
  const globals = readText(globalsRel) || '';
  const tokensGen = readText(tokensGenRel) || '';
  const tokensPkg = readText(tokensPkgRel) || '';

  const cssChecks = [
    ['globals.css exists', Boolean(globals)],
    ['globals.css imports tailwindcss', /@import\s+["']tailwindcss["']/.test(globals)],
    ['globals.css imports tokens.generated.css', /tokens\.generated\.css/.test(globals)],
    ['tokens.generated.css exists with --primary', Boolean(tokensGen) && /--primary\s*:/.test(tokensGen)],
    ['tokens.generated.css has --z-tooltip', /--z-tooltip\s*:/.test(tokensGen)],
    ['packages/tokens/globals.css exists with --primary', Boolean(tokensPkg) && /--primary\s*:/.test(tokensPkg)],
    ['packages/tokens/globals.css has --z-tooltip', /--z-tooltip\s*:/.test(tokensPkg)],
    ['docs CSS keeps --color-fd-* compatibility aliases', /--color-fd-background\s*:\s*var\(--background\)/.test(globals)],
  ];
  for (const [label, ok] of cssChecks) {
    addCheck('css', label, ok);
    report.cssTokens[label] = Boolean(ok);
    console.log(`  ${ok ? '✓' : '✗'} ${label}`);
  }

  // ---------------------------------------------------------------------------
  // Summary + report
  // ---------------------------------------------------------------------------
  const passedChecks = checks.filter((c) => c.ok).length;
  const totalChecks = checks.length;
  const failedChecks = totalChecks - passedChecks;
  const score = totalChecks > 0 ? Math.floor((passedChecks / totalChecks) * 100) : 0;

  console.log('\n================================================================');
  console.log(`📊 RESULT: ${score}% (${passedChecks}/${totalChecks} checks passed, ${failedChecks} failed)`);
  if (failedChecks > 0) {
    console.log('\nFailures:');
    for (const check of checks.filter((c) => !c.ok)) {
      console.log(`  ✗ [${check.section}] ${check.item}${check.details ? ` — ${check.details}` : ''}`);
    }
  }
  console.log('================================================================\n');

  if (outArg !== '-') {
    const reportPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(ROOT, 'scripts/audit-report.json');
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    const payload = {
      generatedAt: new Date().toISOString(),
      score,
      passedChecks,
      totalChecks,
      failedChecks,
      checks,
      report,
    };
    fs.writeFileSync(reportPath, `${JSON.stringify(payload, null, 2)}\n`);
    console.log(`💾 Report written to ${path.relative(ROOT, reportPath) || reportPath}\n`);
  }

  process.exit(failedChecks > 0 ? 1 : 0);
}

main();
