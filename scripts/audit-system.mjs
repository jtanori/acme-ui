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
import { execFileSync } from 'node:child_process';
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
  const envOut = process.env.AUDIT_REPORT_PATH;
  let outArg = envOut && envOut.trim() ? envOut : null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      usage();
      process.exit(0);
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) throw new Error('--out requires a path (or -)');
      const value = argv[++i];
      if (!value) throw new Error('--out requires a non-empty path (or -)');
      outArg = value;
    } else if (arg.startsWith('--out=')) {
      const value = arg.slice('--out='.length);
      if (!value) throw new Error('--out requires a non-empty path (or -)');
      outArg = value;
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

function isRegularFile(rel) {
  try {
    return fs.statSync(absPath(rel)).isFile();
  } catch {
    return false;
  }
}

function readText(rel) {
  if (!isRegularFile(rel)) return null;
  try {
    return fs.readFileSync(absPath(rel), 'utf-8');
  } catch {
    return null;
  }
}

function fileExists(rel) {
  return isRegularFile(rel);
}

function stripJsComments(content) {
  return content
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function isTrackedByGit(abs) {
  const rel = path.relative(ROOT, abs);
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return false;
  try {
    execFileSync('git', ['ls-files', '--error-unmatch', '--', rel], { cwd: ROOT, stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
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

  const withoutComments = stripJsComments(content).trim();
  if (!withoutComments) return { ok: false, reason: 'only comments' };

  const hasExport = /\bexport\b/.test(withoutComments);
  if (!hasExport) return { ok: false, reason: 'missing export' };

  if (/\b(TODO|FIXME)\b/.test(withoutComments)) {
    return { ok: false, reason: 'TODO/FIXME placeholder in implementation' };
  }

  if ((kind === 'ui' || kind === 'block') && /\bdata-slot\b/.test(contractContent) && !/data-slot=/.test(content)) {
    return { ok: false, reason: 'contract declares data-slot but source does not use data-slot=' };
  }

  return { ok: true, reason: `${content.split('\n').length} lines` };
}

function parseDemoMap(content, constName) {
  if (!content) return null;
  const clean = stripJsComments(content);
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\{([\\s\\S]*?)\\n\\};`);
  const match = re.exec(clean);
  if (!match) return null;
  const keys = new Set();
  const keyRe = /(?:^|\n)\s*(?:"([^"]+)"|'([^']+)'|([A-Za-z0-9_-]+))\s*:/g;
  let m;
  while ((m = keyRe.exec(match[1])) !== null) {
    keys.add(m[1] || m[2] || m[3]);
  }
  return keys;
}

function collectFiles(dirRel, extensions) {
  const rootAbs = absPath(dirRel);
  if (!fs.existsSync(rootAbs) || !fs.statSync(rootAbs).isDirectory()) return [];
  const out = [];
  const walk = (dirAbs, prefix) => {
    for (const entry of fs.readdirSync(dirAbs, { withFileTypes: true })) {
      const entryAbs = path.join(dirAbs, entry.name);
      const entryRel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(entryAbs, entryRel);
      else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) out.push(relPath(dirRel, entryRel));
    }
  };
  walk(rootAbs, '');
  return out;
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

  let reportPath = null;
  if (outArg !== '-') {
    reportPath = outArg ? path.resolve(process.cwd(), outArg) : path.join(ROOT, 'scripts/audit-report.json');
    if (fs.existsSync(reportPath)) {
      const stat = fs.statSync(reportPath);
      if (!stat.isFile()) {
        console.error(`Error: report path is not a regular file: ${reportPath}`);
        process.exit(1);
      }
      if (isTrackedByGit(reportPath)) {
        console.error(`Error: refusing to overwrite a git-tracked file with the audit report: ${path.relative(ROOT, reportPath)}`);
        process.exit(1);
      }
    }
  }

  const report = {
    ui: {},
    blocks: {},
    other: {},
    docsPages: {},
    cssTokens: {},
    consumerZero: {},
    deploy: {},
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
    const declaredFilesOk = addCheck('ui', `${name} declared files`, files.length > 0, `${files.length} path(s)`);
    const sourceOk = declaredFilesOk && files.length > 0 && sourceResults.every((r) => r.ok);

    const contractOk = addCheck('ui', `${name} contract`, Boolean(contractContent), contractRel);
    const mdxResult = checkMdx(mdxRel);
    const mdxOk = addCheck('ui', `${name} mdx`, mdxResult.ok, mdxResult.reason);
    const demoOk = addCheck('ui', `${name} demo`, Boolean(uiDemoKeys && uiDemoKeys.has(name)), uiDemosPath);
    const syncedOk = addCheck('ui', `${name} synced`, fileExists(syncedRel), syncedRel);

    report.ui[name] = {
      declaredFiles: declaredFilesOk,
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
    const declaredFilesOk = addCheck('blocks', `${name} declared files`, files.length > 0, `${files.length} path(s)`);
    const filesOk = declaredFilesOk && files.length > 0 && fileResults.every((r) => r.ok);
    const contractOk = addCheck('blocks', `${name} contract`, Boolean(contractContent), contractRel);
    const mdxResult = checkMdx(mdxRel);
    const mdxOk = addCheck('blocks', `${name} mdx`, mdxResult.ok, mdxResult.reason);
    const demoOk = addCheck('blocks', `${name} demo`, Boolean(blockDemoKeys && blockDemoKeys.has(name)), blockDemosPath);

    report.blocks[name] = {
      declaredFiles: declaredFilesOk,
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
  // Consumer-zero import boundary
  // ---------------------------------------------------------------------------
  printSection('🔒 Consumer-zero import hygiene (docs components/app)');
  const consumerFiles = [
    ...collectFiles('apps/docs/components', ['.ts', '.tsx', '.js', '.jsx']),
    ...collectFiles('apps/docs/app', ['.ts', '.tsx', '.js', '.jsx']),
  ];
  const illegalRegistryImports = [];
  for (const rel of consumerFiles) {
    const content = readText(rel) || '';
    if (content.includes('packages/registry')) illegalRegistryImports.push(rel);
  }
  const consumerZeroOk = addCheck(
    'consumer-zero',
    'docs components/app do not reference packages/registry',
    illegalRegistryImports.length === 0,
    illegalRegistryImports.length > 0 ? illegalRegistryImports.join(', ') : `${consumerFiles.length} files scanned`,
  );
  report.consumerZero = { scanned: consumerFiles.length, illegalImports: illegalRegistryImports, ok: consumerZeroOk };
  console.log(`  ${consumerZeroOk ? '✓' : '✗'} ${consumerFiles.length} files scanned; illegal registry references: ${illegalRegistryImports.length}`);
  for (const rel of illegalRegistryImports) console.log(`    - ${rel}`);

  // ---------------------------------------------------------------------------
  // Deployment / health prerequisites
  // ---------------------------------------------------------------------------
  printSection('🚀 Deployment / health prerequisites');
  const railwayRaw = readText('railway.json');
  let railwayParses = false;
  try {
    railwayParses = Boolean(railwayRaw && JSON.parse(railwayRaw));
  } catch {
    railwayParses = false;
  }
  const deployChecks = [
    ['Dockerfile present', fileExists('Dockerfile')],
    ['railway.json present and valid JSON', Boolean(railwayRaw) && railwayParses],
    ['/api/health route present', fileExists('apps/docs/app/api/health/route.ts')],
    ['docs-sync script present', fileExists('apps/docs/scripts/docs-sync.ts')],
  ];
  for (const [label, ok] of deployChecks) {
    addCheck('deploy', label, ok);
    report.deploy[label] = Boolean(ok);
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

  if (reportPath) {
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
