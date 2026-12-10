# Better Source Control

**A complete source-control system built for coding agents.**

Website: https://betterforagents.com/

Better replaces branches and pull requests as the native coordination model for agent work. Import an existing Git repo, point your agent to the Better skill, let agents work through sessions and checkpoints, then export back to Git when you are ready.

Git stays useful as the migration and publishing bridge.

## Start here

Humans should read these pages in order:

- [Install](https://betterforagents.com/install/): curl, PowerShell, or Homebrew.
- [Skill](https://betterforagents.com/skill/): the canonical agent work loop is the Better skill at `skills/better-source-control/SKILL.md`.
- [Human guide](docs/human-guide.md): install, review, remotes, and SeaweedFS/S3.
- [Remote](https://betterforagents.com/remote/): self-host `better-remote` today.

Agents should follow the skill (and repo `AGENTS.md` when present). A short markdown pointer is [docs/agent-guide.md](docs/agent-guide.md). Do not look for a third abridged agent loop.

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/logesh45/better-source-control/main/install.sh | bash
```

The installer places `better` and `better-remote` in `$HOME/.local/bin` by default. If that directory is not on your `PATH`, the installer prints the export command. It does not modify your shell startup files.

On Windows, use the PowerShell installer:

```powershell
irm https://raw.githubusercontent.com/logesh45/better-source-control/main/install.ps1 | iex
```

Homebrew (Unix):

```bash
brew tap logesh45/better-source-control https://github.com/logesh45/better-source-control
brew install logesh45/better-source-control/better
```

Current stable release: **v0.6.1**. Then:

```bash
better init
better import git
npx skills add logesh45/better-source-control
```

Checksums, provenance, updates, Docker Compose, and SeaweedFS/S3 self-hosting live in the [human guide](docs/human-guide.md) and [docker/README.md](docker/README.md).

## Status

Better v0.6.1 is the current stable release. Self-hosted `better-remote` can use filesystem storage or an S3-compatible object store, with Compose examples for local SeaweedFS and external S3. The hosted remote service is still forthcoming.

## Report Issues

Please report bugs, confusing workflows, and release/install problems through GitHub Issues:

```text
https://github.com/logesh45/better-source-control/issues
```

## License

Better is dual-licensed under MIT OR Apache-2.0.
