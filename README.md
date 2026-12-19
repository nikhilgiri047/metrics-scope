# metrics-scope

**Offline software metrics workbench: compute maintainability index, technical debt, code entropy, and complexity hotspots from source code.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-blue.svg)](https://www.npmjs.com/)

## Quick Start

```bash
git clone https://github.com/nikhilgiri047/metrics-scope.git
cd metrics-scope
npm install && npm test
```

## Why It Exists

Most code quality tools require cloud accounts, heavy dependencies, or language-specific setup. **metrics-scope** runs entirely offline, has zero runtime dependencies, and works on any Node.js 18+ environment. It computes advanced software metrics with formal mathematical foundations (information theory, complexity theory, graph theory) to help developers understand code quality and technical debt.

## Key Features

- **Maintainability Index** - Computes MI from Halstead and cyclomatic complexity (Microsoft formula)
- **Technical Debt Estimation** - Estimates remediation effort in person-hours based on complexity and churn
- **Code Entropy** - Shannon entropy of change distribution across modules
- **Complexity Hotspots** - Identifies modules with high cyclomatic complexity and low test coverage
- **Coupling & Cohesion Analysis** - Measures module interdependence using graph-theoretic metrics
- **Trend Analysis** - Tracks metric evolution over git history
- **Multi-format Output** - Markdown, JSON, CSV reports
- **Zero Dependencies** - Pure Node.js, no external packages
- **Formal Foundations** - Information theory, complexity theory, graph theory

## Advanced Theoretical Features

- Shannon entropy-based module analysis
- Halstead complexity metrics (volume, difficulty, effort, time)
- Cyclomatic complexity (McCabe)
- Maintainability Index (Microsoft formula)
- Graph-theoretic coupling metrics (afferent/efferent coupling, instability)
- Technical debt quantification using economic models
- Formal invariant checking for quality thresholds
- Statistical anomaly detection in metric trends

## License

MIT © nikhilgiri047