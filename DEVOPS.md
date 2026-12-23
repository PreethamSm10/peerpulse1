# PeerPulse as a DevOps project

This document explains how PeerPulse is built, tested, packaged, deployed and monitored, and gives a script for presenting it.

## 1. One-line pitch

> PeerPulse is a campus help platform delivered through an automated pipeline: every change is linted, type-checked, tested, built, packaged into a container, health-checked and scanned before it can be released.

## 2. Architecture

```text
 Developer
    │  git push / pull request
    ▼
 GitHub repository ──────────────► GitHub Actions (CI/CD)
                                     │
        ┌────────────────────────────┼─────────────────────────────┐
        ▼                            ▼                             ▼
  1. Quality gates             2. Build                      3. Dependency audit
  lint · typecheck · tests     standalone server             known vulnerabilities
                               + smoke test                  (report only)
                                     │
                                     ▼
                         4. Container image
                         build → run → health check → scan
                                     │  (main branch only)
                                     ▼
                         GitHub Container Registry
                         ghcr.io/<owner>/<repo>:latest and :<commit>

 Runtime
 ┌──────────────────────────┐        ┌────────────────────────────────┐
 │ Browser (student)        │ ─────► │ PeerPulse app                  │
 └──────────────────────────┘        │ edge hosting or Docker container│
                                     └───────────────┬────────────────┘
                                                     ▼
                                     Lovable Cloud: Postgres, sign-in,
                                     row-level security, rule-enforcing
                                     database functions
```

## 3. DevOps practices and where to find them

| Practice | What it does here | File |
| --- | --- | --- |
| Version control | Every change is a commit; history is the audit trail | Git |
| Continuous integration | Lint, typecheck and tests on every push and pull request | `.github/workflows/ci.yml` |
| Automated testing | Unit tests for the business rules (claim rules, confirmation before counting, rate limit, recognition windows) | `src/test/` |
| Build automation | Reproducible build from a locked dependency file | `bun.lock`, `package.json` |
| Supply-chain safety | Locked installs, 24-hour delay on brand-new package versions, dependency audit, weekly update pull requests | `bunfig.toml`, `.github/dependabot.yml` |
| Containerization | Multi-stage image, non-root user, read-only filesystem, built-in health check | `Dockerfile`, `docker-compose.yml` |
| Continuous delivery | Image published to the registry from `main`, tagged with the commit | `ci.yml` (job `docker`) |
| Image scanning | Vulnerability report on the built image | `ci.yml` (Trivy step) |
| Infrastructure as code | Database schema and security rules are versioned migrations | `drizzle/migrations/` |
| Monitoring | Liveness endpoint used by Docker, CI and uptime monitors | `/api/public/health` |
| Secrets management | Private keys live in the platform's secret store, never in the repository | Project settings |
| Security by design | Row-level security, every write goes through a database function that checks the signed-in user | `drizzle/migrations/` |

## 4. Pipeline stages

| # | Job | Blocks release? | Steps |
| --- | --- | --- | --- |
| 1 | `quality` | Yes | Locked install → ESLint → strict typecheck → Vitest |
| 2 | `build` | Yes | Production build → start server → call health endpoint → upload artifact |
| 3 | `audit` | No (report) | `bun audit` for high-severity advisories |
| 4 | `docker` | Yes | Build image → run it → wait for `healthy` → Trivy scan → push to registry (main only) |

A newer push cancels an older run of the same branch, and each job has a time limit.

## 5. Environments

| Environment | How it runs | Purpose |
| --- | --- | --- |
| Local | `bun run dev` | Development with hot reload |
| Container | `docker compose up --build` | Production-like run on any machine |
| CI | GitHub Actions runner | Automated verification |
| Production | Lovable hosting (edge) at https://peerpulse1.lovable.app | Live app |

The same source builds for two targets: the hosted app runs on an edge runtime, and the container sets `NITRO_PRESET=node-server` to produce a plain Node server.

## 6. Container details

- **Three stages:** dependencies, build, runtime. The final image contains only the built output.
- **Non-root:** the process runs as the unprivileged `node` user.
- **Hardened in Compose:** read-only filesystem, `no-new-privileges`, automatic restart.
- **Health check:** Docker calls `/api/public/health` every 30 seconds and marks the container `healthy` or `unhealthy`.
- **Configuration:** the public backend address and publishable key come from `.env`. Private keys are not in the repository, so admin sign-up needs `ADMIN_PASSWORD` and the backend service key supplied as environment variables. Google and Lovable sign-in redirect to the hosted address, so use email sign-in in the container.

## 7. Monitoring and reliability

- `GET /api/public/health` returns `{"status":"ok","service":"peerpulse","time":"..."}`. Point any uptime monitor at `https://peerpulse1.lovable.app/api/public/health`.
- The database enforces the critical rules itself (atomic claim, five requests per hour, confirmation before counts), so a bug in the interface cannot break them.
- **Rollback:** revert the commit (the pipeline rebuilds), or run an earlier image tag: `docker run ghcr.io/<owner>/<repo>:<older-commit>`.

## 8. One-time setup

1. Connect the project to GitHub from the Lovable editor (GitHub button, top right). The pipeline starts on the next push.
2. In the GitHub repository, open **Settings → Branches** and add a rule for `main` that requires the checks `Lint, typecheck and test`, `Build` and `Container image`.
3. Optional: add a status badge to the README:
   `![CI](https://github.com/<owner>/<repo>/actions/workflows/ci.yml/badge.svg)`

## 9. Presentation script (about 8 minutes)

1. **Problem and app (1 min).** Open the live app, post a request, show the feed.
2. **Architecture (1 min).** Show the diagram in section 2.
3. **Pipeline (2 min).** Open the Actions tab, walk through the four jobs of a green run.
4. **Break it on purpose (2 min).** On a branch, change a rule in `src/lib/pulse-logic.ts` (for example let volunteers claim critical requests), push, open a pull request. The `quality` job fails on the unit test and the merge button is blocked. Revert and show it go green.
5. **Container (1 min).** Run `docker compose up --build`, then `docker ps` to show `(healthy)`, then `curl localhost:3000/api/public/health`.
6. **Security and reliability (1 min).** Show the non-root user and read-only filesystem in `docker-compose.yml`, the image scan output, and explain rollback by image tag.

## 10. Useful commands

```sh
bun run ci                                   # run all quality gates locally
docker compose up --build -d                 # start the container
docker ps                                    # see the health status
docker compose logs -f app                   # follow logs
docker compose down                          # stop
```
