---
name: better-source-control
description: Use when a repo contains .better/ or the user asks to install or use Better, coordinate parallel agents, find earlier Better work, checkpoint, compose, restore, sync, or bridge to Git.
---

# Better source control

Use the installed CLI. Follow repository policy. Git is optional unless the project requires it. Read only the linked reference needed for the current decision. Run commands from the repository root unless editing or testing in a workspace.

## Quick Start

Check `better --version` and `$HOME/.local/bin/better` before installing. If missing and authorized on macOS/Linux:

```bash
installer=$(mktemp) && curl -fsSL https://raw.githubusercontent.com/logesh45/better-source-control/main/install.sh -o "$installer" && bash "$installer"
export PATH="$HOME/.local/bin:$PATH"
better --version
```

Use the installer-selected release. Preserve TLS, checksums and shell startup files. On Windows see https://betterforagents.com/install/. Report blockers instead of building from source.

## Before editing

If there is no `.better/`, confirm the intended project root. Use `better init` for a new native project. To bring in an existing Git snapshot, follow [Git bridge](references/git-bridge.md). For a shared Better repo, follow [remote sync](references/remote-sync.md) instead of creating independent history.

```bash
better --json status
better --json context --task "limit login attempts" --file src/auth.ts --symbol login --limit 3
```

Substitute the actual intent. Omit unknown filters. Check matches, checkpoint IDs and coordination hints before writing:

- `reuse_or_inspect`: inspect the checkpoint or replacement before duplicating work. [History and recovery](references/history-and-recovery.md)
- `coordinate`, overlapping paths or nearby claims: agree on ownership and interfaces with the other agent or coordinator. No response? Report the conflict and take independent work.
- Shared symbol, API change or dependency warning: inspect direct neighbors. [Code graph and languages](references/graph-and-context.md)

An empty result is not proof of safety. Default status shows live coordination. For chronology use `better history log --limit 20`.

## Save your work

Each writer starts a separate session with narrow claims. For multiple workers, read [parallel coordination](references/coordination.md) before delegation.

```bash
better --json session start --task "limit login attempts" --owner agent:codex --file src/auth.ts
session="REPLACE_WITH_RETURNED_SESSION_ID"
better workspace create --session "$session"
# Edit and test in .better/workspaces/$session/; return to the root.
better --json workspace status --session "$session"
better --json checkpoint --session "$session" --workspace --message "Limit failed logins"
```

Replace placeholders with full returned IDs. Workspaces start at the accepted frontier, not local edits. Update claims before expanding scope. Run checks yourself; `--check` only records intent. For an intentional root edit, skip workspace creation, run `better changes --session "$session"` and omit `--workspace` when checkpointing.

Workers report session and checkpoint IDs, checks and risks, then stop writing. Do not accept a release or publish on your own.

## Integrate when authorized

The coordinator checks **all active sessions**, including unrelated ones. Stop on unexpected inputs. Compose worker checkpoints directly. Never replace them with a catch-all session. Review warnings even on success. See [coordination](references/coordination.md) for blockers and cleanup.

```bash
better --json status
better compose --json
better --json release propose --message "Limit login attempts"
# Review the proposal and verify tests before acceptance.
better --json release accept <release-id> --by <approver>
```

Acceptance can remove eligible workspaces, including ignored files. Protect secrets and local data first. Preview `better restore frontier --dry-run` before materializing accepted files. Report release ID, checks and remaining signals. Sync or publish only when authorized.

- [Optional Git bridge](references/git-bridge.md): import, `better --json import git --adopt-upstream`, export and parity.
- [Remote sync](references/remote-sync.md): setup, push, pull and restore.
- [History and recovery](references/history-and-recovery.md): stale sessions, restore, abandonment and requested CLI updates.

Preserved v0.1.2 must update before syncing with current remotes. Migrated schema-v2 repositories reject incompatible old binaries locally before network access. Never reset metadata to bypass this guard.
