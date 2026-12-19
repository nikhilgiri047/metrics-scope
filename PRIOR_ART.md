# Prior Art and Gap Analysis: MetricsScope

MetricsScope sits next to established tools in this space. This page describes what common
alternatives cover and where MetricsScope adds value.

## Capability comparison

| Capability | MetricsScope | Typical alternative |
| --- | :---: | :---: |
| Maintainability index and code entropy | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud service |
| Debt estimate plus hotspot ranking | Yes | Separate tools |

## The gap this project closes

Most code quality tools need a cloud account, heavy dependencies, or language-specific setup. MetricsScope runs entirely offline, has zero runtime dependencies, and computes advanced software metrics from formal mathematical foundations — in any Node.js 18+ environment.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/metrics-scope/discussions).
