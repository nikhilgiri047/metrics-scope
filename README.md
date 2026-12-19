<div align="center">
  <img src="docs/banner.svg" alt="MetricsScope banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/metrics-scope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/metrics-scope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/metrics-scope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/metrics-scope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/metrics-scope/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/metrics-scope?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Compute software metrics with real math — maintainability, debt, entropy, and hotspots.</h3>

<p align="center">Offline software metrics workbench: maintainability index, technical debt, code entropy, complexity hotspots, and coupling analysis.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/metrics-scope/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="MetricsScope dashboard" width="100%" />
</p>

## Why MetricsScope?

Most code quality tools need a cloud account, heavy dependencies, or language-specific setup. MetricsScope runs entirely offline, has zero runtime dependencies, and computes advanced software metrics from formal mathematical foundations — in any Node.js 18+ environment.

| | MetricsScope | Typical alternative |
| --- | :---: | :---: |
| Maintainability index and code entropy | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud service |
| Debt estimate plus hotspot ranking | Yes | Separate tools |

## Who it's for

- Engineering leads tracking maintainability
- Developers finding complexity hotspots
- Teams estimating technical debt before planning work

## Key features

- Maintainability Index from Halstead volume and cyclomatic complexity (Microsoft formula)
- Technical debt estimate in person-hours based on complexity and churn
- Code entropy: Shannon entropy of change distribution across modules
- Complexity hotspots: high cyclomatic complexity with low test coverage
- Coupling and cohesion analysis with graph metrics
- Trend analysis across git history
- Markdown, JSON, and CSV reports
- Interactive dashboard and CLI; zero runtime dependencies

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

```bash
npm install
npm test
npm start
```

A local dashboard opens on port 3000 with entropy, complexity, and debt sections.

## Usage

```bash
node src/cli.js analyze --section entropy
node src/cli.js analyze --section complexity
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Halstead metrics and cyclomatic complexity
- Microsoft Maintainability Index
- Shannon entropy of change distribution

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/metrics-scope). See [LICENSE](LICENSE).
