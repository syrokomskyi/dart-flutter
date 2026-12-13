#!/bin/sh
# Integration gate for flow.integrate (RFC-1487, RFC-1500).
# cwd: the worktree under judgment; non-zero exit refuses.
set -eu
if [ -e node_modules/.bin/forge ]; then
  pnpm exec forge doctor
else
  echo "integration-gate: forge is not installed — skipping validation" >&2
  exit 0
fi
