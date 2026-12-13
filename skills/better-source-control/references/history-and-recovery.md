# History and recovery

Default `better --json status` is live coordination. Use `--all --limit <n>` with `pagination.sessions.next_after` for historical session inventory; use `better history log --limit <n>` for chronology. `coordination_clear` still requires `better compose` before release.

Follow replacement links and inspect checkpoint messages, ownership and release membership. Use a disposable checkout with the same Better history to inspect code safely. A dry run alone does not show the saved code.

## Inspect and Restore

```bash
better history log --limit 20
better restore checkpoint <checkpoint-id> --dry-run
better restore release <release-id> --dry-run
better restore frontier --dry-run
```

Use full returned IDs, not invented short names. A dry-run reports planned filesystem changes, not checkpoint source contents or test results. Inspect saved code in a safe checkout before deciding to reuse it. Actual restore omits `--dry-run` and changes files in the current checkout; protect unrelated edits first. Absent paths are preserved by default. Use `--delete-absent` only for intentional removal and `--force` only after reviewing why protection blocked the restore. Never repair state by editing SQLite or object files directly.

## Session Cleanup

```bash
better session abandon <session-id> --reason "discarded approach"
```

Use `abandon` when work is intentionally discarded. Use `supersede` when a checkpointed replacement owns the work, and use `refresh` when continuing stale work from the current frontier. Abandonment releases active claims but preserves the session, checkpoints, operation history, workspace, files, and stored objects for inspection. It does not delete a workspace or files, and `missing_claimed_path` remains strict for active sessions. Syncing abandoned sessions requires Better v0.1.0 or later on both peers.

```bash
better session refresh <stale-session-id>
better session supersede <old-session-id> --by <checkpointed-replacement-id>
```

These are alternatives. Refresh starts a new session; inspect prior work and reapply intended changes in the new workspace. Do not assume files were carried over. Only change sessions you control or have permission to manage.

## Optional Distribution Update

`better update` is distribution plumbing, not a source-control workflow step. Use it only when the installed Better binary itself needs updating. For curl-installed binaries:

```bash
better update --check
better update --dry-run
better update
```

Homebrew users should run `brew upgrade better`.

Managed daemon handoff during `better update` is automatic when Better can classify the repository daemon as managed. `better update --check`, `better update --dry-run`, and `better --version` do no daemon lifecycle work. The first upgrade from legacy `v0.1.2` may fail closed and emit an exact `better daemon run` recovery command.
