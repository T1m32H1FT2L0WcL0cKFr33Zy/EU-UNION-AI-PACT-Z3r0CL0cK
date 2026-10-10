# ==============================================================================
# Creation by Daniel Pohl. All rights reserved.
# Licensed under the European Union Public Licence (EUPL-1.2).
# PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
#
# Author: Daniel Pohl | License: EUPL-1.2
# ==============================================================================
# Build Artifact Keeper backend from source — second registry layer.
# Used when the published ghcr/Docker Hub images are unavailable
# (manifest unknown as of 2026-09-23). Pinned to release tag v1.2.5.

FROM rust:1.89-bookworm AS build
ARG AK_REF=v1.2.5
RUN apt-get update && apt-get install -y --no-install-recommends \
      git pkg-config libssl-dev protobuf-compiler \
    && rm -rf /var/lib/apt/lists/*
RUN git clone --depth 1 --branch "$AK_REF" \
      https://github.com/artifact-keeper/artifact-keeper /src
WORKDIR /src
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates libssl3 \
    && rm -rf /var/lib/apt/lists/* \
    && useradd -r -u 10001 artifactkeeper
# Ship every release binary produced by the workspace; the service unit
# selects the backend entrypoint at runtime (default: first binary).
COPY --from=build /src/target/release/ /opt/artifact-keeper/
USER artifactkeeper
WORKDIR /data
EXPOSE 8080
ENTRYPOINT ["/bin/sh", "-c", "exec /opt/artifact-keeper/artifact-keeper-backend 2>/dev/null || exec /opt/artifact-keeper/artifact-keeper"]
