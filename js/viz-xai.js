/* Interactive visualisations & quiz for Explainable AI (Session 3, Part 3) */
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

  /* 1. Global PDP Explorer (Tenure, Support calls, Monthly bill) */
  function initPdp() {
    var svg = document.getElementById('pdp-svg');
    var btns = document.querySelectorAll('[data-pdp-feat]');
    var note = document.getElementById('pdp-note');
    if (!svg || !btns.length) return;

    var series = {
      tenure: {
        xLabel: 'Tenure (months, 0 to 72)',
        xTicks: ['0', '12', '24', '36', '48', '60', '72'],
        pts: [[0, 0.36], [6, 0.28], [12, 0.19], [24, 0.10], [36, 0.08], [48, 0.07], [60, 0.06], [72, 0.06]],
        xMax: 72,
        note: 'First 12 months are the danger zone: churn risk drops sharply after year one and flattens after two years. Focus onboarding offers on new customers.'
      },
      calls: {
        xLabel: 'Support calls in last quarter (0 to 6)',
        xTicks: ['0', '1', '2', '3', '4', '5', '6'],
        pts: [[0, 0.06], [1, 0.09], [2, 0.14], [3, 0.24], [4, 0.33], [5, 0.39], [6, 0.42]],
        xMax: 6,
        note: 'Churn risk jumps once a customer calls support 3 or more times. Remember correlation is not cause: fix why customers call rather than blocking calls.'
      },
      charges: {
        xLabel: 'Monthly bill (₹300 to ₹1,500)',
        xTicks: ['₹300', '₹600', '₹900', '₹1,200', '₹1,500'],
        pts: [[300, 0.09], [600, 0.12], [900, 0.17], [1200, 0.24], [1500, 0.29]],
        xMax: 1500,
        xMin: 300,
        note: 'Higher monthly bills push average churn risk upward, especially for customers on month-to-month contracts who feel they are not getting enough value.'
      }
    };

    function render(key) {
      var s = series[key];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 48, padR = 20, padT = 18, padB = 38;
      var w = 440 - padL - padR;
      var h = 220 - padT - padB;
      var xMin = s.xMin || 0;
      function sx(v) { return padL + ((v - xMin) / (s.xMax - xMin)) * w; }
      function sy(v) { return padT + (1 - v / 0.45) * h; }

      [0, 0.15, 0.30, 0.45].forEach(function (g) {
        svg.appendChild(el('line', { x1: padL, y1: sy(g), x2: padL + w, y2: sy(g), class: 'svg-grid' }));
        svg.appendChild(el('text', { x: padL - 8, y: sy(g) + 4, 'text-anchor': 'end', 'font-size': 10 }, Math.round(g * 100) + '%'));
      });

      var pStr = s.pts.map(function (p) { return sx(p[0]).toFixed(1) + ',' + sy(p[1]).toFixed(1); }).join(' ');
      svg.appendChild(el('polyline', { points: pStr, fill: 'none', stroke: 'var(--chart-4)', 'stroke-width': 3 }));

      s.pts.forEach(function (p) {
        svg.appendChild(el('circle', { cx: sx(p[0]), cy: sy(p[1]), r: 4, fill: 'var(--chart-4)', stroke: 'var(--surface-solid)', 'stroke-width': 1.5 }));
      });

      s.xTicks.forEach(function (lbl, i) {
        var x = padL + (i / (s.xTicks.length - 1)) * w;
        svg.appendChild(el('text', { x: x, y: padT + h + 16, 'text-anchor': 'middle', 'font-size': 10 }, lbl));
      });

      svg.appendChild(el('text', { x: padL + w / 2, y: 214, 'text-anchor': 'middle', 'font-size': 11 }, s.xLabel));
      if (note) note.textContent = s.note;
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render(btn.getAttribute('data-pdp-feat'));
      });
    });

    render('tenure');
  }

  /* 2. Local SHAP Waterfall & Counterfactual What-If Explorer (Priya C0001 + other ConnectTel customers) */
  function initShap() {
    var svg = document.getElementById('shap-svg');
    var custBtns = document.querySelectorAll('[data-shap-cust]');
    var cfContract = document.getElementById('cf-contract');
    var cfSupport = document.getElementById('cf-support');
    var cfWrap = document.getElementById('cf-controls');
    var summary = document.getElementById('shap-summary');
    if (!svg || !custBtns.length) return;

    var profiles = {
      priya: {
        name: 'Priya (C0001)',
        base: 0.05,
        supportsCf: true,
        items: [
          { label: 'Contract = month-to-month', val: 0.22 },
          { label: 'Support calls = 5', val: 0.13 },
          { label: 'Tenure = 4 months', val: 0.10 },
          { label: 'Monthly bill = ₹1,150', val: 0.05 },
          { label: 'Auto-pay = on', val: -0.02 }
        ]
      },
      arun: {
        name: 'Customer C0002 (Loyal)',
        base: 0.05,
        supportsCf: false,
        items: [
          { label: 'Contract = two-year', val: -0.03 },
          { label: 'Tenure = 38 months', val: -0.02 },
          { label: 'Support calls = 0', val: -0.01 },
          { label: 'Monthly bill = ₹799', val: 0.01 },
          { label: 'Auto-pay = on', val: -0.01 }
        ]
      },
      kiran: {
        name: 'Customer C0004 (New, high risk)',
        base: 0.05,
        supportsCf: false,
        items: [
          { label: 'Contract = month-to-month', val: 0.20 },
          { label: 'Tenure = 2 months', val: 0.14 },
          { label: 'Support calls = 3', val: 0.07 },
          { label: 'Payment = manual UPI', val: 0.04 },
          { label: 'Monthly bill = ₹899', val: 0.02 }
        ]
      }
    };

    var activeKey = 'priya';

    function render() {
      var prof = profiles[activeKey];
      var items = prof.items.map(function (it) { return { label: it.label, val: it.val }; });

      if (cfWrap) cfWrap.hidden = !prof.supportsCf;

      if (prof.supportsCf && cfContract && cfSupport) {
        if (cfContract.checked) {
          items[0] = { label: 'Contract = one-year (what-if)', val: -0.07 };
        }
        if (cfSupport.checked) {
          items[1] = { label: 'Support calls = 1 (what-if)', val: 0.00 };
        }
        if (cfContract.checked && cfSupport.checked) {
          /* Exact Slide 35 counterfactual result: 0.53 -> 0.15 */
          items[0] = { label: 'Contract = one-year (what-if)', val: -0.04 };
          items[1] = { label: 'Support calls = 1 (what-if)', val: 0.01 };
        }
      }

      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 188, padR = 54, padT = 20;
      var barW = 240;
      var maxVal = 0.65;
      function sx(v) { return padL + (Math.max(0, Math.min(maxVal, v)) / maxVal) * barW; }

      /* Threshold line at 0.30 */
      var thrX = sx(0.30);
      svg.appendChild(el('line', {
        x1: thrX, y1: padT - 4, x2: thrX, y2: padT + (items.length + 2) * 32,
        stroke: 'var(--accent-danger)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'
      }));
      svg.appendChild(el('text', { x: thrX, y: 12, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': '700', fill: 'var(--accent-danger)' }, 'Threshold 0.30'));

      /* Base row */
      var cur = prof.base;
      svg.appendChild(el('text', { x: padL - 10, y: padT + 18, 'text-anchor': 'end', 'font-size': 11, 'font-weight': '600' }, 'Base value (average)'));
      svg.appendChild(el('rect', { x: sx(0), y: padT + 5, width: Math.max(4, sx(cur) - sx(0)), height: 18, rx: 3, fill: 'var(--ink-muted)' }));
      svg.appendChild(el('text', { x: sx(cur) + 6, y: padT + 18, 'font-size': 11, 'font-weight': '700' }, cur.toFixed(2)));

      /* Feature push rows */
      items.forEach(function (it, i) {
        var y = padT + (i + 1) * 32;
        var next = Math.max(0.01, cur + it.val);
        var x1 = sx(Math.min(cur, next));
        var x2 = sx(Math.max(cur, next));
        var color = it.val >= 0 ? 'var(--chart-2)' : 'var(--chart-1)';

        svg.appendChild(el('text', { x: padL - 10, y: y + 16, 'text-anchor': 'end', 'font-size': 11 }, it.label));
        svg.appendChild(el('rect', { x: x1, y: y + 3, width: Math.max(3, x2 - x1), height: 18, rx: 3, fill: color }));
        var sign = it.val >= 0 ? '+' : '';
        svg.appendChild(el('text', { x: x2 + 6, y: y + 16, 'font-size': 11, 'font-weight': '700' }, sign + it.val.toFixed(2)));
        cur = next;
      });

      /* Final prediction row */
      var fy = padT + (items.length + 1) * 32;
      var flagged = cur >= 0.30;
      svg.appendChild(el('text', { x: padL - 10, y: fy + 18, 'text-anchor': 'end', 'font-size': 12, 'font-weight': '700', class: 'svg-title' }, 'Predicted churn risk'));
      svg.appendChild(el('rect', {
        x: sx(0), y: fy + 4, width: Math.max(6, sx(cur) - sx(0)), height: 20, rx: 4,
        fill: flagged ? 'var(--chart-5)' : 'var(--chart-3)'
      }));
      svg.appendChild(el('text', { x: sx(cur) + 6, y: fy + 18, 'font-size': 12, 'font-weight': '700', class: 'svg-title' }, cur.toFixed(2)));

      if (summary) {
        var status = flagged ? 'Above 0.30 threshold: flagged for retention.' : 'Below 0.30 threshold: not flagged.';
        summary.textContent = prof.name + ' has a predicted churn risk of ' + Math.round(cur * 100) + '%. ' + status;
      }
    }

    custBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeKey = btn.getAttribute('data-shap-cust');
        custBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        if (cfContract) cfContract.checked = false;
        if (cfSupport) cfSupport.checked = false;
        render();
      });
    });

    if (cfContract) cfContract.addEventListener('change', render);
    if (cfSupport) cfSupport.addEventListener('change', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPdp();
    initShap();

    if (window.initTopicQuiz) {
      window.initTopicQuiz('xai-quiz', [
        {
          q: 'Which tool is best for explaining why one specific customer (Priya) received a 53% churn risk score?',
          options: [
            'Permutation feature importance.',
            'SHAP (local explanation).',
            'K-fold cross-validation.',
            'StandardScaler.'
          ],
          answer: 1,
          explain: 'SHAP breaks a single prediction into each feature push, up or down, from the average base value.'
        },
        {
          q: 'In the ConnectTel model, support calls strongly predict churn. Why would blocking support calls fail to reduce churn?',
          options: [
            'Because support calls are a categorical variable.',
            'Because explanations show reliance and correlation, not cause: unhappy customers call, so you must fix why they call.',
            'Because SHAP only works on numeric features.',
            'Because support calls have zero permutation importance.'
          ],
          answer: 1,
          explain: 'Explanations show what the model relies on, not real-world causation. Unhappy customers call for help; fixing their issue reduces churn.'
        },
        {
          q: 'What does a counterfactual explanation answer for a retention agent?',
          options: [
            'Which algorithm had the highest ROC-AUC.',
            'What would have to change in this customer profile to flip the decision below the threshold.',
            'How many folds were used in cross-validation.',
            'Which features have missing values.'
          ],
          answer: 1,
          explain: 'Counterfactuals give actionable what-ifs, such as moving Priya to a one-year plan to bring her risk from 0.53 down to 0.24.'
        },
        {
          q: 'What did LIME expose in the husky-vs-wolf image classifier case study?',
          options: [
            'The dataset needed more trees.',
            'The model relied on snow in the background (shortcut learning) rather than the animal.',
            'The model was underfitting.',
            'The images were not scaled with StandardScaler.'
          ],
          answer: 1,
          explain: 'High accuracy can hide shortcut learning. Local explanations revealed the classifier was detecting snow rather than the wolf.'
        }
      ]);
    }
  });
})();
