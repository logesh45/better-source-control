# Coordinating parallel writers

1. Give each worker a task, owner, disjoint paths and checks. A directory overlaps its descendants. Agree on shared interfaces before starting. Give shared files one owner.
2. Each worker checks context and starts its own session. Recheck status after claims land. Use separate workspaces, not concurrent writes to the same checkout.
3. Run `better session update "$session" --file path/to/file` when intent changes. Verify the full claim set afterward. Unclaimed extras are omitted. Check every claimed path before checkpointing.
4. Report the exact session and checkpoint IDs, affected interfaces and checks. Stop all writers before acceptance. The coordinator compares expected IDs against compose inputs; `coordination_clear` alone is not release readiness.

## Respond to signals

- File or symbol overlap: agree on one owner, reconcile, or supersede with checkpointed replacement work. Do not discard unrelated sessions.
- Dependency risk or neighbor claim: verify the contract with both owners and test the integration. A warning under default policy can be blocking under local policy.
- Stale session: inspect and refresh; see [history](history-and-recovery.md). Missing checkpoint: have the owner checkpoint in the correct workspace.
- Broad integration provenance risk: use direct worker inputs and narrowly scoped glue changes. Do not bypass policy to get a green result.

By default, `workspace_cleanup = "on_release_accept"` reclaims a clean, exact-pinned workspace after local release acceptance. Stop writing before acceptance. Uncheckpointed source changes and unverifiable state are preserved; ignored files are removed with an otherwise eligible workspace, so keep valuable `.env`-style files outside the workspace. Set top-level `workspace_cleanup = "off"` in `.better/policy.toml` to opt out. Use `better workspace gc --dry-run` to preview cleanup, `better workspace gc` to reclaim eligible workspaces or retry residue, and `better doctor` to inspect remaining cleanup issues.

In a fresh workspace-only repository, the main checkout may still lack the newly accepted files. If restore reports uncheckpointed changes, review `better restore frontier --dry-run` and the checkout first. Only when the accepted frontier is the intended state and no unrelated edits need preserving, use `better restore frontier --force`.
