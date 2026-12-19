'use strict';

// ====== INFORMATION THEORY ======

// Shannon entropy (bits)
function shannonEntropy(probabilities) {
  return probabilities.reduce((sum, p) => {
    if (p > 0) return sum - p * Math.log2(p);
    return sum;
  }, 0);
}

// Rényi entropy of order alpha
function renyiEntropy(probabilities, alpha = 2) {
  if (alpha === 1) return shannonEntropy(probabilities);
  const sumPAlpha = probabilities.reduce((s, p) => s + Math.pow(p, alpha), 0);
  return (1 / (1 - alpha)) * Math.log2(sumPAlpha);
}

// Tsallis entropy
function tsallisEntropy(probabilities, q = 2) {
  if (q === 1) return shannonEntropy(probabilities);
  const sumPQ = probabilities.reduce((s, p) => s + Math.pow(p, q), 0);
  return (1 - sumPQ) / (q - 1);
}

// Joint entropy H(X,Y)
function jointEntropy(jointDist) {
  let h = 0;
  for (const p of jointDist) {
    if (p > 0) h -= p * Math.log2(p);
  }
  return h;
}

// Conditional entropy H(Y|X)
function conditionalEntropy(jointDist, marginalX) {
  const hJoint = jointEntropy(jointDist);
  const hX = shannonEntropy(marginalX);
  return hJoint - hX;
}

// Mutual information I(X;Y)
function mutualInformation(jointDist, marginalX, marginalY) {
  const hX = shannonEntropy(marginalX);
  const hY = shannonEntropy(marginalY);
  const hXY = jointEntropy(jointDist);
  return hX + hY - hXY;
}

// Kullback-Leibler divergence D_KL(P||Q)
function klDivergence(p, q) {
  let d = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] > 0) {
      if (q[i] <= 0) return Infinity;
      d += p[i] * Math.log2(p[i] / q[i]);
    }
  }
  return d;
}

// Jensen-Shannon divergence
function jsDivergence(p, q) {
  const m = p.map((pi, i) => (pi + q[i]) / 2);
  return (klDivergence(p, m) + klDivergence(q, m)) / 2;
}

// Cross-entropy H(P,Q)
function crossEntropy(p, q) {
  let h = 0;
  for (let i = 0; i < p.length; i++) {
    if (p[i] > 0) {
      if (q[i] <= 0) return Infinity;
      h -= p[i] * Math.log2(q[i]);
    }
  }
  return h;
}

// Perplexity
function perplexity(probabilities) {
  const h = shannonEntropy(probabilities);
  return Math.pow(2, h);
}

// Entropy rate for a Markov chain
function entropyRate(transitionMatrix, stationaryDist) {
  let rate = 0;
  for (let i = 0; i < transitionMatrix.length; i++) {
    for (let j = 0; j < transitionMatrix[i].length; j++) {
      const p = stationaryDist[i] * transitionMatrix[i][j];
      if (p > 0) rate -= p * Math.log2(transitionMatrix[i][j] || 1);
    }
  }
  return rate;
}

// Code entropy from change distribution
function codeEntropy(moduleChanges) {
  const total = Array.from(moduleChanges.values()).reduce((a, b) => a + b, 0);
  if (total === 0) return 0;
  const probabilities = Array.from(moduleChanges.values()).map(c => c / total);
  return shannonEntropy(probabilities);
}

// Normalized code entropy (0-1)
function normalizedCodeEntropy(moduleChanges) {
  const ce = codeEntropy(moduleChanges);
  const maxEntropy = Math.log2(moduleChanges.size || 1);
  return maxEntropy > 0 ? ce / maxEntropy : 0;
}

// Information gain for a split
function informationGain(parentEntropy, childEntropies, childWeights) {
  const weightedChildEntropy = childEntropies.reduce((s, e, i) => s + childWeights[i] * e, 0);
  return parentEntropy - weightedChildEntropy;
}

// ====== COMPLEXITY THEORY ======

// Halstead metrics (all)
function halsteadMetrics(n1, n2, N1, N2) {
  const n = n1 + n2;
  const N = N1 + N2;
  const volume = N * Math.log2(Math.max(2, n));
  const difficulty = (n1 / 2) * (n2 / Math.max(1, n2)) || 0;
  const effort = difficulty * volume;
  const estimatedBugs = Math.pow(2, 1 / 3) * Math.pow(effort, -1 / 3);
  const time = effort / 18;
  const length = N;
  const vocabulary = n;
  const estimatedProgramLength = n1 * Math.log2(n1) + n2 * Math.log2(n2);
  const purityRatio = estimatedProgramLength / Math.max(1, N);

  return { n, N, volume, difficulty, effort, estimatedBugs, time, length, vocabulary, estimatedProgramLength, purityRatio };
}

// Cyclomatic complexity (McCabe)
function cyclomaticComplexity(code) {
  if (typeof code !== "string") return 0;
  const tokens = code.match(/[(){}]|[a-zA-Z_$][a-zA-Z0-9_$]*|[0-9]+/g) || [];
  let complexity = 1;
  const operators = ["if", "else", "for", "while", "switch", "case", "catch", "&&", "||", "!", "?", "for", "do"];
  for (const token of tokens) {
    if (operators.includes(token)) complexity += 1;
  }
  return complexity;
}

// Cognitive complexity (SonarQube style)
function cognitiveComplexity(code) {
  if (typeof code !== "string") return 0;
  let complexity = 0;
  let nesting = 0;
  const lines = code.split(/\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (/\bif\b|\bfor\b|\bwhile\b|\bswitch\b|\bcatch\b/.test(trimmed)) {
      complexity += 1 + nesting;
      if (/\{/.test(trimmed)) nesting++;
    }
    if (/\belse\b/.test(trimmed)) complexity += 1;
    if (/\b&&\b|\b\|\|\b/.test(trimmed)) complexity += 1;
    if (/\}/.test(trimmed)) nesting = Math.max(0, nesting - 1);
  }
  return complexity;
}

// Essential complexity (number of D (decision-to-decision) paths)
function essentialComplexity(code) {
  const cc = cyclomaticComplexity(code);
  // Simplified: essential complexity approximates cc minus structured constructs
  const structured = (code.match(/\bif\b|\bfor\b|\bwhile\b/g) || []).length;
  return Math.max(1, cc - Math.floor(structured * 0.3));
}

// Maintainability Index (Microsoft formula)
function maintainabilityIndex(halsteadVolume, cyclomaticComplexity, linesOfCode) {
  const mi = Math.max(0, Math.min(100, 171 - 5.2 * Math.log(Math.max(1, halsteadVolume)) - 0.23 * cyclomaticComplexity - 16.2 * Math.log(Math.max(1, linesOfCode))));
  return Math.round(mi * 100) / 100;
}

// Maintainability Index (Visual Studio variant)
function maintainabilityIndexVS(halsteadVolume, cyclomaticComplexity, linesOfCode) {
  const mi = Math.max(0, Math.min(100, 171 - 5.2 * Math.log(Math.max(1, halsteadVolume)) - 0.23 * cyclomaticComplexity - 16.2 * Math.log(Math.max(1, linesOfCode)) + 50 * Math.sin(Math.sqrt(2.4 * Math.max(1, linesOfCode)))));
  return Math.round(mi * 100) / 100;
}

// ====== GRAPH THEORY ======

// Coupling metrics
function couplingMetrics(dependencyGraph) {
  const afferent = new Map();
  const efferent = new Map();

  for (const [module, deps] of dependencyGraph) {
    const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
    efferent.set(module, depSet);
    for (const dep of depSet) {
      if (!afferent.has(dep)) afferent.set(dep, new Set());
      afferent.get(dep).add(module);
    }
  }

  const results = new Map();
  for (const [module, deps] of dependencyGraph) {
    const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
    const a = afferent.get(module) ? afferent.get(module).size : 0;
    const e = depSet.size;
    const instability = (a + e) > 0 ? e / (a + e) : 0;
    const abstractness = 0.5; // simplified
    const distance = Math.abs(abstractness + instability - 1);
    results.set(module, { afferent: a, efferent: e, instability: Math.round(instability * 1000) / 1000, abstractness, distance: Math.round(distance * 1000) / 1000 });
  }
  return results;
}

// PageRank for module importance
function pageRank(dependencyGraph, damping = 0.85, iterations = 100) {
  const nodes = [...dependencyGraph.keys()];
  const n = nodes.length;
  const rank = new Map(nodes.map(node => [node, 1 / n]));
  const adj = new Map(nodes.map(node => [node, []]));

  for (const [module, deps] of dependencyGraph) {
    const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
    for (const dep of depSet) {
      if (adj.has(dep)) adj.get(dep).push(module);
    }
  }

  for (let iter = 0; iter < iterations; iter++) {
    const newRank = new Map();
    for (const node of nodes) {
      let sum = 0;
      for (const predecessor of adj.get(node) || []) {
        const outDegree = (dependencyGraph.get(predecessor) instanceof Set ? dependencyGraph.get(predecessor).size : (Array.isArray(dependencyGraph.get(predecessor)) ? dependencyGraph.get(predecessor).length : 0)) || 1;
        sum += rank.get(predecessor) / outDegree;
      }
      newRank.set(node, (1 - damping) / n + damping * sum);
    }
    for (const [node, r] of newRank) rank.set(node, r);
  }

  return rank;
}

// Betweenness centrality
function betweennessCentrality(dependencyGraph) {
  const nodes = [...dependencyGraph.keys()];
  const centrality = new Map(nodes.map(n => [n, 0]));

  for (const source of nodes) {
    const dist = new Map(nodes.map(n => [n, Infinity]));
    const count = new Map(nodes.map(n => [n, 0]));
    const pred = new Map(nodes.map(n => [n, []]));
    dist.set(source, 0);
    count.set(source, 1);

    const queue = [source];
    const order = [];

    while (queue.length > 0) {
      const u = queue.shift();
      order.push(u);
      const deps = dependencyGraph.get(u);
      const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
      for (const v of depSet) {
        if (dist.get(v) === Infinity) {
          dist.set(v, dist.get(u) + 1);
          queue.push(v);
        }
        if (dist.get(v) === dist.get(u) + 1) {
          count.set(v, count.get(v) + count.get(u));
          pred.get(v).push(u);
        }
      }
    }

    const delta = new Map(nodes.map(n => [n, 0]));
    for (const u of order.reverse()) {
      for (const p of pred.get(u)) {
        delta.set(p, delta.get(p) + (count.get(p) / count.get(u)) * (1 + delta.get(u)));
      }
      if (u !== source) {
        centrality.set(u, centrality.get(u) + delta.get(u));
      }
    }
  }

  // Normalize
  const n = nodes.length;
  const normFactor = n > 2 ? 1 / ((n - 1) * (n - 2)) : 1;
  for (const node of nodes) {
    centrality.set(node, Math.round(centrality.get(node) * normFactor * 1000) / 1000);
  }

  return centrality;
}

// Strongly connected components (Tarjan)
function stronglyConnectedComponents(dependencyGraph) {
  const nodes = [...dependencyGraph.keys()];
  const index = { counter: 0 };
  const indices = new Map();
  const lowlink = new Map();
  const onStack = new Map();
  const stack = [];
  const sccs = [];

  function strongConnect(v) {
    indices.set(v, index.counter);
    lowlink.set(v, index.counter);
    index.counter++;
    stack.push(v);
    onStack.set(v, true);

    const deps = dependencyGraph.get(v);
    const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
    for (const w of depSet) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.get(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }

    if (lowlink.get(v) === indices.get(v)) {
      const scc = [];
      let w;
      do {
        w = stack.pop();
        onStack.set(w, false);
        scc.push(w);
      } while (w !== v);
      sccs.push(scc);
    }
  }

  for (const v of nodes) {
    if (!indices.has(v)) strongConnect(v);
  }

  return sccs;
}

// Topological sort (Kahn's algorithm)
function topologicalSort(dependencyGraph) {
  const inDegree = new Map();
  const adj = new Map();

  for (const [module, deps] of dependencyGraph) {
    const depSet = deps instanceof Set ? deps : new Set(Array.isArray(deps) ? deps : []);
    if (!inDegree.has(module)) inDegree.set(module, 0);
    if (!adj.has(module)) adj.set(module, []);
    for (const dep of depSet) {
      if (!inDegree.has(dep)) inDegree.set(dep, 0);
      if (!adj.has(dep)) adj.set(dep, []);
      adj.get(dep).push(module);
      inDegree.set(module, inDegree.get(module) + 1);
    }
  }

  const queue = [];
  for (const [node, deg] of inDegree) {
    if (deg === 0) queue.push(node);
  }

  const result = [];
  while (queue.length > 0) {
    const node = queue.shift();
    result.push(node);
    for (const neighbor of adj.get(node) || []) {
      inDegree.set(neighbor, inDegree.get(neighbor) - 1);
      if (inDegree.get(neighbor) === 0) queue.push(neighbor);
    }
  }

  const hasCycle = result.length !== inDegree.size;
  return { order: result, hasCycle, cycleNodes: hasCycle ? [...inDegree.keys()].filter(n => inDegree.get(n) > 0) : [] };
}

// Circular dependency detection
function detectCircularDependencies(dependencyGraph) {
  const sccs = stronglyConnectedComponents(dependencyGraph);
  const cycles = sccs.filter(scc => scc.length > 1);
  return { cycles, cycleCount: cycles.length, hasCycles: cycles.length > 0 };
}

// ====== STATISTICAL METHODS ======

// Z-score anomaly detection
function zScoreAnomaly(values, threshold = 2) {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  const anomalies = values.map((v, i) => ({
    index: i,
    value: v,
    zScore: std > 0 ? (v - mean) / std : 0,
    isAnomaly: std > 0 && Math.abs((v - mean) / std) > threshold
  }));
  return { mean, std, threshold, anomalies, anomalyCount: anomalies.filter(a => a.isAnomaly).length };
}

// IQR-based outlier detection
function iqrOutliers(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;
  const outliers = values.map((v, i) => ({ index: i, value: v, isOutlier: v < lower || v > upper }));
  return { q1, q3, iqr, lower, upper, outliers, outlierCount: outliers.filter(o => o.isOutlier).length };
}

// Moving average
function movingAverage(values, window = 3) {
  const result = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = values.slice(start, i + 1);
    result.push(slice.reduce((a, b) => a + b, 0) / slice.length);
  }
  return result;
}

// Exponential moving average
function exponentialMovingAverage(values, alpha = 0.3) {
  const result = [values[0]];
  for (let i = 1; i < values.length; i++) {
    result.push(alpha * values[i] + (1 - alpha) * result[i - 1]);
  }
  return result;
}

// Linear regression
function linearRegression(x, y) {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((s, xi, i) => s + xi * y[i], 0);
  const sumXX = x.reduce((s, xi) => s + xi * xi, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  const predicted = x.map(xi => slope * xi + intercept);
  const residuals = y.map((yi, i) => yi - predicted[i]);
  const ssRes = residuals.reduce((s, r) => s + r * r, 0);
  const ssTot = y.reduce((s, yi) => s + Math.pow(yi - sumY / n, 2), 0);
  const rSquared = ssTot > 0 ? 1 - ssRes / ssTot : 0;
  return { slope: Math.round(slope * 10000) / 10000, intercept: Math.round(intercept * 10000) / 10000, rSquared: Math.round(rSquared * 10000) / 10000, predicted, residuals };
}

// Pearson correlation
function pearsonCorrelation(x, y) {
  const n = x.length;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  const cov = x.reduce((s, xi, i) => s + (xi - meanX) * (y[i] - meanY), 0) / n;
  const stdX = Math.sqrt(x.reduce((s, xi) => s + Math.pow(xi - meanX, 2), 0) / n);
  const stdY = Math.sqrt(y.reduce((s, yi) => s + Math.pow(yi - meanY, 2), 0) / n);
  return stdX > 0 && stdY > 0 ? cov / (stdX * stdY) : 0;
}

// Spearman rank correlation
function spearmanCorrelation(x, y) {
  const rank = (arr) => {
    const sorted = [...arr].sort((a, b) => a - b);
    return arr.map(v => sorted.indexOf(v) + 1);
  };
  return pearsonCorrelation(rank(x), rank(y));
}

// ====== FORMAL METHODS ======

// Invariant checker
function checkInvariants(metrics, thresholds) {
  const violations = [];
  for (const [key, threshold] of Object.entries(thresholds)) {
    const value = metrics[key];
    if (value !== undefined) {
      if (threshold.max !== undefined && value > threshold.max) {
        violations.push({ metric: key, value, threshold: threshold.max, type: 'MAX_EXCEEDED', message: `${key} (${value}) exceeds max (${threshold.max})` });
      }
      if (threshold.min !== undefined && value < threshold.min) {
        violations.push({ metric: key, value, threshold: threshold.min, type: 'MIN_VIOLATED', message: `${key} (${value}) below min (${threshold.min})` });
      }
    }
  }
  return { violations, verified: violations.length === 0, violationCount: violations.length };
}

// Property verification (pre/post conditions)
function verifyProperty(precondition, postcondition, input, output) {
  const pre = precondition(input);
  const post = postcondition(input, output);
  return { preconditionHolds: pre, postconditionHolds: post, verified: pre && post };
}

// Threshold compliance
function thresholdCompliance(metrics, thresholds) {
  let compliant = 0;
  let total = 0;
  const details = [];
  for (const [key, threshold] of Object.entries(thresholds)) {
    if (metrics[key] !== undefined) {
      total++;
      const value = metrics[key];
      const ok = (threshold.max === undefined || value <= threshold.max) && (threshold.min === undefined || value >= threshold.min);
      if (ok) compliant++;
      details.push({ metric: key, value, threshold, compliant: ok });
    }
  }
  return { compliant, total, complianceRate: total > 0 ? compliant / total : 1, details };
}

// ====== TECHNICAL DEBT ======

// Technical debt estimation (person-hours)
function technicalDebtEstimation({ complexity, lines, churn, coverage = 0.5 }) {
  const baseDebtPerKLOC = 20 + complexity * 2;
  const baseDebt = (lines / 1000) * baseDebtPerKLOC;
  const churnFactor = 1 + Math.min(churn / 100, 1.0);
  const coverageFactor = 1 + (1 - coverage) * 0.5;
  const adjustedDebt = baseDebt * churnFactor * coverageFactor;
  const interestRate = 0.05; // 5% monthly interest
  const monthlyInterest = adjustedDebt * interestRate;
  const paybackPeriod = adjustedDebt / Math.max(1, monthlyInterest * 12);

  return {
    baseDebt: Math.round(baseDebt * 100) / 100,
    adjustedDebt: Math.round(adjustedDebt * 100) / 100,
    monthlyInterest: Math.round(monthlyInterest * 100) / 100,
    paybackPeriod: Math.round(paybackPeriod * 10) / 10,
    complexity,
    lines,
    churn,
    coverage,
    estimationModel: "complexity-churn-coverage-economic"
  };
}

// Technical debt interest compounding
function debtCompounding(principal, monthlyRate, months) {
  const amount = principal * Math.pow(1 + monthlyRate, months);
  const interest = amount - principal;
  return { principal, monthlyRate, months, finalAmount: Math.round(amount * 100) / 100, totalInterest: Math.round(interest * 100) / 100 };
}

// ====== QUALITY METRICS ======

// Module quality score (0-100)
function moduleQualityScore({ cyclomaticComplexity, halsteadVolume, codeEntropy, lines, coverage = 0.5, duplication = 0 }) {
  const ccScore = Math.max(0, Math.min(100, 100 - cyclomaticComplexity * 5));
  const hvScore = Math.max(0, Math.min(100, 100 - Math.abs(halsteadVolume - 1000) / 10));
  const entropyScore = Math.max(0, Math.min(100, (codeEntropy - 0.3) * 250));
  const sizeScore = lines > 500 ? Math.max(0, 100 - (lines - 500) * 0.5) : 100;
  const coverageScore = coverage * 100;
  const duplicationScore = Math.max(0, 100 - duplication * 2);

  const weighted = 0.25 * ccScore + 0.2 * hvScore + 0.15 * entropyScore + 0.15 * sizeScore + 0.15 * coverageScore + 0.1 * duplicationScore;
  return Math.round(weighted * 100) / 100;
}

// Composite quality score with weights
function compositeQualityScore(metrics, weights) {
  let totalWeight = 0;
  let weightedSum = 0;
  for (const [key, weight] of Object.entries(weights)) {
    if (metrics[key] !== undefined) {
      weightedSum += metrics[key] * weight;
      totalWeight += weight;
    }
  }
  return totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : 0;
}

// Quality trend analysis
function qualityTrend(scores) {
  if (scores.length < 2) return { trend: 'insufficient_data', slope: 0 };
  const x = scores.map((_, i) => i);
  const { slope, rSquared } = linearRegression(x, scores);
  const trend = slope > 0.5 ? 'improving' : slope < -0.5 ? 'declining' : 'stable';
  return { trend, slope: Math.round(slope * 1000) / 1000, rSquared, latest: scores[scores.length - 1], average: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 100) / 100 };
}

// ====== CODE CHURN ======

// Change frequency analysis
function changeFrequency(changes) {
  const total = changes.reduce((a, b) => a + b, 0);
  const mean = total / changes.length;
  const variance = changes.reduce((s, c) => s + Math.pow(c - mean, 2), 0) / changes.length;
  const std = Math.sqrt(variance);
  const cv = mean > 0 ? std / mean : 0;
  return { total, mean: Math.round(mean * 100) / 100, variance: Math.round(variance * 100) / 100, std: Math.round(std * 100) / 100, coefficientOfVariation: Math.round(cv * 1000) / 1000, burstiness: cv > 1 ? 'bursty' : cv > 0.5 ? 'moderate' : 'uniform' };
}

// Hot spot detection (high complexity + high churn)
function hotSpotDetection(modules) {
  const hotspots = modules.filter(m => m.complexity > 10 && m.churn > 5);
  const sorted = [...modules].sort((a, b) => (b.complexity * b.churn) - (a.complexity * a.churn));
  return { hotspots, hotspotCount: hotspots.length, ranked: sorted.slice(0, 10).map(m => ({ ...m, riskScore: m.complexity * m.churn })) };
}

// Temporal coupling (modules that change together)
function temporalCoupling(changeHistory) {
  const modules = new Set();
  for (const change of changeHistory) {
    for (const m of change.modules) modules.add(m);
  }
  const moduleList = [...modules];
  const coupling = new Map();

  for (let i = 0; i < moduleList.length; i++) {
    for (let j = i + 1; j < moduleList.length; j++) {
      const m1 = moduleList[i], m2 = moduleList[j];
      let coChanges = 0;
      for (const change of changeHistory) {
        if (change.modules.includes(m1) && change.modules.includes(m2)) coChanges++;
      }
      if (coChanges > 0) {
        const support = coChanges / changeHistory.length;
        coupling.set(`${m1}<>${m2}`, { modules: [m1, m2], coChanges, support: Math.round(support * 1000) / 1000 });
      }
    }
  }

  return { coupling: Object.fromEntries(coupling), pairCount: coupling.size };
}

// ====== ARCHITECTURE ANALYSIS ======

// Layer violation detection
function layerViolations(dependencies, layers) {
  const violations = [];
  for (const [module, deps] of Object.entries(dependencies)) {
    const moduleLayer = layers[module];
    if (moduleLayer === undefined) continue;
    const depSet = Array.isArray(deps) ? deps : [];
    for (const dep of depSet) {
      const depLayer = layers[dep];
      if (depLayer !== undefined && depLayer > moduleLayer) {
        violations.push({ module, dependency: dep, moduleLayer, dependencyLayer: depLayer, type: 'UPWARD_DEPENDENCY' });
      }
    }
  }
  return { violations, violationCount: violations.length, clean: violations.length === 0 };
}

// Package metrics (Robert C. Martin)
function packageMetrics(dependencyGraph) {
  const cm = couplingMetrics(dependencyGraph);
  const results = new Map();
  for (const [module, metrics] of cm) {
    const a = metrics.afferent;
    const e = metrics.efferent;
    const i = metrics.instability;
    const abstractness = metrics.abstractness;
    const distance = Math.abs(abstractness + i - 1);
    results.set(module, { afferent: a, efferent: e, instability: i, abstractness, distance: Math.round(distance * 1000) / 1000, zone: distance < 0.3 ? 'main-sequence' : distance < 0.7 ? 'transit' : 'pain' });
  }
  return results;
}

// ====== PREDICTIVE ANALYTICS ======

// Defect prediction based on metrics
function defectPrediction(metrics) {
  // Simple logistic model based on complexity, churn, size
  const { complexity = 0, churn = 0, lines = 0, coverage = 0.5 } = metrics;
  const z = -3 + 0.1 * complexity + 0.05 * churn + 0.001 * lines - 2 * coverage;
  const probability = 1 / (1 + Math.exp(-z));
  return { defectProbability: Math.round(probability * 1000) / 1000, riskLevel: probability > 0.7 ? 'high' : probability > 0.4 ? 'medium' : 'low', factors: { complexity, churn, lines, coverage } };
}

// Risk scoring
function riskScore(metrics, weights = {}) {
  const defaultWeights = { complexity: 0.3, churn: 0.2, size: 0.15, coverage: -0.2, duplication: 0.15 };
  const w = { ...defaultWeights, ...weights };
  let score = 0;
  for (const [key, weight] of Object.entries(w)) {
    score += (metrics[key] || 0) * weight;
  }
  return { score: Math.round(score * 100) / 100, riskLevel: score > 5 ? 'high' : score > 2 ? 'medium' : 'low' };
}

// Modification probability (which modules likely to change)
function modificationProbability(modules, changeHistory) {
  const moduleChanges = new Map();
  for (const m of modules) moduleChanges.set(m, 0);
  for (const change of changeHistory) {
    for (const m of change.modules) {
      if (moduleChanges.has(m)) moduleChanges.set(m, moduleChanges.get(m) + 1);
    }
  }
  const total = changeHistory.length;
  const probabilities = new Map();
  for (const [m, count] of moduleChanges) {
    probabilities.set(m, total > 0 ? count / total : 0);
  }
  return probabilities;
}

// ====== COMPREHENSIVE REPORT ======

function generateComprehensiveReport(config) {
  const { modules = [], dependencyGraph = new Map(), changeHistory = [], thresholds = {} } = config;

  const report = {
    timestamp: new Date().toISOString(),
    moduleCount: modules.length,
    informationTheory: {},
    complexity: {},
    graph: {},
    statistics: {},
    formal: {},
    technicalDebt: {},
    quality: {},
    churn: {},
    architecture: {},
    predictive: {}
  };

  // Information theory
  const changes = new Map(modules.map(m => [m.name, m.churn || 0]));
  report.informationTheory = {
    codeEntropy: codeEntropy(changes),
    normalizedEntropy: normalizedCodeEntropy(changes),
    shannonEntropy: shannonEntropy(modules.map(m => m.churn || 0).map(c => c / Math.max(1, modules.reduce((s, mm) => s + (mm.churn || 0), 0)))),
    renyiEntropy: renyiEntropy(modules.map(m => (m.churn || 0) / Math.max(1, modules.reduce((s, mm) => s + (mm.churn || 0), 0)))),
    tsallisEntropy: tsallisEntropy(modules.map(m => (m.churn || 0) / Math.max(1, modules.reduce((s, mm) => s + (mm.churn || 0), 0))))
  };

  // Complexity
  const complexities = modules.map(m => m.complexity || 0);
  report.complexity = {
    average: complexities.reduce((a, b) => a + b, 0) / Math.max(1, complexities.length),
    max: Math.max(...complexities, 0),
    min: Math.min(...complexities, 0),
    zScoreAnomalies: zScoreAnomaly(complexities)
  };

  // Graph
  if (dependencyGraph.size > 0) {
    report.graph = {
      coupling: Object.fromEntries(couplingMetrics(dependencyGraph)),
      sccs: stronglyConnectedComponents(dependencyGraph),
      cycles: detectCircularDependencies(dependencyGraph),
      topologicalSort: topologicalSort(dependencyGraph),
      pageRank: Object.fromEntries(pageRank(dependencyGraph))
    };
  }

  // Statistics
  report.statistics = {
    changeFrequency: changeFrequency(modules.map(m => m.churn || 0)),
    hotspots: hotSpotDetection(modules),
    iqrOutliers: iqrOutliers(complexities)
  };

  // Formal
  if (Object.keys(thresholds).length > 0) {
    const avgMetrics = {
      complexity: report.complexity.average,
      churn: modules.reduce((s, m) => s + (m.churn || 0), 0) / Math.max(1, modules.length)
    };
    report.formal = {
      thresholdCompliance: thresholdCompliance(avgMetrics, thresholds),
      checkInvariants: checkInvariants(avgMetrics, thresholds)
    };
  }

  // Technical debt
  const totalDebt = modules.reduce((s, m) => s + technicalDebtEstimation({ complexity: m.complexity || 0, lines: m.lines || 0, churn: m.churn || 0 }).adjustedDebt, 0);
  report.technicalDebt = {
    total: Math.round(totalDebt * 100) / 100,
    average: Math.round((totalDebt / Math.max(1, modules.length)) * 100) / 100,
    compounding: debtCompounding(totalDebt, 0.05, 12)
  };

  // Quality
  const qualityScores = modules.map(m => moduleQualityScore({ cyclomaticComplexity: m.complexity || 0, halsteadVolume: m.halsteadVolume || 1000, codeEntropy: m.entropy || 0.5, lines: m.lines || 100, coverage: m.coverage || 0.5 }));
  report.quality = {
    scores: qualityScores,
    average: Math.round(qualityScores.reduce((a, b) => a + b, 0) / Math.max(1, qualityScores.length) * 100) / 100,
    trend: qualityTrend(qualityScores)
  };

  // Churn
  report.churn = {
    temporalCoupling: temporalCoupling([{ modules: modules.map(m => m.name) }]),
    modificationProbability: Object.fromEntries(modificationProbability(modules.map(m => m.name), [{ modules: modules.map(m => m.name) }]))
  };

  // Architecture
  if (Object.keys(dependencyGraph).length > 0 || dependencyGraph.size > 0) {
    report.architecture = {
      packageMetrics: Object.fromEntries(packageMetrics(dependencyGraph)),
      layerViolations: layerViolations({}, {})
    };
  }

  // Predictive
  report.predictive = {
    defectPredictions: modules.map(m => ({ name: m.name, ...defectPrediction({ complexity: m.complexity || 0, churn: m.churn || 0, lines: m.lines || 0, coverage: m.coverage || 0.5 }) })),
    riskScores: modules.map(m => ({ name: m.name, ...riskScore({ complexity: m.complexity || 0, churn: m.churn || 0, size: m.lines || 0, coverage: m.coverage || 0.5, duplication: m.duplication || 0 }) }))
  };

  return report;
}

module.exports = {
  // Information theory
  shannonEntropy, renyiEntropy, tsallisEntropy, jointEntropy, conditionalEntropy,
  mutualInformation, klDivergence, jsDivergence, crossEntropy, perplexity,
  entropyRate, codeEntropy, normalizedCodeEntropy, informationGain,
  // Complexity theory
  halsteadMetrics, cyclomaticComplexity, cognitiveComplexity, essentialComplexity,
  maintainabilityIndex, maintainabilityIndexVS,
  // Graph theory
  couplingMetrics, pageRank, betweennessCentrality, stronglyConnectedComponents,
  topologicalSort, detectCircularDependencies,
  // Statistical methods
  zScoreAnomaly, iqrOutliers, movingAverage, exponentialMovingAverage,
  linearRegression, pearsonCorrelation, spearmanCorrelation,
  // Formal methods
  checkInvariants, verifyProperty, thresholdCompliance,
  // Technical debt
  technicalDebtEstimation, debtCompounding,
  // Quality metrics
  moduleQualityScore, compositeQualityScore, qualityTrend,
  // Code churn
  changeFrequency, hotSpotDetection, temporalCoupling,
  // Architecture
  layerViolations, packageMetrics,
  // Predictive
  defectPrediction, riskScore, modificationProbability,
  // Comprehensive
  generateComprehensiveReport
};