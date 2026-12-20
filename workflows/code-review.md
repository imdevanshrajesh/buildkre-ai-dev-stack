# Workflow D: Code Review

Use this workflow before merging feature branches or pull requests.

## Recommended Skills & Tools
- Skills: `/code-review`, `/improve-codebase-architecture`
- Tools: `ESLint`, `Prettier`, `Semgrep`, `Betterleaks`, `Playwright`

## Review Dimensions

1. **Correctness & Spec Compliance**: Does the diff satisfy the originating spec/issue and handle edge cases?
2. **Security**: Input validation, auth/authz boundaries, Supabase RLS, secret exposure, XSS/SQLi/SSRF surfaces.
3. **Performance**: Unnecessary client bundles, N+1 queries, missing database indexes, unoptimized images/renders.
4. **Maintainability**: Naming clarity, dead code, type safety (no unjustified `any` or type casts), adherence to repo conventions.
5. **Architecture**: Module boundaries, separation of concerns, avoidance of circular dependencies or leaky abstractions.
6. **Error Handling**: Explicit handling of network/DB/validation failures, actionable error states, no swallowed exceptions.
7. **Testing Coverage**: Meaningful tests at the right seam, regression tests for bug fixes, passing CI suite.

## Required Report Format

Produce a structured review grouped by severity:

| Severity | Meaning | Merge Policy |
| :--- | :--- | :--- |
| **Critical** | Security vulnerability, data loss, broken auth/RLS, or crash | **Block merge** |
| **High** | Functional bug, missing validation, severe perf regression | **Block merge** |
| **Medium** | Maintainability issue, weak error handling, missing edge-case test | Fix before merge or track with issue |
| **Low** | Minor style/clarity polish or optional refactor | Non-blocking |

For each finding, record: **Severity**, **File & Line**, **Issue**, **Evidence**, and **Concrete Fix**.
