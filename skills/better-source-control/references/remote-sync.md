## Remote

These are separate operations. Inspect status and protect local work before pulling. Never use destructive replacement to resolve a conflict automatically.

```bash
better remote status
better sync pull
better sync push
```

For a new remote repository: `better remote init local --url <remote-url>`. For another checkout of an existing remote, initialize Better and reuse the source repository's `repo_id` from `.better/remotes/<name>.toml`:

```bash
better init
better remote init local --url <remote-url> --repo-id <source-repo-id>
better sync pull
better restore frontier --dry-run
better restore frontier
```

Do not omit `--repo-id` when joining an existing repository. Pull imports stored state; restore materializes its accepted frontier. Configure authentication with `--credential-env <ENV_VAR>` when required; never commit bearer credentials. Self-hosting setup: https://betterforagents.com/remote/.
If push says `remote frontier advanced; pull first`, pull and inspect status; do not force-push.
First/high-history pushes can still upload many reachable objects. Sync uses bounded missing-object negotiation, separate object upload, progress output, and metadata deltas when the remote supports them.
