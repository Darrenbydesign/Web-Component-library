---
status: accepted
---
# ICM workflow

[Implementation record](../../03_implementation/output/icm-workflow.md)

## Evidence

- Verified copies by hash before removing originals. Checked each original standards rule against the split guides.
- Checked local Markdown links and confirmed each stage has a root route, output directory and explicit check. New component requests start at discovery. Documentation fixes start at implementation and proceed to verification.
- Git diff whitespace checks passed. No library or site code changed.

## Limitations

Both installed Node runtimes failed during initialization before the optional site checks could run. Component tests and visual previews do not apply to this documentation change.

## Next action

User accepted the workflow on 2026-12-17 and requested review and merge into main.
