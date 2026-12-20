# Planning & Architecture Deep-Dive Workflow

Use this workflow when planning a major feature, refactor, or migration inside an existing codebase.

## Recommended Skills
- `/grill-me`
- `/brainstorming`
- `/domain-modeling`
- `/improve-codebase-architecture`

## Steps

1. **Baseline Discovery**: Read existing `ARCHITECTURE.md`, `GLOSSARY.md`, `docs/adr/`, and relevant source modules.
2. **Scope Interrogation (`/grill-me`)**: Surface hidden coupling, backward-compatibility requirements, database migration risks, and rollback constraints.
3. **Explore 2-3 Approaches (`/brainstorming`)**: Compare trade-offs across complexity, performance, reversibility, and maintenance cost. Recommend one approach.
4. **Update Domain Model (`/domain-modeling`)**: Record new or changed domain terms in `GLOSSARY.md` and log irreversible architectural decisions as numbered ADRs under `docs/adr/`.
5. **Check Existing Seams (`/improve-codebase-architecture`)**: Identify shallow modules or tight coupling that should be deepened before layering new features on top.
6. **Sign Off**: Confirm the task breakdown, migration order, and test strategy before creating a feature branch.
