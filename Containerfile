# syntax=docker/dockerfile:1
# Clean-room Linux CI toolchain for Lily Design System (spec/containerization-with-podman, tasks.md P24-T6).
# Mirrors .github/workflows/ci.yml on Linux (linux/amd64 by default): Node 26, pnpm 11, .NET SDK 11.0,
# Python 3, git, rsync, perl (shasum), curl, and — in ci-browsers — Playwright 1.66 browsers + OS libraries.

FROM mcr.microsoft.com/dotnet/sdk:11.0 AS dotnet-sdk
FROM docker.io/library/node:26-bookworm-slim AS node-runtime

# Target 1 (default): ci — fast clean-room Linux gate for non-browser jobs (verify, lint, shared-tests,
# helper-packages, non-browser headless suites, dotnet-tests, dotnet-helper-packages, example-unit-tests,
# coverage-floor, site-build, spell-check, consumer-smoke, shadcn-registry, security-audit, tutorials).
FROM docker.io/library/node:26-bookworm-slim AS ci

ENV DEBIAN_FRONTEND=noninteractive \
    DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 \
    PNPM_STORE_DIR=/var/cache/lily-ci/pnpm \
    NUGET_PACKAGES=/var/cache/lily-ci/nuget \
    PATH="/usr/local/bin:/usr/share/dotnet:${PATH}"

RUN apt-get update && apt-get install -y --no-install-recommends \
        bash \
        ca-certificates \
        curl \
        git \
        libicu-dev \
        openssl \
        perl \
        procps \
        python3 \
        rsync \
        unzip \
        xz-utils \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g pnpm@11 \
    && npm cache clean --force

COPY --from=dotnet-sdk /usr/share/dotnet /usr/share/dotnet
RUN ln -sf /usr/share/dotnet/dotnet /usr/local/bin/dotnet \
    && mkdir -p /work /var/cache/lily-ci/pnpm /var/cache/lily-ci/nuget \
    && chown -R node:node /work /var/cache/lily-ci

USER node
WORKDIR /work
CMD ["bash"]

# Target 2: ci-browsers — clean-room Linux gate with Playwright 1.66 browsers (Chromium, Firefox, WebKit)
# and Ubuntu Noble OS libraries for browser-backed jobs (example-smoke, accessibility-examples, eleventy-example,
# alpine-examples, html-headless, svelte/react headless browser tests, example-browser-suites, site-browser-suite, lighthouse).
FROM mcr.microsoft.com/playwright:v1.66.0-noble AS ci-browsers

ENV DEBIAN_FRONTEND=noninteractive \
    DOTNET_ROOT=/usr/share/dotnet \
    DOTNET_CLI_TELEMETRY_OPTOUT=1 \
    DOTNET_NOLOGO=1 \
    DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1 \
    PNPM_STORE_DIR=/var/cache/lily-ci/pnpm \
    NUGET_PACKAGES=/var/cache/lily-ci/nuget \
    PATH="/usr/local/bin:/usr/share/dotnet:${PATH}"

COPY --from=node-runtime /usr/local/bin/node /usr/local/bin/node
COPY --from=node-runtime /usr/local/lib/node_modules /usr/local/lib/node_modules
COPY --from=dotnet-sdk /usr/share/dotnet /usr/share/dotnet

RUN ln -sf ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -sf ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && ln -sf /usr/share/dotnet/dotnet /usr/local/bin/dotnet \
    && apt-get update && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        git \
        libicu-dev \
        openssl \
        perl \
        procps \
        python3 \
        rsync \
        unzip \
        xz-utils \
    && rm -rf /var/lib/apt/lists/* \
    && /usr/local/bin/npm install -g pnpm@11 \
    && /usr/local/bin/npm cache clean --force \
    && mkdir -p /work /var/cache/lily-ci/pnpm /var/cache/lily-ci/nuget \
    && chown -R pwuser:pwuser /work /var/cache/lily-ci

USER pwuser
WORKDIR /work
CMD ["bash"]
