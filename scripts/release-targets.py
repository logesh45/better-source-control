#!/usr/bin/env python3
"""Shared rustc-target mapping and v1 release-manifest JSON for packaging scripts."""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

TARGETS = (
    "aarch64-apple-darwin",
    "x86_64-apple-darwin",
    "aarch64-unknown-linux-gnu",
    "x86_64-unknown-linux-gnu",
    "x86_64-pc-windows-msvc",
    "aarch64-pc-windows-msvc",
)
ARTIFACT_FIELDS = ("target", "name", "file", "url", "sha256")


def target_from_archive(filename: str) -> str:
    rest = filename.removeprefix("better-")
    for target in TARGETS:
        if rest.endswith(f"-{target}.tar.gz"):
            return target
    raise SystemExit(f"unexpected release artifact: {filename}")


def artifact_sha(checksum_file: Path, wanted: str) -> str:
    for line in checksum_file.read_text().splitlines():
        if not line.strip():
            continue
        digest, sep, remainder = line.partition(" ")
        if not sep:
            continue
        listed = remainder.lstrip()
        if listed.startswith("*"):
            listed = listed[1:]
        name = listed.rsplit("/", 1)[-1]
        if listed == wanted or name == wanted:
            return digest
    raise SystemExit(1)


def format_manifest(version: str, artifacts: list[dict[str, str]]) -> str:
    lines = [
        "{",
        '  "schema_version": 1,',
        f'  "version": {json.dumps(version, ensure_ascii=False)},',
        '  "artifacts": [',
    ]
    encoded = []
    for artifact in artifacts:
        ordered = {key: artifact[key] for key in ARTIFACT_FIELDS}
        encoded.append(
            "    " + json.dumps(ordered, ensure_ascii=False, separators=(", ", ": "))
        )
    lines.append(",\n".join(encoded))
    lines.append("  ]")
    lines.append("}")
    return "\n".join(lines) + "\n"


def emit_manifest(artifact_dir: Path) -> str:
    checksum_file = artifact_dir / "SHA256SUMS"
    if not checksum_file.is_file():
        raise SystemExit(f"missing checksum file: {checksum_file}")
    version = os.environ.get("BETTER_VERSION", "")
    base_url = os.environ.get("BETTER_RELEASE_BASE_URL", "")
    artifacts: list[dict[str, str]] = []
    for path in sorted(p for p in artifact_dir.glob("better-*.tar.gz") if p.exists()):
        filename = path.name
        target = target_from_archive(filename)
        sha256 = artifact_sha(checksum_file, filename)
        url = filename
        if base_url:
            url = f"{base_url.rstrip('/')}/{filename}"
        artifacts.append(
            {
                "target": target,
                "name": filename,
                "file": filename,
                "url": url,
                "sha256": sha256,
            }
        )
    return format_manifest(version, artifacts)


def load_manifest(path: Path) -> dict:
    return json.loads(path.read_text())


def manifest_version(path: Path) -> str:
    version = load_manifest(path).get("version") or ""
    if not version:
        raise SystemExit("manifest is missing version")
    return version


def manifest_sha256(path: Path, target: str) -> str:
    for artifact in load_manifest(path).get("artifacts") or []:
        if artifact.get("target") != target:
            continue
        sha256 = artifact.get("sha256") or ""
        if sha256:
            return sha256
        break
    raise SystemExit(f"missing sha256 for {target}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)

    sub.add_parser("list-targets", help="print supported rustc targets, one per line")

    target_cmd = sub.add_parser(
        "target-from-archive", help="map a better-*.tar.gz filename to a rustc target"
    )
    target_cmd.add_argument("filename")

    emit_cmd = sub.add_parser(
        "emit-manifest", help="write installer-ready schema v1 JSON to stdout"
    )
    emit_cmd.add_argument("artifact_dir")

    version_cmd = sub.add_parser(
        "manifest-version", help="print the version field from a manifest"
    )
    version_cmd.add_argument("manifest")

    sha_cmd = sub.add_parser(
        "manifest-sha256", help="print the sha256 for one rustc target in a manifest"
    )
    sha_cmd.add_argument("manifest")
    sha_cmd.add_argument("target")

    args = parser.parse_args()
    if args.command == "list-targets":
        print("\n".join(TARGETS))
    elif args.command == "target-from-archive":
        print(target_from_archive(args.filename))
    elif args.command == "emit-manifest":
        sys.stdout.write(emit_manifest(Path(args.artifact_dir)))
    elif args.command == "manifest-version":
        print(manifest_version(Path(args.manifest)))
    elif args.command == "manifest-sha256":
        print(manifest_sha256(Path(args.manifest), args.target))
    else:
        raise SystemExit(f"unknown command: {args.command}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
