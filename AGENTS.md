# AGENTS.md

Guidance for AI agents working in this repository.

## Repository status

This repository is currently a **scaffold** with no application source code. The only tracked file besides this document is `README.md` (title: `cursor`). There are no package manifests, Docker configs, CI workflows, or service entry points yet.

When application code is added, update the VM update script (via Cursor environment settings) and expand the sections below with concrete commands.

## Cursor Cloud specific instructions

### Services

| Service | Required | Notes |
|---------|----------|-------|
| *(none)* | — | No runnable services are defined in the repo yet. |

### Lint / test / build / run

Not applicable until dependencies and scripts are added (e.g. `package.json`, `Makefile`, or `docker-compose.yml`).

### Environment variables

None defined. Add `.env.example` when secrets or config are introduced.

### Gotchas

- Confirm you are on the correct branch and that the clone is complete before assuming the repo is empty.
- After adding a stack (Node, Python, etc.), document startup commands here and add the matching install step to the VM update script.
