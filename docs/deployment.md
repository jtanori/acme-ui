# Deployment — Railway

Railway runs the production container; **GitHub Actions is the only
orchestrator for build, verification and deployment**.

## Current environment

- **Railway project:** `acme-ui` (`ce1b0379-8d2e-4b6d-973c-aceb4fc9af9d`)
- **Service:** `acme-ui-docs` (`d4923d73-b4fc-4722-9356-f263becbbff6`)
- **Environment:** `production`
- **Public URL (until custom domain):** `https://acme-ui-docs-production.up.railway.app`
- **Health:** `/api/health`
- **Registry:** `/r/*.json` (e.g. `/r/button.json`)

Custom domain `ui.acme.dev` / SSL is deferred; until then use the Railway URL.

## Flow

1. PR: `ci.yml` runs `pnpm verify` and `pr-scope.yml` enforces the scope contract.
2. Merge to `main`: `ci.yml` runs again on `main`.
3. When `ci` completes successfully, `deploy.yml` (`workflow_run`) runs:
   - checks out the exact verified SHA;
   - installs dependencies;
   - builds the Docker image as a CI validation step;
   - deploys with `railway up --project ... --environment production --service acme-ui-docs --ci`;
   - waits for `/api/health` and `/r/button.json` on `DEPLOY_URL`.
4. Manual redeploy: dispatch the `deploy` workflow (`workflow_dispatch`).

## Required GitHub configuration

Repository **variables**:

| Variable | Value |
| --- | --- |
| `DEPLOY_ENABLED` | `true` |
| `DEPLOY_URL` | `https://acme-ui-docs-production.up.railway.app` |
| `RAILWAY_PROJECT_ID` | `ce1b0379-8d2e-4b6d-973c-aceb4fc9af9d` |

Repository **secret**:

| Secret | Purpose |
| --- | --- |
| `RAILWAY_TOKEN` | Railway project token for `acme-ui` |

`NPM_TOKEN`/changesets publishing is intentionally not part of the deploy
workflow; releases are a separate concern.

## Railway service configuration

- Builder: `DOCKERFILE` (`Dockerfile` at repo root)
- Start: `node apps/docs/server.js` (Next standalone)
- Domain target port: `3000`
- Service variables:
  - `PORT=3000`
  - `NEXT_PUBLIC_REGISTRY_URL=https://acme-ui-docs-production.up.railway.app`
  - `REGISTRY_URL=https://acme-ui-docs-production.up.railway.app`

`railway.json` still drives the Dockerfile builder/healthcheck. Railway warns
that legacy config-as-code (`railway.json`/`railway.toml`) is deprecated in
favor of `.railway/railway.ts` (existing files keep working until 2027-01-01);
migration can be done in a follow-up.

## Consumer check

From an empty project:

```bash
npx shadcn@latest add https://acme-ui-docs-production.up.railway.app/r/button.json
```

Or configure the registry alias:

```json
{
  "registries": {
    "@acme": {
      "url": "https://acme-ui-docs-production.up.railway.app/r/{name}.json"
    }
  }
}
```

Then:

```bash
npx shadcn@latest add @acme/button
```

## Stable local registry snapshot (pre-Railway / parallel development)

Do not point parallel consumer work at `pnpm dev`: its `predev`/sync mutates
generated files from the working tree. Build once from a pinned revision and
serve an immutable copy instead:

```bash
# In a pinned worktree/checkout:
git worktree add /tmp/acme-ui-<sha> <sha>
cd /tmp/acme-ui-<sha>
pnpm install --frozen-lockfile
pnpm --filter registry build
node scripts/serve-registry.mjs \
  --source packages/registry/dist/r \
  --out /tmp/acme-ui-registry-<sha> \
  --port 3100
```

`scripts/serve-registry.mjs` copies the JSON files into `--out` and serves only
that snapshot with CORS headers, so later repo edits do not interrupt pulls.
Point the consumer's `@acme` registry at `http://127.0.0.1:3100/r/{name}.json`.
Transitive dependencies are namespaced (`@acme/<name>`), so no local proxy is
needed.

To verify the consumer path automatically (install, typecheck, Vite build,
no-Next import scan, theme token coverage):

```bash
pnpm test:consumer
```

## Rollback / troubleshooting

- Inspect deployments: `railway deployment list --project ce1b0379-8d2e-4b6d-973c-aceb4fc9af9d --environment production --service acme-ui-docs --json`
- Build/runtime logs: `railway logs --service acme-ui-docs --build --lines 200` or without `--build` for runtime.
- Health check failures: check `DEPLOY_URL` and the service domain/port (must be 3000).
- Local Docker validation: `docker build --build-arg NEXT_PUBLIC_REGISTRY_URL=https://acme-ui-docs-production.up.railway.app -t acme-ui-docs .`
