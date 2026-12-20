# Contributing to Buildkre AI Developer Stack

## Core Rules
1. **Verify Before Adding**: Never add a repository, skill slug, or CLI command without verifying that it exists, reading its `SKILL.md` / README, and checking its license.
2. **No Fake Copies**: Third-party Agent Skills must be installed from their official upstream repositories. Only custom Buildkre skills live as `SKILL.md` files under `skills/`.
3. **Keep Types Separate**:
   - Agent Skills -> `catalog/skills.json`
   - CLI Scanners, Linters, Frameworks, Libraries -> `catalog/tools.json` and `tools/`
   - MCP Servers -> `catalog/mcp-servers.json` and `mcp/`
4. **Preserve Licensing & Attribution**: Update `THIRD_PARTY_NOTICES.md` whenever adding a new upstream reference.
5. **Test Everything**: Run `./scripts/verify.sh` and `./tests/run_tests.sh` before opening a pull request.

## Pull Request Checklist
- [ ] All JSON catalogs validate cleanly (`./scripts/verify.sh`).
- [ ] Custom `SKILL.md` files include valid YAML frontmatter (`name` and `description`).
- [ ] Bash scripts remain compatible with macOS default Bash 3.2+ (`bash -n` passes).
- [ ] Security tools and CI workflows never auto-suppress findings or claim guaranteed security.
- [ ] `./tests/run_tests.sh` passes with zero failures.
