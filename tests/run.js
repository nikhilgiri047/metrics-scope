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
process.exit(failed > 0 ? 1 : 0);