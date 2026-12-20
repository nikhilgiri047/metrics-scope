# metrics-scope

> **Most code quality tools give you a number. metrics-scope gives you the math behind it.**

66 software metrics computed from formal theory — information theory, graph theory, complexity theory, statistics, and formal methods. Zero dependencies. Runs offline. Every result is explainable.

**Who it's for:** engineering leads tracking maintainability, developers finding complexity hotspots, and teams estimating technical debt before planning work.

<p align="center">
  <a href="https://github.com/nikhilgiri047/metrics-scope/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/metrics-scope/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/metrics-scope/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/metrics-scope?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="metrics-scope dashboard: entropy panel, complexity metrics, and quality scores" width="100%" />
</p>

### The 7 theory domains

<p align="center">
  <img src="https://img.shields.io/badge/information%20theory-15%2B%20metrics-00d4aa" alt="Information theory" />
  <img src="https://img.shields.io/badge/complexity%20theory-8%2B%20metrics-0096ff" alt="Complexity theory" />
  <img src="https://img.shields.io/badge/graph%20theory-8%2B%20metrics-7c3aed" alt="Graph theory" />
  <img src="https://img.shields.io/badge/statistics-8%2B%20metrics-f59e0b" alt="Statistics" />
  <img src="https://img.shields.io/badge/formal%20methods-4%2B%20metrics-ef4444" alt="Formal methods" />
  <img src="https://img.shields.io/badge/technical%20debt-4%2B%20metrics-10b981" alt="Technical debt" />
  <img src="https://img.shields.io/badge/predictive-3%2B%20metrics-ec4899" alt="Predictive" />
</p>

### What you'll get

Run metrics-scope on your codebase and receive:

- **Maintainability Index** from Halstead volume and cyclomatic complexity (Microsoft formula)
- **Technical debt estimate** in person-hours based on complexity and churn
- **Code entropy** — Shannon entropy of change distribution across modules
- **Complexity hotspots** — high cyclomatic complexity with low test coverage
- **Coupling and cohesion analysis** with graph metrics (PageRank, betweenness centrality)
- **Defect prediction** using risk scoring and modification probability
- **Interactive dashboard** with 7 theory tabs and real-time computation
- **JSON and Markdown reports** for CI pipelines

## Contents

- [Why metrics-scope?](#why-metrics-scope)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [Metric categories](#metric-categories)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why metrics-scope?

Most code quality tools give you a score and stop. metrics-scope shows you the math.

- **Not just counts** — 66 metrics from information theory, graph theory, complexity theory, statistics, and formal methods
- **Not just a number** — every metric comes with its formula and explanation
- **Not just cloud** — runs entirely offline, zero dependencies, zero accounts
- **Not just static** — interactive dashboard with 7 theory tabs and real-time computation

| | metrics-scope | Typical alternative |
| --- | :---: | :---: |
| Maintainability index and code entropy | Yes | Rarely |
| Runs offline with zero dependencies | Yes | Cloud service |
| Debt estimate plus hotspot ranking | Yes | Separate tools |
| 66 metrics from formal theory | Yes | Basic counts |
| Shows the math behind every score | Yes | Black box |

## Key features

- Maintainability Index from Halstead volume and cyclomatic complexity (Microsoft formula)
- Technical debt estimate in person-hours based on complexity and churn
- Code entropy: Shannon entropy of change distribution across modules
- Complexity hotspots: high cyclomatic complexity with low test coverage
- Coupling and cohesion analysis with graph metrics
- Trend analysis across git history
- Defect prediction using risk scoring and modification probability
- Interactive dashboard with 7 theory tabs
- JSON and Markdown reports
- Zero runtime dependencies; strict CSP; no CDNs in the app UI

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install metrics-scope
   ```

2. Analyze your code:

   ```js
   const metrics = require('metrics-scope');
   const report = metrics.generateComprehensiveReport({
     halstead: { volume: 1200, difficulty: 15 },
     cyclomatic: 8,
     linesOfCode: 250,
     testCoverage: 0.6
   });
   console.log(report);
   ```

3. Open the dashboard: `ui/dashboard.html` in a browser, or `npm start`.

## Example output

```json
{
  "maintainabilityIndex": 68.4,
  "technicalDebt": 4.2,
  "codeEntropy": 1.87,
  "complexityHotspots": [
    { "module": "parser.js", "cyclomatic": 12, "coverage": 0.3 }
  ],
  "defectPrediction": { "risk": 0.72, "probability": 0.45 }
}
```

## Metric categories

| Category | Metrics | Examples |
| --- | --- | --- |
| Information theory | 15+ | Shannon entropy, Rényi entropy, KL divergence, mutual information |
| Complexity theory | 8+ | Halstead metrics, cyclomatic complexity, cognitive complexity, maintainability index |
| Graph theory | 8+ | PageRank, betweenness centrality, SCC, coupling metrics, topological sort |
| Statistical methods | 8+ | Z-score anomaly, IQR outliers, linear regression, Pearson correlation |
| Formal methods | 4+ | Invariant checking, property verification, threshold compliance |
| Technical debt | 4+ | Debt estimation, debt compounding, hot spot detection |
| Quality metrics | 4+ | Module quality score, composite quality, quality trend |
| Predictive | 3+ | Defect prediction, risk score, modification probability |

## See the math

Every metric shows its formula and reasoning:

```
Shannon Entropy: H = -Σ p(x) · log₂(p(x))
  → measures uncertainty in a probability distribution

Maintainability Index: MI = 171 - 5.2·ln(V) - 0.23·G - 16.2·ln(LOC)
  → Microsoft formula combining Halstead volume, cyclomatic complexity, and lines of code

Technical Debt: TD = (complexity × 0.5 + churn × 0.3 + (1 - coverage) × 0.2) × hoursPerUnit
  → estimates person-hours to fix based on complexity, churn, and test coverage

PageRank: PR(u) = (1-d)/N + d·Σ PR(v)/L(v)
  → ranks modules by importance in the dependency graph
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Halstead metrics and cyclomatic complexity
- Microsoft Maintainability Index formula
- Shannon entropy of change distribution
- Graph theory: PageRank, betweenness centrality, strongly connected components
- Statistical methods: regression, correlation, anomaly detection

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
const metrics = require('metrics-scope');

// Information theory
metrics.shannonEntropy([0.25, 0.25, 0.25, 0.25]);  // 2.0
metrics.klDivergence([0.5, 0.5], [0.25, 0.75]);

// Complexity
metrics.maintainabilityIndex({ volume: 1200, cyclomatic: 8, linesOfCode: 250 });
metrics.cyclomaticComplexity(ast);

// Graph theory
metrics.pageRank(adjacencyMatrix);
metrics.betweennessCentrality(graph);

// Comprehensive report
metrics.generateComprehensiveReport(data);
```

See [src/advanced.js](src/advanced.js) for the full list of 66 functions.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows entropy, complexity, quality, and predictive metrics. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Metrics are computed from provided data; the tool does not parse source code directly.
- No language-specific AST parsing; you provide the metrics as input.
- The dashboard shows sample data; connect it to your own metrics to see real numbers.
- Graph metrics require you to build the adjacency matrix from your codebase.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The metrics engine runs on Node.js.

**Can I use it in CI?** Yes. Call the metric functions in a Node script and fail the build on low maintainability scores.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why 66 metrics?** Each metric is grounded in formal theory (information theory, graph theory, statistics). More are planned; see Discussions.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/metrics-scope/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/metrics-scope/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/metrics-scope). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] Source code parser to auto-extract metrics
- [ ] Git history integration for churn analysis
- [ ] Trend charts in the dashboard
- [ ] GitHub Action for CI
- [ ] VS Code extension

## Star this repo

If metrics-scope helps you understand your codebase better, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/metrics-scope&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/metrics-scope&type=Date" alt="Star history chart" width="600" /></a>
</p>
