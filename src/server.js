'use strict';

const http = require('node:http');
const advanced = require('./advanced.js');

function parseBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body));
  });
}

async function handleAnalyze(req) {
  const body = await parseBody(req);
  const params = new URLSearchParams(body);

  const section = params.get('section') || 'all';
  const results = {};

  // Information theory
  if (section === 'all' || section === 'entropy') {
    const p = params.get('probabilities') || '0.25,0.25,0.25,0.25';
    const probabilities = p.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
    if (probabilities.length > 0) {
      const total = probabilities.reduce((a, b) => a + b, 0);
      const normProbs = probabilities.map(v => total > 0 ? v / total : 0);
      results.shannonEntropy = Math.round(advanced.shannonEntropy(normProbs) * 1000) / 1000;
      results.renyiEntropy = Math.round(advanced.renyiEntropy(normProbs, 2) * 1000) / 1000;
      results.tsallisEntropy = Math.round(advanced.tsallisEntropy(normProbs, 2) * 1000) / 1000;
      results.maxEntropy = Math.log2(probabilities.length) || 0;
    }
  }

  // Complexity theory
  if (section === 'all' || section === 'complexity') {
    const code = params.get('code') || 'function foo() { return 1; }';
    results.cyclomatic = advanced.cyclomaticComplexity(code);
    results.halstead = advanced.halsteadMetrics(
      (code.match(/[(){}]/g) || []).length,
      (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length,
      (code.match(/[(){}]/g) || []).length,
      (code.match(/[a-zA-Z_$][a-zA-Z0-9_$]*/g) || []).length
    );
    results.maintainability = Math.round(
      advanced.maintainabilityIndex(
        results.halstead ? results.halstead.volume : 1000,
        results.cyclomatic,
        code.split(/\n/).length || 1
      ) * 100
    ) / 100;
  }

  // Graph theory
  if (section === 'all' || section === 'graph') {
    const depsStr = params.get('dependencies') || 'module-a,module-b,module-c';
    const deps = depsStr.split(',').filter(d => d.trim()).map(d => d.trim()).filter((v, i, a) => a.indexOf(v) === i);
    const depMap = new Map();
    for (let i = 0; i < deps.length; i++) {
      const depsForI = deps.slice(i + 1);
      if (depsForI.length > 0) {
        depMap.set(deps[i], depsForI);
      }
    }
    if (depMap.size > 0) {
      const cm = advanced.couplingMetrics(depMap);
      const pageRank = [...advanced.pageRank(depMap).values()].map(r => Math.round(r * 100) / 100);
      results.coupling = Object.fromEntries([...cm.entries()].map(([k, v]) => [k, { afferent: v.afferent, efferent: v.efferent, instability: v.instability }]));
      results.pageRank = pageRank;
    }
  }

  // Statistical methods
  if (section === 'all' || section === 'statistics') {
    const valuesStr = params.get('values') || '1,2,3,4,5,6,7,8,9,10';
    const values = valuesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
    if (values.length > 0) {
      const { mean, std, anomalies } = advanced.zScoreAnomaly(values, 2);
      results.statistics = {
        mean: Math.round(mean * 100) / 100,
        std: Math.round(std * 100) / 100,
        pearsonCorrelation: values.length > 1 ? Math.round(advanced.pearsonCorrelation(values, values) * 1000) / 1000 : 0,
        movingAverage: advanced.movingAverage(values, 3).map(v => Math.round(v * 100) / 100)
      };
    }
  }

  // Technical debt
  if (section === 'all' || section === 'debt') {
    const complexity = parseInt(params.get('complexity') || '5', 10);
    const lines = parseInt(params.get('lines') || '500', 10);
    const churn = parseInt(params.get('churn') || '20', 10);
    const debt = advanced.technicalDebtEstimation({ complexity, lines, churn });
    const compound = advanced.debtCompounding(debt.baseDebt, 0.05, 12);
    results.technicalDebt = {
      base: debt.baseDebt,
      adjusted: debt.adjustedDebt,
      monthlyInterest: debt.monthlyInterest,
      paybackPeriod: debt.paybackPeriod,
      compounding: compound.totalInterest
    };
  }

  // Quality metrics
  if (section === 'all' || section === 'quality') {
    const complexity = parseInt(params.get('complexity') || '5', 10);
    const halsteadVolume = parseFloat(params.get('halsteadVolume') || '800', 10);
    const codeEntropy = parseFloat(params.get('codeEntropy') || '0.5', 10);
    const lines = parseInt(params.get('lines') || '300', 10);
    const coverage = parseFloat(params.get('coverage') || '0.5', 10);
    const duplication = parseFloat(params.get('duplication') || '0', 10);
    const score = advanced.moduleQualityScore({ cyclomaticComplexity: complexity, halsteadVolume, codeEntropy, lines, coverage, duplication });
    const composite = advanced.compositeQualityScore({
      cyclomaticComplexity: complexity,
      halsteadVolume,
      codeEntropy,
      lines,
      coverage,
      duplication
    }, { complexity: 0.3, churn: 0.2, size: 0.15, coverage: -0.2, duplication: 0.15 });
    results.quality = { moduleScore: score, compositeScore: composite };
  }

  // Predictive
  if (section === 'all' || section === 'predictive') {
    const complexity = parseInt(params.get('complexity') || '5', 10);
    const churn = parseInt(params.get('churn') || '20', 10);
    const lines = parseInt(params.get('lines') || '500', 10);
    const coverage = parseFloat(params.get('coverage') || '0.5', 10);
    const risk = advanced.defectPrediction({ complexity, churn, lines, coverage });
    const rs = advanced.riskScore({ complexity, churn, size: lines, coverage, duplication: 0 });
    results.predictive = { defectProbability: risk.defectProbability, riskLevel: risk.riskLevel, riskScore: rs.score, riskLevel2: rs.riskLevel };
  }

  // Code churn
  if (section === 'all' || section === 'churn') {
    const changesStr = params.get('changes') || '5,3,8,6,2,7,4,9,1,5';
    const changes = changesStr.split(',').map(v => parseFloat(v)).filter(v => !isNaN(v));
    if (changes.length > 0) {
      const freq = advanced.changeFrequency(changes);
      const hotspots = advanced.hotSpotDetection(changes.map(c => ({ complexity: 5, churn: c, lines: 100, coverage: 0.5, duplication: 0 })));
      results.churn = { mean: Math.round(freq.mean * 100) / 100, coefficientOfVariation: freq.coefficientOfVariation, burstiness: freq.burstiness, hotspotCount: hotspots.hotspotCount };
    }
  }

  return JSON.stringify(results, null, 2);
}

function startServer(port) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);

    if (url.pathname === '/' && req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>MetricsScope API</title>
        <style>
          body { font-family: 'DM Sans', sans-serif; max-width: 800px; margin: 2rem auto; padding: 0 1rem; background: #0a0a0f; color: #e8e8f0; }
          .endpoint { background: #161620; border: 1px solid #2a2a3a; border-radius: 8px; padding: 1rem; margin: 1rem 0; }
          .method { color: #00d4aa; font-weight: bold; }
          .param { color: #6b6b80; margin-right: 1rem; }
          button { background: #00d4aa; color: #0a0a0f; border: none; border-radius: 4px; padding: 0.5rem 1rem; cursor: pointer; margin-right: 0.5rem; }
        </style>
      </head><body>
        <h1>MetricsScope API</h1>
        <p>Run metrics offline with zero dependencies</p>
        <div class="endpoint">
          <h3>GET /</h3>
          <p>This help page</p>
        </div>
        <div class="endpoint">
          <h3>GET /analyze?section=...</h3>
          <p>Sections: entropy, complexity, graph, statistics, debt, quality, predictive, churn, all</p>
          <button onclick="fetch('/analyze?section=entropy').then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try entropy</button>
          <button onclick="fetch('/analyze?section=complexity&code=function+foo+%7B+return+1%3B+%7D').then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try complexity</button>
          <button onclick="fetch('/analyze?section=all').then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try all</button>
        </div>
        <div class="endpoint">
          <h3>POST /analyze</h3>
          <p>POST with form data for compute</p>
          <button onclick="fetch('/analyze',{method:'POST',body:'section=complexity&code=function+foo+%7B+return+1%3B+%7D'}).then(r=>r.text()).then(t=>document.querySelector('pre').textContent=t)">Try POST</button>
        </div>
        <pre id="output" style="background:#12121a;padding:1rem;border-radius:8px;overflow:auto;">Open an endpoint above to see results</pre>
      </body></html>`);
    } else if (url.pathname === '/analyze') {
      if (req.method === 'GET') {
        const result = await handleAnalyze(req);
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(result);
      } else if (req.method === 'POST') {
        const result = await handleAnalyze(req);
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end(result);
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
    } else {
      res.writeHead(404);
      res.end('Not found');
    }
  });

  return new Promise((resolve, reject) => {
    server.listen(port, () => {
      console.log(`MetricsScope server running on http://localhost:${port}`);
      resolve(server);
    });
    server.on('error', reject);
  });
}

module.exports = { startServer, handleAnalyze };