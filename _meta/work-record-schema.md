# Work records

Use a unique lowercase kebab-case ID per change, for example lw-menu-focus-return. Reuse it across stages. Copy the selected template to `stages/NN_name/output/<id>.md`. Link the preceding record or describe the direct request. Record dates for user decisions and reuse prior approval covering the same scope.

For status, scan matching records from the highest stage down. Ignore placeholders and superseded records. Read the latest active record's YAML status, next action and evidence. Report missing information explicitly. Historical records retain their original headings and verdicts.

Start with draft. Use awaiting-review for a pending user decision, approved for a confirmed brief or spec, implemented for a scoped diff, blocked for unresolved failures, and accepted for explicit final acceptance. Close a no-change brief as closed. On scope changes mark affected downstream records superseded and revisit the earliest affected stage.

For automated gates write `output/<id>/check.md` starting with **pass** or **fail: reason**. Isolating checks by ID prevents concurrent changes overwriting one another. A failure blocks advancement even if an older status says otherwise. Retest after correction. Record human decisions in the stage record.
