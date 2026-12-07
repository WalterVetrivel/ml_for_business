/* Interactive Playground: Lab 1 (Churn Cost & Threshold) + Lab 2 (Live K-Means on 160 ConnectTel customers) */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, text) {
    var node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) { node.setAttribute(k, String(attrs[k])); });
    }
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function formatINR(num) {
    return '₹' + Math.round(num).toLocaleString('en-IN');
  }

  /* =====================================================================
     LAB 1: ConnectTel Churn Cost & Decision Threshold Explorer
     ===================================================================== */
  function initChurnLab() {
    var thrInput = document.getElementById('pg-thr');
    var offerInput = document.getElementById('pg-offer');
    var lossInput = document.getElementById('pg-loss');
    var costSvg = document.getElementById('pg-cost-svg');
    if (!thrInput || !costSvg || !window.FDP_DATA) return;

    var preds = window.FDP_DATA.churnTestPreds;
    var totalPos = preds.filter(function (p) { return p[1] === 1; }).length;

    function evalAt(thr, offerCost, lossCost) {
      var tp = 0, fp = 0, fn = 0, tn = 0;
      for (var i = 0; i < preds.length; i++) {
        var pred = preds[i][0] >= thr ? 1 : 0;
        var act = preds[i][1];
        if (pred === 1 && act === 1) tp++;
        else if (pred === 1 && act === 0) fp++;
        else if (pred === 0 && act === 1) fn++;
        else tn++;
      }
      var cost = fn * lossCost + fp * offerCost;
      var doNothing = totalPos * lossCost;
      var prec = tp + fp ? (tp / (tp + fp)) * 100 : 0;
      var rec = tp + fn ? (tp / (tp + fn)) * 100 : 0;
      return { tp: tp, fp: fp, fn: fn, tn: tn, cost: cost, saved: doNothing - cost, prec: prec, rec: rec };
    }

    function render() {
      var thr = parseFloat(thrInput.value);
      var offerCost = parseInt(offerInput.value, 10);
      var lossCost = parseInt(lossInput.value, 10);

      document.getElementById('pg-thr-val').textContent = thr.toFixed(2);
      document.getElementById('pg-offer-val').textContent = formatINR(offerCost);
      document.getElementById('pg-loss-val').textContent = formatINR(lossCost);

      var cur = evalAt(thr, offerCost, lossCost);
      document.getElementById('pg-tp').textContent = String(cur.tp);
      document.getElementById('pg-fn').textContent = String(cur.fn);
      document.getElementById('pg-fp').textContent = String(cur.fp);
      document.getElementById('pg-tn').textContent = String(cur.tn);
      document.getElementById('pg-prec').textContent = cur.prec.toFixed(1) + '%';
      document.getElementById('pg-rec').textContent = cur.rec.toFixed(1) + '%';
      document.getElementById('pg-cost').textContent = formatINR(cur.cost);
      document.getElementById('pg-saved').textContent = formatINR(Math.max(0, cur.saved));

      /* Sweep thresholds 0.05..0.90 to plot Business Cost Curve and find optimal */
      var curve = [];
      var best = { thr: 0.5, cost: Infinity };
      var maxCost = 0;
      for (var t = 0.05; t <= 0.91; t += 0.025) {
        var r = evalAt(t, offerCost, lossCost);
        curve.push({ thr: t, cost: r.cost });
        if (r.cost < best.cost) best = { thr: t, cost: r.cost };
        if (r.cost > maxCost) maxCost = r.cost;
      }
      document.getElementById('pg-best-thr').textContent = best.thr.toFixed(2) + ' (' + formatINR(best.cost) + ')';

      while (costSvg.firstChild) costSvg.removeChild(costSvg.firstChild);
      var padL = 62, padR = 18, padT = 20, padB = 36;
      var w = 480 - padL - padR;
      var h = 230 - padT - padB;
      var yMax = Math.max(10000, maxCost * 1.1);
      function sx(v) { return padL + ((v - 0.05) / 0.85) * w; }
      function sy(c) { return padT + (1 - c / yMax) * h; }

      [0, 0.25, 0.5, 0.75, 1].forEach(function (frac) {
        var val = frac * yMax;
        costSvg.appendChild(el('line', { x1: padL, y1: sy(val), x2: padL + w, y2: sy(val), class: 'svg-grid' }));
        costSvg.appendChild(el('text', { x: padL - 8, y: sy(val) + 4, 'text-anchor': 'end', 'font-size': 10 }, '₹' + Math.round(val / 1000) + 'k'));
      });

      /* Optimal marker line */
      costSvg.appendChild(el('line', {
        x1: sx(best.thr), y1: padT, x2: sx(best.thr), y2: padT + h,
        stroke: 'var(--chart-3)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'
      }));
      costSvg.appendChild(el('text', {
        x: sx(best.thr), y: 13, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': '700', fill: 'var(--chart-3)'
      }, 'Lowest cost: ' + best.thr.toFixed(2)));

      var pts = curve.map(function (c) { return sx(c.thr).toFixed(1) + ',' + sy(c.cost).toFixed(1); }).join(' ');
      costSvg.appendChild(el('polyline', { points: pts, fill: 'none', stroke: 'var(--chart-1)', 'stroke-width': 2.5 }));

      /* Current user threshold dot */
      costSvg.appendChild(el('circle', {
        cx: sx(thr), cy: sy(cur.cost), r: 6,
        fill: 'var(--chart-2)', stroke: 'var(--surface-solid)', 'stroke-width': 2
      }));

      [0.1, 0.3, 0.5, 0.7, 0.9].forEach(function (tick) {
        costSvg.appendChild(el('text', { x: sx(tick), y: padT + h + 16, 'text-anchor': 'middle', 'font-size': 10 }, tick.toFixed(1)));
      });
      costSvg.appendChild(el('text', { x: padL + w / 2, y: 224, 'text-anchor': 'middle', 'font-size': 11 }, 'Decision threshold'));
    }

    [thrInput, offerInput, lossInput].forEach(function (inp) {
      inp.addEventListener('input', render);
    });
    render();
  }

  /* =====================================================================
     LAB 2: Live K-Means Clustering Simulator on 160 ConnectTel Customers
     ===================================================================== */
  function initKMeansLab() {
    var svg = document.getElementById('pg-km-svg');
    var kInput = document.getElementById('pg-km-k');
    var scaleToggle = document.getElementById('pg-km-scale');
    var stepBtn = document.getElementById('pg-km-step');
    var runBtn = document.getElementById('pg-km-run');
    var resetBtn = document.getElementById('pg-km-reset');
    var tbody = document.getElementById('pg-km-tbody');
    var statusEl = document.getElementById('pg-km-status');
    if (!svg || !kInput || !window.FDP_DATA) return;

    var rawPts = window.FDP_DATA.segPoints;
    var colors = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'];

    /* Compute mean & std for StandardScaler */
    function meanStd(arr) {
      var m = arr.reduce(function (a, b) { return a + b; }, 0) / arr.length;
      var v = arr.reduce(function (a, b) { return a + Math.pow(b - m, 2); }, 0) / arr.length;
      return { mean: m, std: Math.sqrt(v) || 1 };
    }
    var billStat = meanStd(rawPts.map(function (p) { return p.bill; }));
    var dataStat = meanStd(rawPts.map(function (p) { return p.data; }));

    var centroids = [];
    var assignments = [];
    var iter = 0;
    var converged = false;

    function getCoords(pt, scaled) {
      if (scaled) {
        return {
          x: (pt.data - dataStat.mean) / dataStat.std,
          y: (pt.bill - billStat.mean) / billStat.std
        };
      }
      return { x: pt.data, y: pt.bill };
    }

    function fromCoords(c, scaled) {
      if (scaled) {
        return {
          data: c.x * dataStat.std + dataStat.mean,
          bill: c.y * billStat.std + billStat.mean
        };
      }
      return { data: c.x, bill: c.y };
    }

    function resetState() {
      var k = parseInt(kInput.value, 10);
      var scaled = scaleToggle.checked;
      document.getElementById('pg-km-k-val').textContent = String(k);
      iter = 0;
      converged = false;
      /* Deterministic spread seed picks */
      centroids = [];
      var step = Math.floor(rawPts.length / k);
      for (var i = 0; i < k; i++) {
        var idx = (i * step + 7) % rawPts.length;
        centroids.push(getCoords(rawPts[idx], scaled));
      }
      assignments = rawPts.map(function () { return -1; });
      assignStep();
      render();
    }

    function assignStep() {
      var scaled = scaleToggle.checked;
      var changed = 0;
      for (var i = 0; i < rawPts.length; i++) {
        var c = getCoords(rawPts[i], scaled);
        var bestIdx = 0;
        var bestD = Infinity;
        for (var j = 0; j < centroids.length; j++) {
          var d = Math.pow(c.x - centroids[j].x, 2) + Math.pow(c.y - centroids[j].y, 2);
          if (d < bestD) { bestD = d; bestIdx = j; }
        }
        if (assignments[i] !== bestIdx) {
          assignments[i] = bestIdx;
          changed++;
        }
      }
      return changed;
    }

    function updateCentroids() {
      var scaled = scaleToggle.checked;
      var k = centroids.length;
      var sums = [];
      for (var j = 0; j < k; j++) sums.push({ x: 0, y: 0, n: 0 });
      for (var i = 0; i < rawPts.length; i++) {
        var g = assignments[i];
        var c = getCoords(rawPts[i], scaled);
        sums[g].x += c.x;
        sums[g].y += c.y;
        sums[g].n += 1;
      }
      for (var j2 = 0; j2 < k; j2++) {
        if (sums[j2].n > 0) {
          centroids[j2] = { x: sums[j2].x / sums[j2].n, y: sums[j2].y / sums[j2].n };
        }
      }
    }

    function doOneIteration() {
      if (converged) {
        if (window.showToast) window.showToast('Already converged');
        return;
      }
      updateCentroids();
      var changed = assignStep();
      iter += 1;
      if (changed === 0) {
        converged = true;
        if (window.showToast) window.showToast('K-Means converged in ' + iter + ' steps');
      }
      render();
    }

    function render() {
      var scaled = scaleToggle.checked;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);

      var padL = 54, padR = 16, padT = 16, padB = 36;
      var w = 480 - padL - padR;
      var h = 280 - padT - padB;
      function sx(gb) { return padL + (gb / 70) * w; }
      function sy(bill) { return padT + (1 - (bill - 150) / 1750) * h; }

      [300, 600, 900, 1200, 1500, 1800].forEach(function (b) {
        svg.appendChild(el('line', { x1: padL, y1: sy(b), x2: padL + w, y2: sy(b), class: 'svg-grid' }));
        svg.appendChild(el('text', { x: padL - 8, y: sy(b) + 4, 'text-anchor': 'end', 'font-size': 10 }, '₹' + b));
      });
      [0, 15, 30, 45, 60].forEach(function (gb) {
        svg.appendChild(el('line', { x1: sx(gb), y1: padT, x2: sx(gb), y2: padT + h, class: 'svg-grid' }));
        svg.appendChild(el('text', { x: sx(gb), y: padT + h + 15, 'text-anchor': 'middle', 'font-size': 10 }, gb + ' GB'));
      });

      /* Draw 160 customer points */
      rawPts.forEach(function (p, i) {
        var g = assignments[i];
        svg.appendChild(el('circle', {
          cx: sx(p.data), cy: sy(p.bill), r: 4,
          fill: colors[g % colors.length], opacity: '0.82'
        }));
      });

      /* Draw centroids in raw visual space */
      centroids.forEach(function (c, j) {
        var raw = fromCoords(c, scaled);
        var cx = sx(Math.max(0, Math.min(70, raw.data)));
        var cy = sy(Math.max(150, Math.min(1900, raw.bill)));
        svg.appendChild(el('polygon', {
          points: cx + ',' + (cy - 9) + ' ' + (cx + 9) + ',' + cy + ' ' + cx + ',' + (cy + 9) + ' ' + (cx - 9) + ',' + cy,
          fill: colors[j % colors.length], stroke: 'var(--ink-primary)', 'stroke-width': 2
        }));
      });

      svg.appendChild(el('text', { x: padL + w / 2, y: 274, 'text-anchor': 'middle', 'font-size': 11 }, 'Monthly data usage (GB)'));
      svg.appendChild(el('text', {
        x: 13, y: padT + h / 2, 'text-anchor': 'middle', 'font-size': 11,
        transform: 'rotate(-90 13 ' + (padT + h / 2) + ')'
      }, 'Monthly bill (₹)'));

      /* Summary table per cluster */
      for (var j = 0; j < centroids.length; j++) {
        var members = rawPts.filter(function (_, i) { return assignments[i] === j; });
        var n = members.length;
        var avgBill = n ? Math.round(members.reduce(function (a, b) { return a + b.bill; }, 0) / n) : 0;
        var avgData = n ? (members.reduce(function (a, b) { return a + b.data; }, 0) / n).toFixed(1) : '0.0';
        var churnPct = n ? Math.round((members.reduce(function (a, b) { return a + b.churned; }, 0) / n) * 100) : 0;

        var tr = document.createElement('tr');
        ['Cluster ' + (j + 1), String(n), formatINR(avgBill), avgData + ' GB', churnPct + '%'].forEach(function (val) {
          var td = document.createElement('td');
          td.textContent = val;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      }

      if (statusEl) {
        statusEl.textContent = (scaled ? 'StandardScaler ON' : 'StandardScaler OFF (bill rupees dominate)') +
          ' | Step ' + iter + (converged ? ' | Converged' : '');
      }
    }

    kInput.addEventListener('input', resetState);
    scaleToggle.addEventListener('change', function () {
      resetState();
      if (window.showToast) {
        window.showToast(scaleToggle.checked ? 'Feature scaling enabled' : 'Feature scaling disabled: notice horizontal bands');
      }
    });
    stepBtn.addEventListener('click', doOneIteration);
    runBtn.addEventListener('click', function () {
      var safety = 0;
      while (!converged && safety < 25) {
        updateCentroids();
        var changed = assignStep();
        iter += 1;
        if (changed === 0) converged = true;
        safety++;
      }
      render();
      if (window.showToast) window.showToast('K-Means converged in ' + iter + ' steps');
    });
    resetBtn.addEventListener('click', function () {
      resetState();
      if (window.showToast) window.showToast('Clusters reset');
    });

    resetState();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initChurnLab();
    initKMeansLab();
  });
})();
