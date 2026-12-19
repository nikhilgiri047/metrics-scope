'use strict';

const http = require('node:http');
const advanced = require('./advanced.js');
const fs = require('node:fs');
const path = require('node:path');

function arg(name, args) {
  const i = args.indexOf(name);
  if (i === -1) return null;
  return args[i + 1] ?? null;
}

function hasFlag(name, args) { return args.includes(name); }

const args = process.argv.slice(2);
const cmd = args[0] || 'serve';

if (cmd === 'serve') {
  const port = parseInt(arg('--port', args) || '3000', 10);
  startServer(port).then(() => console.log(`MetricsScope running on http://localhost:${port}`));
} else if (cmd === 'analyze') {
  const section = arg('--section', args) || 'all';
  let result;

  switch (section) {
    case 'entropy':
      result = analyzeEntropy(args);
      break;
    case 'complexity':
      result = analyzeComplexity(args);
      break;
    case 'graph':
      result = analyzeGraph(args);
      break;
    case 'statistics':
      result = analyzeStatistics(args);
      break;
    case 'debt':
      result = analyzeDebt(args);
      break;
    case 'quality':
      result = analyzeQuality(args);
      break;
    case 'predictive':
      result = analyzePredictive(args);
      break;
    case 'churn':
      result = analyzeChurn(args);
      break;
    case 'all':
    default:
      result = analyzeAll(args);
      break;
  }

  console.log(result);
} else if (cmd === 'test') {
  console.log('Running tests...');
  const { execSync } = require('child_process');
  try {
    const output = execSync('node tests/run.js', { cwd: path.resolve(__dirname) });
    console.log(output.toString());
  } catch (e) {
    console.error(e.stdout?.toString() || e.message);
  }
} else {
  console.log('Usage: metrics-scope [serve|analyze|test]');
  console.log('');
  console.log('Commands:');
  console.log('  serve --port 3000    Start HTTP server');
  console.log('  analyze --section entropy     Compute entropy metrics');
  console.log('  analyze --section complexity  Compute complexity metrics');
  console.log('  analyze --section graph       Compute graph metrics');
  console.log('  analyze --section statistics  Compute statistical metrics');
  console.log('  analyze --section debt        Compute technical debt');
  console.log('  analyze --section quality     Compute quality scores');
  console.log('  analyze --section predictive  Compute predictive metrics');
  console.log('  analyze --section churn       Compute churn analysis');
  console.log('  analyze --section all         Compute all metrics');
  console.log('');
  console.log('Examples:');
  console.log('  metrics-scope serve');
  console.log('  metrics-scope analyze --section complexity --code "function foo() { return 1; }"');
}

async function startServer(port) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);

    if (url.pathname === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>MetricsScope CLI</title>
        <style>
          body { font-family: 'DM Sans', sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; background: #0a0a0f; color: #e8e8f0; }
          .endpoint { background: #161620; border: 1px solid #2a2a3a; border-radius: 8px; padding: 1rem; margin: 1rem 0; }
          .method { color: #00d4aa; font-weight: bold; }
          .param { color: #6b6b80; margin-right: 1rem; }
          button { background: #00d4aa; color: #0a0a0f; border: none; border-radius: 4px; padding: 0.5rem 1rem; cursor: pointer; }
        </style>
      </head><body>
        <h1>MetricsScope CLI</h1>
        <p>Run metrics offline with zero dependencies</p>
        <div class="endpoint">
          <h3>Serve</h3>
          <button onclick="window.location.reload()">Server running...</button>
        </div>
        <div class="endpoint">
          <h3>Analyze</h3>
          <button onclick="fetch('/analyze?section=entropy').then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try entropy endpoint</button>
        </div>
        <pre id="output" style="background:#12121a;padding:1rem;border-radius:8px;overflow:auto;">CLI started</pre>
        <script>
          async function tryFetch(path) { const r = await fetch(path); const d = await r.text(); document.querySelector('pre').textContent = d; }
        </script>
      </body></html>`);
    } else if (url.pathname === '/analyze') {
      if (req.method === 'GET') {
        const body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
          const params = new URLSearchParams(url.search);
          const section = params.get('section') || 'all';
          const code = params.get('code') || 'function foo() { return 1; }';
          let result;
          switch (section) {
            case 'entropy':
              result = `Shannon: ${Math.round(advanced.shannonEntropy([0.25, 0.25, 0.25, 0.25]) * 1000) / 1000}`;
              break;
            case 'complexity':
              result = `Cyclomatic: ${advanced.cyclomaticComplexity(code)}`;
              break;
            case 'all':
          default:
              result = 'Use CLI analyze command';
              break;
          }
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(result);
        });
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve) => {
    server.listen(port, () => {
      console.log(`MetricsScope CLI server running on http://localhost:${port}`);
      resolve(server);
    });
  });
}

function analyzeEntropy(args) {
  const p = arg('--probabilities', args) || '0.25,0.25,0.25,0.25';
  const probabilities = p.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (probabilities.length === 0) return 'No probabilities configured';
  const total = probabilities.reduce((a, b) => a + b, 0);
  const normProbs = total > 0 ? probabilities.map(v => v / total) : probabilities.map(() => 0);
  return `Shannon Entropy: ${Math.round(advanced.shannonEntropy(normProbs) * 1000) / 1000} bits\nRenyi Entropy (2): ${Math.round(advanced.renyiEntropy(normProbs, 2) * 1000) / 1000}\nTsallis Entropy (2): ${Math.round(advanced.tsallisEntropy(normProbs, 2) * 1000) / 1000}\nMax Entropy: ${Math.log2(probabilities.length)} bits`;
}

function analyzeComplexity(args) {
  const code = arg('--code', args) || 'function foo() { return 1; }';
  const cc = advanced.cyclomaticComplexity(code);
  const halstead = advanced.halsteadMetrics(
    (code.match(/[(){}]/g) || []).length,
    (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length,
    (code.match(/[(){}]/g) || []).length,
    (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length
  );
  const mi = Math.round(
    advanced.maintainabilityIndex(halstead.volume, cc, code.split(/\n/).length || 1) * 100
  ) / 100;
  return `Cyclomatic Complexity: ${cc}\nHalstead Volume: ${halstead.volume.toFixed(2)}\nDifficulty: ${halstead.difficulty.toFixed(3)}\nEffort: ${halstead.effort.toFixed(2)} person-min\nEstimated Bugs: ${halstead.estimatedBugs.toFixed(3)}\nDevelopment Time: ${halstead.time.toFixed(2)} min\nMaintainability Index: ${mi}\nLength (N): ${halstead.N}\nVocabulary (n): ${halstead.n}`;
}

function analyzeGraph(args) {
  const depsStr = arg('--dependencies', args) || 'module-a-module-b-module-c';
  const deps = depsStr.split('-').filter(d => d.trim()).map(d => d.trim()).filter((v, i, a) => a.indexOf(v) === i);
  const depMap = new Map();
  for (let i = 0; i < deps.length; i++) {
    const depsForI = deps.slice(i + 1);
    if (depsForI.length > 0) {
      depMap.set(deps[i], depsForI);
    }
  }
  if (depMap.size === 0) return 'No dependencies configured';
  
  const cm = advanced.couplingMetrics(depMap);
  const bc = advanced.betweennessCentrality(depMap);
  const sccs = advanced.stronglyConnectedComponents(depMap);
  const cycles = advanced.detectCircularDependencies(depMap);
  const pr = [...advanced.pageRank(depMap).values()].map(r => Math.round(r * 100) / 100);
  
  let output = `Coupling Metrics:\n`;
  for (const [m, v] of cm) {
    output += `  ${m}: afferent=${v.afferent}, efferent=${v.efferent}, instability=${v.instability}\n`;
  }
  output += `\nBetweenness Centrality:\n`;
  for (const [m, v] of bc) {
    output += `  ${m}: ${v}\n`;
  }
  output += `\nStrongly Connected Components:\n`;
  for (const scc of sccs) {
    output += `  ${scc.join(' -> ')}\n`;
  }
  output += `\nCycles Detected: ${cycles.cycleCount}\n`;
  output += `\nPageRank Top 5:\n`;
  const sortedPr = [...pr.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  for (const [i, r] of sortedPr) {
    output += `  Module ${i}: ${r}\n`;
  }
  
  return output;
}

function analyzeStatistics(args) {
  const valuesStr = arg('--values', args) || '1,2,3,4,5,6,7,8,9,10';
  const values = valuesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (values.length === 0) return 'No values configured';
  
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((s, v) => s + Math.pow(v - mean, 2), 0) / values.length;
  const std = Math.sqrt(variance);
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length * 0.25)];
  const q3 = sorted[Math.floor(sorted.length * 0.75)];
  const iqr = q3 - q1;
  const lower = q1 - 1.5 * iqr;
  const upper = q3 + 1.5 * iqr;
  let outliers = [];
  for (const v of values) if (v < lower || v > upper) outliers.push(v);
  
  let output = `Mean: ${Math.round(mean * 100) / 100}\n`;
  output += `Median: ${sorted[Math.floor(sorted.length / 2)]}\n`;
  output += `Std Dev: ${Math.round(std * 100) / 100}\n`;
  output += `Variance: ${Math.round(variance * 100) / 100}\n`;
  output += `Q1: ${q1}, Q3: ${q3}, IQR: ${iqr}\n`;
  output += `Lower Bound: ${lower}, Upper Bound: ${upper}\n`;
  output += `Outliers (${outliers.length}): ${outliers.join(', ')}\n`;
  output += `Pearson r: ${values.length > 1 ? Math.round(advanced.pearsonCorrelation(values, values) * 1000) / 1000 : 'N/A'}\n`;
  
  return output;
}

function analyzeDebt(args) {
  const complexity = parseInt(arg('--complexity', args) || '5', 10);
  const lines = parseInt(arg('--lines', args) || '500', 10);
  const churn = parseInt(arg('--churn', args) || '20', 10);
  const debt = advanced.technicalDebtEstimation({ complexity, lines, churn });
  const compound = advanced.debtCompounding(debt.baseDebt, 0.05, 12);
  
  return `Technical Debt Estimation:\n  Base Debt: ${Math.round(debt.baseDebt * 100) / 100} person-hours\n  Adjusted Debt: ${Math.round(debt.adjustedDebt * 100) / 100} person-hours\n  Monthly Interest: ${Math.round(debt.monthlyInterest * 100) / 100} person-hours\n  Payback Period: ${Math.round(debt.paybackPeriod * 10) / 10} years\n  Estimation Model: ${debt.estimationModel}`;
}

function analyzeQuality(args) {
  const complexity = parseInt(arg('--complexity', args) || '5', 10);
  const halsteadVolume = parseFloat(arg('--halsteadVolume', args) || '800', 10);
  const codeEntropy = parseFloat(arg('--codeEntropy', args) || '0.5', 10);
  const lines = parseInt(arg('--lines', args) || '300', 10);
  const coverage = parseFloat(arg('--coverage', args) || '0.5', 10);
  const duplication = parseFloat(arg('--duplication', args) || '0', 10);
  
  const score = advanced.moduleQualityScore({ cyclomaticComplexity: complexity, halsteadVolume, codeEntropy, lines, coverage, duplication });
  const composite = advanced.compositeQualityScore({
    cyclomaticComplexity: complexity,
    halsteadVolume,
    codeEntropy,
    lines,
    coverage,
    duplication
  }, { complexity: 0.3, churn: 0.2, size: 0.15, coverage: -0.2, duplication: 0.15 });
  
  return `Module Quality Score: ${score}\nComposite Quality Score: ${composite}\nFactors: complexity=${complexity}, halsteadVolume=${halsteadVolume}, codeEntropy=${codeEntropy}, lines=${lines}, coverage=${coverage}, duplication=${duplication}`;
}

function analyzePredictive(args) {
  const complexity = parseInt(arg('--complexity', args) || '5', 10);
  const churn = parseInt(arg('--churn', args) || '20', 10);
  const lines = parseInt(arg('--lines', args) || '500', 10);
  const coverage = parseFloat(arg('--coverage', args) || '0.5', 10);
  
  const risk = advanced.defectPrediction({ complexity, churn, lines, coverage });
  const rs = advanced.riskScore({ complexity, churn, size: lines, coverage, duplication: 0 });
  
  return `Defect Prediction:\n  Defect Probability: ${risk.defectProbability}\n  Risk Level: ${risk.riskLevel}\n\nRisk Score:\n  Score: ${rs.score}\n  Risk Level: ${rs.riskLevel}\n\nFactors: complexity=${complexity}, churn=${churn}, lines=${lines}, coverage=${coverage}`;
}

function analyzeChurn(args) {
  const changesStr = arg('--changes', args) || '5,3,8,6,2,7,4,9,1,5';
  const changes = changesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (changes.length === 0) return 'No changes configured';
  
  const freq = advanced.changeFrequency(changes);
  const hotspots = advanced.hotSpotDetection(changes.map(c => ({ complexity: 5, churn: c, lines: 100, coverage: 0.5, duplication: 0 })));
  
  return `Change Frequency:\n  Mean: ${Math.round(freq.mean * 100) / 100}\n  Coefficient of Variation: ${freq.coefficientOfVariation}\n  Burstiness: ${freq.burstiness}\n\nHotspot Detection:\n  Hotspot Count: ${hotspots.hotspotCount}\n  Top Hotspots: ${JSON.stringify(hotspots.ranked.slice(0, 3))}`;
}

function analyzeAll(args) {
  const code = arg('--code', args) || 'function foo() { return 1; }';
  const depsStr = arg('--dependencies', args) || 'module-a-module-b-module-c';
  const valuesStr = arg('--values', args) || '1,2,3,4,5,6,7,8,9,10';
  
  let output = '=== MetricsScope Comprehensive Report ===\n\n';
  
  // Entropy
  const p = '0.25,0.25,0.25,0.25';
  const probabilities = p.split(',').map(v => parseFloat(v));
  output += `--- Information Theory ---\n`;
  output += `Shannon Entropy: ${Math.round(advanced.shannonEntropy(probabilities) * 1000) / 1000} bits\n`;
  output += `Renyi Entropy (2): ${Math.round(advanced.renyiEntropy(probabilities, 2) * 1000) / 1000}\n`;
  output += `Tsallis Entropy (2): ${Math.round(advanced.tsallisEntropy(probabilities, 2) * 1000) / 1000}\n\n`;
  
  // Complexity
  output += `--- Complexity Theory ---\n`;
  output += `Cyclomatic Complexity: ${advanced.cyclomaticComplexity(code)}\n`;
  const hs = advanced.halsteadMetrics(
    (code.match(/[(){}]/g) || []).length,
    (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length,
    (code.match(/[(){}]/g) || []).length,
    (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length
  );
  output += `Halstead Volume: ${hs.volume.toFixed(2)}, Difficulty: ${hs.difficulty.toFixed(3)}, Effort: ${hs.effort.toFixed(2)}\n`;
  output += `Maintainability Index: ${Math.round(advanced.maintainabilityIndex(hs.volume, advanced.cyclomaticComplexity(code), code.split(/\n/).length || 1) * 100) / 100}\n\n`;
  
  // Graph
  const deps = depsStr.split('-').filter(d => d.trim()).map(d => d.trim()).filter((v, i, a) => a.indexOf(v) === i);
  const depMap = new Map();
  for (let i = 0; i < deps.length; i++) {
    const depsForI = deps.slice(i + 1);
    if (depsForI.length > 0) depMap.set(deps[i], depsForI);
  }
  if (depMap.size > 0) {
    output += `--- Graph Theory ---\n`;
    const cm = advanced.couplingMetrics(depMap);
    output += `Coupling Count: ${Object.keys(cm).length}\n`;
    output += `PageRank computed: ${[...advanced.pageRank(depMap).values()].length} entries\n`;
    output += `SCCs: ${advanced.stronglyConnectedComponents(depMap).length}\n`;
    output += `Cycles: ${advanced.detectCircularDependencies(depMap).cycleCount}\n`;
  }
  
  // Statistics
  output += `--- Statistics ---\n`;
  output += `Mean: ${valuesStr.split(',').reduce((a,b)=>parseFloat(a)+parseFloat(b),0)/valuesStr.split(',').length}\n`;
  output += `Pearson r: ${valuesStr.split(',').length > 1 ? Math.round(advanced.pearsonCorrelation(valuesStr.split(',').map(v=>parseFloat(v)), valuesStr.split(',').map(v=>parseFloat(v))) * 1000) / 1000 : 'N/A'}\n\n`;
  
  // Technical debt
  output += `--- Technical Debt ---\n`;
  const debt = advanced.technicalDebtEstimation({ complexity: 5, lines: 500, churn: 20 });
  output += `Base Debt: ${Math.round(debt.baseDebt * 100) / 100} person-hours\n`;
  output += `Adjusted Debt: ${Math.round(debt.adjustedDebt * 100) / 100} person-hours\n\n`;
  
  // Quality
  output += `--- Quality Metrics ---\n`;
  const score = advanced.moduleQualityScore({ cyclomaticComplexity: 5, halsteadVolume: 800, codeEntropy: 0.5, lines: 300 });
  output += `Module Quality Score: ${score}\n\n`;
  
  // Predictive
  output += `--- Predictive Analytics ---\n`;
  const risk = advanced.defectPrediction({ complexity: 5, churn: 20, lines: 500, coverage: 0.5 });
  output += `Defect Risk Probability: ${risk.defectProbability}\n`;
  output += `Risk Level: ${risk.riskLevel}\n\n`;
  
  // Churn
  output += `--- Code Churn ---\n`;
  const changes = [5,3,8,6,2,7,4,9,1,5];
  output += `Mean Change Frequency: ${Math.round(advanced.changeFrequency(changes).mean * 100) / 100}\n`;
  
  output += `\n=== End of Report ===`;
  return output;
}