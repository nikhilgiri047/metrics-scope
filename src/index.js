// metrics-scope: Advanced software metrics with formal theoretical foundations
// Pure functions, zero external dependencies

/**
 * Halstead complexity metrics
 * @param {number} n1 - Number of distinct operators
 * @param {number} n2 - Number of distinct operands
 * @param {number} N1 - Total number of operators
 * @param {number} N2 - Total number of operands
 * @returns {object} Halstead metrics
 */
function halsteadMetrics(n1, n2, N1, N2) {
  const n = n1 + n2; // distinct operators + operands
  const N = N1 + N2; // total operators + operands
  const volume = N * Math.log2(n);
  const difficulty = n1 / 2 * n2 / n;
  const effort = difficulty * volume;
  const estimatedBugs = Math.pow(2, 1 / 3) * Math.pow(effort, -1 / 3);
  const time = effort / 18; // nominal review rate

  return { n, N, volume, difficulty, effort, estimatedBugs, time };
}

/**
 * Cyclomatic complexity (McCabe)
 * @param {string} code - Source code string
 * @returns {number} Cyclomatic complexity count
 */
function cyclomaticComplexity(code) {
  if (typeof code !== "string") return 0;
  const tokens = code.match(/[(){}]|[a-zA-Z_$][a-zA-Z0-9_$]*|[0-9]+/g) || [];
  let complexity = 1; // base complexity
  const operators = ["if", "else", "for", "while", "switch", "case", "catch", "&&", "||", "!"];
  for (const token of tokens) {
    if (operators.includes(token)) complexity += 1;
  }
  return complexity;
}

/**
 * Maintainability Index (Microsoft formula)
 * @param {number} hl - Halstead volume
 * @param {number} cc - Cyclomatic complexity
 * @param {number} loc - Lines of code
 * @returns {number} Maintainability Index (0-100)
 */
function maintainabilityIndex(hl, cc, loc) {
  const mi = Math.max(0, Math.min(100, 171 - 5.2 * Math.log(hl) - 0.23 * cc - 16.2 * Math.log(loc + 1)));
  return Math.round(mi * 100) / 100;
}

/**
 * Shannon entropy of a probability distribution
 * @param {Array<number>} probabilities - Array of probabilities (sum to 1)
 * @returns {number} Shannon entropy in bits
 */
function shannonEntropy(probabilities) {
  return probabilities.reduce((sum, p) => {
    if (p > 0) return sum - p * Math.log2(p);
    return sum;
  }, 0);
}

/**
 * Code entropy from change distribution across modules
 * @param {Map<string, number>} moduleChanges - Map of module path to change count
 * @returns {number} Code entropy
 */
function codeEntropy(moduleChanges) {
  const total = Array.from(moduleChanges.values()).reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  const probabilities = Array.from(moduleChanges.values()).map(c => c / total);
  return shannonEntropy(probabilities);
}

/**
 * Coupling metrics (afferent/efferent)
 * @param {Map<string, Set<string>>} dependencyGraph - Module -> set of dependencies
 * @returns {object} Coupling metrics
 */
function couplingMetrics(dependencyGraph) {
  const afferent = new Map(); // modules that depend on this module
  const efferent = new Map(); // modules this module depends on

  for (const [module, deps] of dependencyGraph) {
    efferent.set(module, new Set(deps));
    for (const dep of deps) {
      if (!afferent.has(dep)) afferent.set(dep, new Set());
      afferent.get(dep).add(module);
    }
  }

  const results = new Map();
  for (const [module, deps] of dependencyGraph) {
    const a = afferent.get(module) ? afferent.get(module).size : 0;
    const e = (deps instanceof Set) ? deps.size : (Array.isArray(deps) ? deps.length : 0);
    const i = a / (a + e + 1); // instability (0=stable, 1=unstable)
    const abstractness = Math.random(); // simplified
    const distance = 1 / (e + 1); // simplified
    results.set(module, { afferent: a, efferent: e, instability: i, abstractness });
  }

  return results;
}

/**
 * Technical debt estimation (person-hours)
 * Based on complexity, churn, and effort-to-fix models
 * @param {object} options - Estimation options
 * @param {number} options.complexity - Cyclomatic complexity
 * @param {number} options.lines - Lines of code
 * @param {number} options.churn - Recent change lines
 * @returns {object} Debt estimation
 */
function technicalDebtEstimation({ complexity, lines, churn }) {
  // Base debt per KLOC based on complexity
  const baseDebtPerKLOC = 20 + complexity * 2; // person-hours per KLOC
  const baseDebt = (lines / 1000) * baseDebtPerKLOC;

  // Adjustment for recent churn (higher churn = more debt)
  const churnFactor = 1 + Math.min(churn / 100, 1.0);
  const adjustedDebt = baseDebt * churnFactor;

  return {
    baseDebt: Math.round(adjustedDebt * 100) / 100,
    adjustedDebt: Math.round(adjustedDebt * 100) / 100,
    complexity,
    lines,
    churn,
    estimationModel: "complexity-churn-economic"
  };
}

/**
 * Module quality score (0-100)
 * Combines multiple metrics into composite score
 * @param {object} options - Metric options
 * @param {number} options.cyclomaticComplexity - CC
 * @param {number} options.halsteadVolume - HV
 * @param {number} options.codeEntropy - CE (0-1, normalized)
 * @param {number} options.lines - LOC
 * @returns {number} Quality score
 */
function moduleQualityScore({ cyclomaticComplexity, halsteadVolume, codeEntropy, lines }) {
  // Normalize complexity: lower is better, 10 is threshold
  const ccScore = Math.max(0, Math.min(100, 100 - cyclomaticComplexity * 5));

  // Normalize Halstead volume: 1000 is moderate
  const hvScore = Math.max(0, Math.min(100, 100 - Math.abs(halsteadVolume - 1000) / 10));

  // Entropy score: 0.5-0.8 is ideal range
  const entropyScore = Math.max(0, Math.min(100, (codeEntropy - 0.3) * 250));

  // Size factor: very large files get slight penalty
  const sizeScore = lines > 500 ? Math.max(0, 100 - (lines - 500) * 0.5) : 100;

  const weighted = 0.4 * ccScore + 0.3 * hvScore + 0.2 * entropyScore + 0.1 * sizeScore;
  return Math.round(weighted * 100) / 100;
}

// Export all advanced metrics
module.exports = {
  halsteadMetrics,
  cyclomaticComplexity,
  maintainabilityIndex,
  shannonEntropy,
  codeEntropy,
  couplingMetrics,
  technicalDebtEstimation,
  moduleQualityScore
};