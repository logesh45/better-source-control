FROM ubuntu:26.04@sha256:f144425ff09be612d6d9ad965196e9cdc23dae1f42110a8a11a3e9a8198759f7 AS fetch

ARG BETTER_VERSION=0.6.0
ARG BETTER_TARGET
ARG BETTER_RELEASE_BASE_URL=https://github.com/logesh45/better-source-control/releases/download
ARG TARGETARCH

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates curl tar \
  && rm -rf /var/lib/apt/lists/*

RUN target="${BETTER_TARGET:-}" \
  && if [ -z "$target" ]; then \
    case "${TARGETARCH:-}" in \
      amd64) target="x86_64-unknown-linux-gnu" ;; \
      arm64) target="aarch64-unknown-linux-gnu" ;; \
      *) echo "unsupported Docker build architecture: ${TARGETARCH:-unknown}; set BETTER_TARGET" >&2; exit 1 ;; \
    esac; \
  fi \
  && artifact="better-${BETTER_VERSION}-${target}.tar.gz" \
  && release_url="${BETTER_RELEASE_BASE_URL}/v${BETTER_VERSION}" \
  && curl -fsSL "${release_url}/${artifact}" -o "/tmp/${artifact}" \
  && curl -fsSL "${release_url}/SHA256SUMS" -o /tmp/SHA256SUMS \
  && grep "  ${artifact}$" /tmp/SHA256SUMS > /tmp/better.sha256 \
  && (cd /tmp && sha256sum -c better.sha256) \
  && tar -xzf "/tmp/${artifact}" -C /tmp \
  && better_src="$(find /tmp -type f -path '*/bin/better' | head -n 1)" \
  && better_remote_src="$(find /tmp -type f -path '*/bin/better-remote' | head -n 1)" \
  && test -n "$better_src" \
  && test -n "$better_remote_src" \
  && mkdir -p /out/usr/local/bin /out/var/lib/better-remote \
  && install -m 0755 "$better_src" /out/usr/local/bin/better \
  && install -m 0755 "$better_remote_src" /out/usr/local/bin/better-remote \
  && rm -rf "/tmp/${artifact}" /tmp/SHA256SUMS /tmp/better.sha256 /tmp/better-*

FROM gcr.io/distroless/cc-debian12:nonroot@sha256:9dac0a79194e45a7da0158a9c6da57b217585af0786db3845d1f0ec1a0dd182f

COPY --from=fetch --chown=65532:65532 /out/ /
USER 65532:65532
EXPOSE 8787
VOLUME ["/var/lib/better-remote"]

# Non-loopback bind: set BETTER_REMOTE_AUTH_TOKEN or startup fails. See docker/README.md.
ENTRYPOINT ["better-remote"]
CMD ["--bind", "0.0.0.0:8787", "--storage-root", "/var/lib/better-remote"]
