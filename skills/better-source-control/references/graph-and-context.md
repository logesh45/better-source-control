# Context and code graph

Start with a bounded lookup. These are independent examples; substitute real names.

```bash
better --json context --symbol login --limit 3
better --json context --file auth.ts --limit 3
better --json context --task "limit failed logins" --limit 3
```

A symbol can find its definition. A file search can also surface sessions claiming direct import neighbors. A task search can recover earlier attempts. Inspect matches and coordination hints separately: prior work can be reusable while its owner is still active.

## Trace an interface change

```bash
better graph status
better --json graph neighborhood --file auth.ts
better --json graph neighborhood --symbol login
better --json graph neighborhood --session <session-id>
```

Choose the most specific query. If the optional graph is missing or stale, arrange one refresh per repo, not one per worker. Scan changed sources with `better index scan`, then `better graph rebuild` and recheck status. A running daemon can maintain the index. If unavailable, inspect imports, definitions, tests and active claims directly. Never treat stale results as clearance.

Example: if view.tsx imports auth.ts, contact the session claiming view.tsx before changing login’s signature. Agree on the API, assign the affected test and verify both sides. This graph is advisory, not a complete call graph.

## Semantic indexing

Rust (.rs), Python (.py), JavaScript (.js .mjs .cjs .jsx), TypeScript (.ts .tsx), Go (.go), Java (.java), C# (.cs), C (.c .h), C++ (.cc .cpp .cxx .hpp .hh .hxx). Local import resolution is best effort. Go and C# record import text without local file targets. Other files still support path claims and checkpoints.
