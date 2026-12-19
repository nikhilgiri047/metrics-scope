# Prior Art & Gap Analysis

## Existing Tools

- **SonarQube** - Requires server setup, heavy Java runtime, cloud-focused
- **CodeClimate** - SaaS-only, requires account, limited offline capability
- **ESLint** - Linting only, no composite quality metrics
- **complexity-report** - Unmaintained, limited metrics
- **plato** - Discontinued, old ecosystem

## Gaps Addressed

1. **Zero dependencies** - No external runtime dependencies, pure Node.js
2. **Offline-first** - Works without internet or cloud accounts
3. **Formal foundations** - Uses information theory (Shannon entropy), complexity theory (Halstead, McCabe), graph theory (coupling/cohesion)
4. **Technical debt quantification** - Economic model-based effort estimation
5. **Multi-format output** - Markdown, JSON, CSV reports
6. **Extensible** - Pure function architecture allows easy extension

## Differentiation

metrics-scope combines multiple metric families (complexity, maintainability, entropy, coupling) into a unified quality score with formal theoretical foundations, all running offline with zero dependencies.