## Context

The project has grown organically with accumulated technical debt in documentation. The README.md contains outdated startup instructions (references `src/server` npm install separately), several temporary/debug files exist from development, and there's a `docs/需求文档PRD.md` that covers product requirements but no structured internal technical documentation.

## Goals / Non-Goals

**Goals:**
- Accurate, tested startup instructions in README.md
- Clean project root without temporary artifacts
- Structured internal documentation for onboarding and reference

**Non-Goals:**
- Not a full redesign or refactoring
- Not creating external-facing marketing documentation
- Not documenting every line of code - focus on architecture and high-level design

## Decisions

### 1. README.md structure
Keep existing README structure but fix the "Quick Start" section to match actual package.json.

**Decision**: Single `npm install` at root, `npm run dev` for frontend, separate terminal for `cd src/server && npm run dev` for backend.

**Alternatives considered**:
- Monorepo with workspaces - over-engineered for current scale
- Combined dev script - loses ability to run frontend tests independently

### 2. Temporary file cleanup scope
Only delete files that are clearly temporary/debug artifacts, not any .ts file.

**Decision**: Delete files matching these patterns:
- `*.tgz` (npm artifacts)
- `test-*` / `debug-*` / `verify-*` (development scripts)
- Empty files / placeholders
- `.DS_Store` (system artifacts)

**Alternatives considered**:
- Keep all .ts files - rejected, too many clearly temporary scripts exist
- Delete all .ts in server root - too risky without reviewing each one

### 3. Internal documentation structure
Create `docs/` directory with markdown files covering technical documentation.

**Decision**: Structure:
```
docs/
├── README.md           # Documentation index
├── architecture.md     # System architecture and components
├── modules.md          # Module design and responsibilities
└── features.md         # Feature specifications
```

**Alternatives considered**:
- Single monolithic doc - harder to navigate
- Wiki format - requires additional tooling
- Separate internal-*.md files - less discoverable

## Risks / Trade-offs

- **Risk**: User may have custom scripts referencing deleted files
  - **Mitigation**: Document what files are deleted in commit message

- **Risk**: Documentation becomes stale over time
  - **Mitigation**: Keep docs focused on stable architecture, not implementation details

## Open Questions

- Should we add a documentation script to validate README startup instructions actually work?
