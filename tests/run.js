// metrics-scope test suite
// Pure function tests, zero external dependencies

const {
  halsteadMetrics,
  cyclomaticComplexity,
  maintainabilityIndex,
  shannonEntropy,
  codeEntropy,
  couplingMetrics,
  technicalDebtEstimation,
  moduleQualityScore
} = require('../src/index.js');

let passed = 0;
let failed = 0;

function assert(condition, name) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.log(`  ✗ ${name}`);
  }
}

console.log("=== Halstead Metrics ===");
{
  const { n, N, volume, difficulty, effort, estimatedBugs, time } = halsteadMetrics(10, 20, 100, 200);
  assert(n === 30, "n = 30 (distinct operators+operands)");
  assert(N === 300, "N = 300 (total operators+operands)");
  assert(volume > 0, "volume > 0");
  assert(difficulty >= 0, "difficulty >= 0");
  assert(effort > 0, "effort > 0");
  assert(estimatedBugs > 0, "estimatedBugs > 0");
  assert(time > 0, "time > 0");
}

console.log("\n=== Cyclomatic Complexity ===");
{
  const simple = "function foo() { return 1; }";
  const complex = "function bar() { if (a > b) { while (x < y) { switch (z) { case 1: return 1; } } } }";
  assert(cyclomaticComplexity(simple) >= 1, "simple function has complexity >= 1");
  assert(cyclomaticComplexity(complex) >= cyclomaticComplexity(simple), "complex function has higher complexity");
}

console.log("\n=== Maintainability Index ===");
{
  const mi = maintainabilityIndex(500, 5, 200);
  assert(mi >= 0 && mi <= 100, "MI in range 0-100");
}

console.log("\n=== Shannon Entropy ===");
{
  const uniform = [0.25, 0.25, 0.25, 0.25];
  const result = shannonEntropy(uniform);
  assert(Math.abs(result - 2) < 0.1, "uniform distribution entropy ~2 bits");
}

console.log("\n=== Code Entropy ===");
{
  const changes = new Map([["module-a", 10], ["module-b", 10], ["module-c", 10]]);
  const ce = codeEntropy(changes);
  assert(ce > 0, "code entropy > 0 for uniform distribution");
}

console.log("\n=== Coupling Metrics ===");
{
  const deps = new Map([
    ["module-a", ["module-b", "module-c"]],
    ["module-b", ["module-c"]],
    ["module-c", []]
  ]);
  const cm = couplingMetrics(deps);
  assert(cm.has("module-a"), "coupling metrics for module-a");
  assert(cm.get("module-a").afferent >= 0, "afferent >= 0");
  assert(cm.get("module-a").efferent >= 0, "efferent >= 0");
}

console.log("\n=== Technical Debt Estimation ===");
{
  const debt = technicalDebtEstimation({ complexity: 10, lines: 500, churn: 20 });
  assert(debt.adjustedDebt > 0, "debt > 0");
  assert(typeof debt.baseDebt === "number", "baseDebt is number");
}

console.log("\n=== Module Quality Score ===");
{
  const qs = moduleQualityScore({ cyclomaticComplexity: 5, halsteadVolume: 800, codeEntropy: 0.6, lines: 300 });
  assert(qs >= 0 && qs <= 100, "quality score in 0-100");
}

console.log(`\n=== Results: ${passed} passed, ${failed} failed ===`);
// ====== Advanced Features Tests ======
const advanced = require('../src/advanced.js');

console.log("\n=== Information Theory ===");
{
  const probs = [0.25, 0.25, 0.25, 0.25];
  assert(Math.abs(advanced.shannonEntropy(probs) - 2) < 0.01, "Shannon entropy of uniform = 2 bits");
  assert(advanced.renyiEntropy(probs, 2) >= 0, "Renyi entropy >= 0");
  assert(advanced.tsallisEntropy(probs, 2) >= 0, "Tsallis entropy >= 0");
  assert(advanced.klDivergence(probs, probs) < 0.01, "KL divergence of identical = 0");
  assert(advanced.jsDivergence(probs, probs) < 0.01, "JS divergence of identical = 0");
  assert(advanced.crossEntropy(probs, probs) >= 0, "Cross entropy >= 0");
  assert(advanced.perplexity(probs) > 0, "Perplexity > 0");
}

console.log("\n=== Complexity Theory ===");
{
  const code = "function foo() { if (x > 0) { for (let i=0; i<x; i++) { return i; } } }";
  assert(advanced.cyclomaticComplexity(code) >= 1, "Cyclomatic complexity >= 1");
  assert(advanced.cognitiveComplexity(code) >= 0, "Cognitive complexity >= 0");
  const hs = advanced.halsteadMetrics(5, 10, 15, 25);
  assert(hs.volume > 0, "Halstead volume > 0");
  assert(hs.difficulty >= 0, "Halstead difficulty >= 0");
  assert(hs.effort > 0, "Halstead effort > 0");
  const mi = advanced.maintainabilityIndex(hs.volume, 5, 100);
  assert(mi >= 0 && mi <= 100, "Maintainability index in 0-100");
}

console.log("\n=== Graph Theory ===");
{
  const graph = new Map([["a", ["b", "c"]], ["b", ["c"]], ["c", []]]);
  const cm = advanced.couplingMetrics(graph);
  assert(cm.has("a"), "coupling metrics has 'a'");
  const bc = advanced.betweennessCentrality(graph);
  assert(bc.has("a"), "betweenness centrality has 'a'");
  const sccs = advanced.stronglyConnectedComponents(graph);
  assert(Array.isArray(sccs), "SCCs is array");
  const cycles = advanced.detectCircularDependencies(graph);
  assert(cycles.cycleCount >= 0, "cycle count >= 0");
  const topo = advanced.topologicalSort(graph);
  assert(Array.isArray(topo.order), "topological sort order is array");
}

console.log("\n=== Statistical Methods ===");
{
  const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const { mean, std, anomalies } = advanced.zScoreAnomaly(values, 2);
  assert(mean === 5.5, "mean = 5.5");
  assert(std > 0, "std > 0");
  assert(Array.isArray(anomalies), "anomalies is array");
  const { outliers } = advanced.iqrOutliers(values);
  assert(Array.isArray(outliers), "outliers is array");
  const ma = advanced.movingAverage(values, 3);
  assert(ma.length === values.length, "moving average length matches");
  const ema = advanced.exponentialMovingAverage(values, 0.3);
  assert(ema.length === values.length, "EMA length matches");
  const lr = advanced.linearRegression([1,2,3,4,5], [2,4,6,8,10]);
  assert(Math.abs(lr.slope - 2) < 0.01, "linear regression slope = 2");
  assert(Math.abs(lr.rSquared - 1) < 0.01, "r-squared = 1");
  const r = advanced.pearsonCorrelation([1,2,3,4,5], [2,4,6,8,10]);
  assert(Math.abs(r - 1) < 0.01, "pearson correlation = 1");
}

console.log("\n=== Formal Methods ===");
{
  const metrics = { complexity: 5, churn: 20 };
  const thresholds = { complexity: { max: 10 }, churn: { max: 50 } };
  const result = advanced.checkInvariants(metrics, thresholds);
  assert(result.verified === true, "invariants verified");
  const tc = advanced.thresholdCompliance(metrics, thresholds);
  assert(tc.complianceRate === 1, "threshold compliance = 1");
}

console.log("\n=== Technical Debt ===");
{
  const debt = advanced.technicalDebtEstimation({ complexity: 10, lines: 1000, churn: 50, coverage: 0.5 });
  assert(debt.adjustedDebt > 0, "adjusted debt > 0");
  assert(debt.paybackPeriod > 0, "payback period > 0");
  const comp = advanced.debtCompounding(100, 0.05, 12);
  assert(comp.finalAmount > 100, "compounding final amount > principal");
}

console.log("\n=== Quality Metrics ===");
{
  const score = advanced.moduleQualityScore({ cyclomaticComplexity: 5, halsteadVolume: 800, codeEntropy: 0.5, lines: 300, coverage: 0.8, duplication: 0.1 });
  assert(score >= 0 && score <= 100, "quality score in 0-100");
  const composite = advanced.compositeQualityScore({ complexity: 5, churn: 20 }, { complexity: 0.5, churn: 0.5 });
  assert(composite >= 0, "composite score >= 0");
  const trend = advanced.qualityTrend([50, 55, 60, 65, 70]);
  assert(trend.trend === 'improving', "quality trend improving");
}

console.log("\n=== Code Churn ===");
{
  const changes = [5, 3, 8, 6, 2, 7, 4, 9, 1, 5];
  const freq = advanced.changeFrequency(changes);
  assert(freq.mean > 0, "change frequency mean > 0");
  const hotspots = advanced.hotSpotDetection(changes.map(c => ({ complexity: 5, churn: c, lines: 100, coverage: 0.5, duplication: 0 })));
  assert(hotspots.hotspotCount >= 0, "hotspot count >= 0");
  const tc = advanced.temporalCoupling([{ modules: ["a", "b"] }, { modules: ["a", "c"] }]);
  assert(typeof tc === 'object', "temporal coupling returns object");
}

console.log("\n=== Architecture ===");
{
  const graph = new Map([["a", ["b"]], ["b", ["c"]], ["c", []]]);
  const pm = advanced.packageMetrics(graph);
  assert(pm.has("a"), "package metrics has 'a'");
  const lv = advanced.layerViolations({ "a": ["b"] }, { "a": 0, "b": 1 });
  assert(lv.violationCount >= 0, "layer violations >= 0");
}

console.log("\n=== Predictive Analytics ===");
{
  const risk = advanced.defectPrediction({ complexity: 10, churn: 50, lines: 1000, coverage: 0.3 });
  assert(risk.defectProbability >= 0 && risk.defectProbability <= 1, "defect probability in 0-1");
  assert(['high', 'medium', 'low'].includes(risk.riskLevel), "valid risk level");
  const rs = advanced.riskScore({ complexity: 10, churn: 50, size: 1000, coverage: 0.3, duplication: 0.5 });
  assert(typeof rs.score === 'number', "risk score is number");
}

console.log("\n=== Comprehensive Report ===");
{
  const modules = [
    { name: "mod1", complexity: 5, churn: 10, lines: 200, coverage: 0.8, duplication: 0.1, halsteadVolume: 800, entropy: 0.5 },
    { name: "mod2", complexity: 15, churn: 30, lines: 500, coverage: 0.4, duplication: 0.3, halsteadVolume: 1200, entropy: 0.7 }
  ];
  const graph = new Map([["mod1", ["mod2"]], ["mod2", []]]);
  const report = advanced.generateComprehensiveReport({ modules, dependencyGraph: graph, changeHistory: [{ modules: ["mod1", "mod2"] }], thresholds: { complexity: { max: 10 } } });
  assert(typeof report === 'object', "report is object");
  assert(report.moduleCount === 2, "report has 2 modules");
  assert(report.informationTheory.codeEntropy >= 0, "code entropy >= 0");
  assert(report.quality.average >= 0, "quality average >= 0");
  assert(Array.isArray(report.predictive.defectPredictions), "defect predictions is array");
}

console.log(`\n=== Advanced Results: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
