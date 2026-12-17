# Design principles

- Start with semantic HTML and existing tokens. Add a custom element only for a recurring, product-independent responsibility with a stable contract and value beyond that baseline.
- Keep meaningful content, native attributes, and actions consumer-owned in light DOM where practical. Use slots for content, native names for native behavior, constrained properties for capabilities or modes, and tokens for continuous visual choices.
- Let the host own the component box. Add internal elements only for responsibilities the host cannot fulfill. Parents coordinate group layout and relationships; children retain their actions and local state. Subcomponents need recurring responsibilities beyond placement.
