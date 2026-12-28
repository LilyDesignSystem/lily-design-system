#!/bin/sh
# Test coverage for the Swift package. LilyCore must stay at 100% of lines and regions; the other products' report is printed (LilyUI's
# SwiftUI-invoked handler thunks run only in a live app, so they are covered by the example app's UI tests, tasks.md P44-T5).
set -eu
cd "$(dirname "$0")"
# Quiet when the tests pass; a failure prints everything they said.
log="$(mktemp)"
swift test --enable-code-coverage >"$log" 2>&1 || { cat "$log" >&2; rm -f "$log"; exit 1; }
rm -f "$log"
products="$(dirname "$(dirname "$(swift test --show-codecov-path)")")"
# The test binaries, however this toolchain lays them out: one bundle per test target (Swift 6.4), or one for the package.
set --
for binary in "$products"/*.xctest/Contents/MacOS/*; do
    [ -f "$binary" ] || continue
    if [ "$#" -eq 0 ]; then set -- "$binary"; else set -- "$@" -object "$binary"; fi
done
[ "$#" -gt 0 ] || { echo "coverage.sh: no test binary under $products" >&2; exit 1; }
report="$(xcrun llvm-cov report "$@" -instr-profile "$products/codecov/default.profdata" -ignore-filename-regex='Tests/|\.build/')"
printf '%s\n' "$report"
short="$(printf '%s\n' "$report" | awk '$1 ~ /^LilyCore\// && ($4 != "100.00%" || $10 != "100.00%") { print $1 }')"
if [ -n "$short" ]; then
    echo "coverage.sh: LilyCore below 100%: $short" >&2
    exit 1
fi
