# Post-quantum cryptography in this project

How [the guidance](index.md) applies to this repository (applied 2026-12-04). **No cryptographer or security officer has reviewed it**, and nothing here is a claim of safety against quantum computers.

## What the project has

Lily is a library of unstyled components. It runs no server and no database, stores no data, issues no tokens, and has no cryptographic dependency. **It does not use PostgreSQL** (the filter helper only writes SQL text for a consumer's own database, in a `postgres` dialect among others), so there is no server to upgrade and no `ssl_groups` to set. What remains is the project's own development and publishing: connections to registries and forges, signatures, and a few random ids and hashes.

The inventory is [inventory.tsv](inventory.tsv), one row per use. `bin/check-crypto-inventory` (in `bin/test`) fails when a cryptographic API call or dependency has no row, when a row names something that is gone, when code or configuration pins a key exchange or weakens TLS, and when a document claims safety. It finds what its patterns name; a use written another way passes it.

## Measured 2026-12-20

`bin/check-pqc-hops`, run by hand from the maintainer's machine (macOS, OpenSSL 4.1.1, OpenSSH 10.6p2, one network).

| Hop                                                                                                               | Result                                                      |
| ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| registry.npmjs.org, api.nuget.org, central.sonatype.com, repo.maven.apache.org, dl.google.com, cdn.playwright.dev | TLS 1.3, `X25519MLKEM768`                                   |
| gitlab.com, codefloe.com, lilydesignsystem.com (HTTPS)                                                            | TLS 1.3, `X25519MLKEM768`                                   |
| github.com, api.github.com (HTTPS)                                                                                | TLS 1.3, `X25519`: **no hybrid**; a hybrid-only offer fails |
| www.nuget.org                                                                                                     | TLS 1.3, `secp384r1`: **no hybrid**                         |
| services.gradle.org                                                                                               | **TLS 1.2**, `X25519`: a TLS 1.3 offer is refused           |
| SSH to github.com, gitlab.com, codefloe.com                                                                       | `mlkem768x25519-sha256`                                     |

Since the 2026-12-04 measurement, `registry.npmjs.org` upgraded from TLS 1.2 `X25519` to TLS 1.3 `X25519MLKEM768`,
and SSH to `codefloe.com` upgraded from `sntrup761x25519-sha512@openssh.com` to `mlkem768x25519-sha256`.

The hosts without a hybrid are their owners' to change. What they carry from this project: public source and public packages, and publishing credentials. Not measured: .NET's own TLS and the JDK's handshakes.

The same hosts measured the same way on 2026-12-29, with no change in any row.

A GitHub runner (Ubuntu 26.04, OpenSSL 3.5.5, workflow `pqc hops`,
[run 52517006232](https://github.com/LilyDesignSystem/lily-design-system/actions/runs/52517006232)) negotiated the same
on every row.

## Runtimes

| Runtime                            | Found                                          | State                                                                                                                                |
| ---------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Node.js                            | `engines.node >=26`, CI on 26, 26.15.1 locally | Prefers the hybrid; nothing to change                                                                                                |
| OpenSSH                            | 10.6p2 locally, default `KexAlgorithms`        | Nothing to change                                                                                                                    |
| .NET                               | 11                                             | TLS is the operating system's; the guidance says macOS has no hybrid. Not measured                                                   |
| JDK (Kotlin builds and publishing) | 27 (CI and the 2026-12-29 local build)         | Its default groups begin with `X25519MLKEM768` (`SSLParameters.getNamedGroups`, OpenJDK 27.0.1); the Gradle 9.9.4 build passes on it |
| Swift                              | Apple's URLSession and TLS                     | Not measured                                                                                                                         |

## Rules, applied

- Key exchange comes first; every signature here is "later" and is replaceable by its owner.
- No code pins a group or caps TLS, and the check keeps it so.
- The project signs, encrypts and keys no value of its own, so there is no algorithm field, interface or size to change (rules 6 to 8), and no peer is refused (rule 10).
- Review yearly, and when a runtime or a forge changes: rerun `bin/check-pqc-hops` and update the tables above.

## What a consumer of Lily does

Nothing in a Lily component opens a connection. The application that uses it owns its TLS, its proxy, its database and its tokens: [the guidance](index.md) says how to look.
