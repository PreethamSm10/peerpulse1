# PeerPulse

**From Need to Help, Just One Pulse Away.**

PeerPulse is a campus assistance web app. Students post requests for help, volunteers claim and complete them, both sides chat privately, and admins see campus-wide demand. Contributions count only after the requester confirms the help was received.

Live app: https://peerpulse1.lovable.app

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend and server | TanStack Start, React 19, TypeScript, Tailwind CSS 4 |
| Backend | Lovable Cloud (Postgres database, sign-in, row-level security) |
| Tests | Vitest, Testing Library |
| Quality gates | ESLint, Prettier, TypeScript strict mode |
| CI/CD | GitHub Actions |
| Containers | Docker (multi-stage), Docker Compose |
| Hosting | Edge deployment through Lovable, plus a portable container image |

## Quick start

```sh
bun install
bun run dev          # http://localhost:8080
```

## Quality checks

```sh
bun run lint         # code style and static analysis
bun run typecheck    # strict TypeScript
bun run test         # unit tests for the business rules
bun run ci           # all three, the same gates the pipeline runs
```

## Run in a container

```sh
docker compose up --build     # http://localhost:3000
curl http://localhost:3000/api/public/health
```

## DevOps

The pipeline, container design, security model, monitoring and a step-by-step presentation script are documented in [DEVOPS.md](./DEVOPS.md).

## Limitations

- PeerPulse is a student project and is not affiliated with any college.
- PeerPulse is not an emergency service. Critical requests are routed to campus support, not to volunteers.
- Campus emergency contacts have not been added yet.
- A real campus rollout would need institutional login, vetted volunteers and a data retention policy.
