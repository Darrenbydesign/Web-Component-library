# Component workflow

Follow the consumer need through a proposed contract, implementation and verified result. Enter at the first applicable stage using [AGENTS.md](AGENTS.md).

| Stage | Reads | Produces | Advance when |
| --- | --- | --- | --- |
| [01 Discovery](stages/01_discovery/CONTEXT.md) | Request | Brief | User confirms direction |
| [02 Design](stages/02_design/CONTEXT.md) | Confirmed need | Consumer markup and specification | User approves the contract |
| [03 Implementation](stages/03_implementation/CONTEXT.md) | Approved design or scoped fix | Changes and implementation record | Diff matches scope |
| [04 Verification](stages/04_verification/CONTEXT.md) | Diff and acceptance criteria | Evidence and verdict | User accepts |

[Shared guidance](_shared/CONTEXT.md) holds stable rules. Copy [templates](_templates/) into the applicable stage's output folder. Follow the [record schema](_meta/work-record-schema.md) to find status, including failed checks. Keep lasting rationale in [decisions](decisions/CONTEXT.md).

Product files live in [source](src/), [catalog](index.html), [tests](test/) and [documentation](docs/).
