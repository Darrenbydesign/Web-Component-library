# Workspace conventions

Use AGENTS.md for entry and CONTEXT.md for maps and stage contracts. Name stages NN_kebab-name and guidance files in lowercase kebab-case. Preserve existing product filenames and package paths. On case-insensitive systems move an existing lowercase context file to a distinct path before creating CONTEXT.md.

Keep shared rules in [_shared](../_shared/CONTEXT.md). Use a stage's references folder only for guidance exclusive to that stage. Link the rule from other stages. Keep blank starters in [_templates](../_templates/) and follow the [record schema](work-record-schema.md).

From the repository root run `python -I _tools/links.py` after routing changes. The [checker](../_tools/links.py) comes from [ICM Architect](https://github.com/RinDig/icm-architect/blob/main/scripts/links.py) under its [MIT license](../_tools/ICM-LICENSE.txt). Also inspect case, anchors, and the staged diff. Walk one new component, one fix and one standalone review from [entry](../AGENTS.md).
