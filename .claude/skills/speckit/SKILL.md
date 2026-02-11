---
name: speckit
description: Manage project specifications — constitution, feature specs, and spec↔code coverage auditing
user_invocable: true
triggers:
  - /speckit
  - spec
  - specs
  - specification
  - coverage
  - constitution
  - audit specs
  - feature spec
---

# Speckit — Project Specification Manager

Speckit maintains a living specification layer for the JobBoard project. It defines **what the system does** (feature specs) and **how it's built** (constitution), ensuring every feature is both specified and implemented.

## Structure

- `references/constitution.md` — Project identity, stack, architecture, conventions, constraints
- `references/specs/` — One spec per feature area, mapping behavior to implementation files
- `scripts/audit.sh` — Automated spec↔code coverage checker

## Workflows

### Audit Coverage

When asked to check coverage, verify specs, or audit:

1. Run `bash .claude/skills/speckit/scripts/audit.sh` from the project root
2. Review the output for:
   - **Specified + Implemented**: Files that appear in specs and exist on disk (good)
   - **Implemented but Unspecified**: Code files that exist but aren't referenced in any spec (gap)
   - **Specified but Missing**: Files referenced in specs but not found on disk (stale spec)
3. Report findings and suggest fixes

### Add or Update a Spec

When a feature is added or changed:

1. Identify which spec file in `references/specs/` covers the feature area
2. Update the spec to reflect the new behavior, endpoints, components, or files
3. If the feature doesn't fit an existing spec, create a new spec file following the standard format
4. Re-run the audit to confirm coverage

### Review Constitution

When asked about the project's stack, architecture, or conventions:

1. Read `references/constitution.md`
2. Answer based on the documented decisions
3. If the constitution is out of date, update it

## Spec File Format

Each spec in `references/specs/` follows this structure:

```markdown
# Feature Name

Brief description of the feature area.

## Behavior

What the feature does from the user's perspective.

## API Endpoints (if applicable)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| ...    | ...  | ...  | ...         |

## Implementation Files

- `path/to/file.ts` — What this file does

## Status

Implemented | Partial | Planned
```
