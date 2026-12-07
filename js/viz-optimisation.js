/* Interactive visualisations & quiz for Model Optimisation (Session 3, Part 2) */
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

  /* 1. Validation Curve (Underfitting vs Overfitting by Tree Depth 1..12) */
  function initValCurve() {
    var svg = document.getElementById('val-curve-svg');
    var slider = document.getElementById('depth-slider');
    if (!svg || !slider || !window.FDP_DATA) return;

    var data = window.FDP_DATA.valCurve;

    function render() {
      var depth = parseInt(slider.value, 10);
      var row = data[depth - 1];
      document.getElementById('depth-val').textContent = String(depth);
      document.getElementById('vc-train').textContent = row.train.toFixed(2);
      document.getElementById('vc-val').textContent = row.val.toFixed(2);
      document.getElementById('vc-gap').textContent = (row.train - row.val).toFixed(2);

      var statusEl = document.getElementById('vc-status');
      var adviceEl = document.getElementById('vc-advice');
      if (depth <= 3) {
        statusEl.textContent = 'Underfitting';
        adviceEl.textContent = 'Both training and validation scores are low and close together. The tree is too shallow to capture churn patterns.';
      } else if (depth <= 6) {
        statusEl.textContent = 'Good fit (sweet spot)';
        adviceEl.textContent = 'Both scores are strong with a small gap. Depth 5 gives the highest validation score (0.85) and generalises well.';
      } else {
        statusEl.textContent = 'Overfitting';
        adviceEl.textContent = 'Training score climbs toward 0.99 while validation drops. The tree is memorising noise in the training set.';
      }

      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 46, padR = 20, padT = 20, padB = 38;
      var w = 480 - padL - padR;
      var h = 250 - padT - padB;
      function sx(d) { return padL + ((d - 1) / 11) * w; }
      function sy(v) { return padT + ((1.0 - v) / 0.4) * h; }

      [0.6, 0.7, 0.8, 0.9, 1.0].forEach(function (g) {
        svg.appendChild(el('line', { x1: padL, y1: sy(g), x2: padL + w, y2: sy(g), class: 'svg-grid' }));
        svg.appendChild(el('text', { x: padL - 8, y: sy(g) + 4, 'text-anchor': 'end', 'font-size': 10 }, g.toFixed(1)));
      });

      /* Sweet spot shaded band */
      svg.appendChild(el('rect', {
        x: sx(4.5), y: padT, width: sx(5.5) - sx(4.5), height: h,
        fill: 'var(--accent-eval-soft)'
      }));

      /* Vertical indicator for chosen depth */
      svg.appendChild(el('line', {
        x1: sx(depth), y1: padT, x2: sx(depth), y2: padT + h,
        stroke: 'var(--accent-primary)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'
      }));

      var trPts = data.map(function (d) { return sx(d.depth).toFixed(1) + ',' + sy(d.train).toFixed(1); }).join(' ');
      var vaPts = data.map(function (d) { return sx(d.depth).toFixed(1) + ',' + sy(d.val).toFixed(1); }).join(' ');

      svg.appendChild(el('polyline', { points: trPts, fill: 'none', stroke: 'var(--chart-1)', 'stroke-width': 2.5 }));
      svg.appendChild(el('polyline', { points: vaPts, fill: 'none', stroke: 'var(--chart-2)', 'stroke-width': 2.5, 'stroke-dasharray': '6 3' }));

      /* Active markers (circle for train, diamond for validation) */
      svg.appendChild(el('circle', { cx: sx(depth), cy: sy(row.train), r: 5.5, fill: 'var(--chart-1)', stroke: 'var(--surface-solid)', 'stroke-width': 2 }));
      var vx = sx(depth), vy = sy(row.val);
      svg.appendChild(el('polygon', {
        points: vx + ',' + (vy - 6) + ' ' + (vx + 6) + ',' + vy + ' ' + vx + ',' + (vy + 6) + ' ' + (vx - 6) + ',' + vy,
        fill: 'var(--chart-2)', stroke: 'var(--surface-solid)', 'stroke-width': 1.5
      }));

      [1, 3, 5, 7, 9, 12].forEach(function (d) {
        svg.appendChild(el('text', { x: sx(d), y: padT + h + 16, 'text-anchor': 'middle', 'font-size': 10 }, String(d)));
      });
      svg.appendChild(el('text', { x: padL + w / 2, y: 244, 'text-anchor': 'middle', 'font-size': 11 }, 'Decision tree max_depth (simple to complex)'));

      /* Legend */
      svg.appendChild(el('circle', { cx: padL + 10, cy: 12, r: 4, fill: 'var(--chart-1)' }));
      svg.appendChild(el('text', { x: padL + 18, y: 15, 'font-size': 11, 'font-weight': '600' }, 'Training score'));
      svg.appendChild(el('rect', { x: padL + 112, y: 8, width: 8, height: 8, fill: 'var(--chart-2)' }));
      svg.appendChild(el('text', { x: padL + 125, y: 15, 'font-size': 11, 'font-weight': '600' }, 'Validation score (best: depth 5)'));
    }

    slider.addEventListener('input', render);
    render();
  }

  /* 2. Grid Search vs Random Search Visualizer */
  function initSearchViz() {
    var svg = document.getElementById('search-svg');
    var modeBtns = document.querySelectorAll('[data-search-mode]');
    var resampleBtn = document.getElementById('resample-random');
    var noteEl = document.getElementById('search-note');
    if (!svg || !modeBtns.length) return;

    var mode = 'grid';
    var randPts = [];

    function genRandom() {
      randPts = [];
      for (var i = 0; i < 9; i++) {
        randPts.push({ x: 0.08 + Math.random() * 0.84, y: 0.08 + Math.random() * 0.84 });
      }
    }
    genRandom();

    function render() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 44, padT = 24, size = 210;

      /* Background sweet-spot zone along horizontal axis (important hyperparameter) */
      svg.appendChild(el('rect', { x: padL, y: padT, width: size, height: size, rx: 6, fill: 'var(--surface-solid)', stroke: 'var(--border-subtle)' }));
      svg.appendChild(el('rect', { x: padL + size * 0.56, y: padT, width: size * 0.22, height: size, fill: 'var(--accent-eval-soft)' }));
      svg.appendChild(el('text', { x: padL + size * 0.67, y: padT + 14, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': '700' }, 'Best zone'));

      var pts = mode === 'grid'
        ? [0.2, 0.5, 0.8].reduce(function (acc, gx) {
            [0.2, 0.5, 0.8].forEach(function (gy) { acc.push({ x: gx, y: gy }); });
            return acc;
          }, [])
        : randPts;

      var hits = 0;
      pts.forEach(function (p) {
        var cx = padL + p.x * size;
        var cy = padT + (1 - p.y) * size;
        var inBest = p.x >= 0.56 && p.x <= 0.78;
        if (inBest) hits++;
        svg.appendChild(el('line', { x1: cx, y1: padT + size, x2: cx, y2: padT + size + 6, stroke: 'var(--chart-1)', 'stroke-width': 2 }));
        svg.appendChild(el('circle', {
          cx: cx, cy: cy, r: 5.5,
          fill: inBest ? 'var(--chart-3)' : 'var(--chart-1)',
          stroke: 'var(--surface-solid)', 'stroke-width': 1.5
        }));
      });

      svg.appendChild(el('text', { x: padL + size / 2, y: padT + size + 24, 'text-anchor': 'middle', 'font-size': 11 }, 'Important setting (e.g. max_depth)'));
      svg.appendChild(el('text', {
        x: 14, y: padT + size / 2, 'text-anchor': 'middle', 'font-size': 11,
        transform: 'rotate(-90 14 ' + (padT + size / 2) + ')'
      }, 'Less sensitive setting'));

      if (noteEl) {
        noteEl.textContent = mode === 'grid'
          ? 'Grid search tries 9 combinations, but only tests 3 distinct values along the important horizontal setting (and misses the narrow green band).'
          : 'Random search also runs 9 trials, but tests 9 distinct values along every setting (' + hits + ' hit the best zone here).';
      }
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        mode = btn.getAttribute('data-search-mode');
        modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render();
      });
    });

    if (resampleBtn) {
      resampleBtn.addEventListener('click', function () {
        mode = 'random';
        modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-search-mode') === 'random')); });
        genRandom();
        render();
        if (window.showToast) window.showToast('Sampled 9 new random trials');
      });
    }

    render();
  }

  /* 3. Class Imbalance Comparator (real churn_data.csv metrics) */
  function initImbalance() {
    var btns = document.querySelectorAll('[data-imb-key]');
    if (!btns.length || !window.FDP_DATA) return;
    var comp = window.FDP_DATA.imbalanceComp;

    var notes = {
      default_05: 'Default model at 0.5 threshold misses 62 of 80 churners, keeping precision high but driving business cost to ₹3,76,000.',
      threshold_03: 'No retraining needed: lowering the threshold to 0.30 lifts recall to 62.5% and cuts total business cost almost in half.',
      threshold_02: 'Lowering the threshold further to 0.20 catches 83.8% of churners and brings total cost down to ₹1,37,500.',
      balanced_05: 'Setting class_weight="balanced" penalises missed churners during training, reaching 83.8% recall and the lowest cost (₹1,29,000).'
    };

    function show(key) {
      var s = comp[key];
      if (!s) return;
      document.getElementById('imb-rec').textContent = s.recall + '%';
      document.getElementById('imb-prec').textContent = s.precision + '%';
      document.getElementById('imb-f1').textContent = s.f1 + '%';
      document.getElementById('imb-cost').textContent = formatINR(s.cost);
      document.getElementById('imb-note').textContent = notes[key];
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        show(btn.getAttribute('data-imb-key'));
      });
    });

    show('default_05');
  }

  document.addEventListener('DOMContentLoaded', function () {
    initValCurve();
    initSearchViz();
    initImbalance();

    if (window.initTopicQuiz) {
      window.initTopicQuiz('opt-quiz', [
        {
          q: 'A churn model scores 0.99 on training data and 0.74 on validation data. What is happening?',
          options: [
            'Underfitting: the model is too simple.',
            'Overfitting: the model memorised training noise and struggles on unseen data.',
            'Good fit: the training score is nearly perfect.',
            'The validation set is too large.'
          ],
          answer: 1,
          explain: 'A large gap between a very high training score (0.99) and a much lower validation score (0.74) is the classic sign of overfitting.'
        },
        {
          q: 'Which of the following is a hyperparameter rather than a learned parameter?',
          options: [
            'The weights learned by logistic regression.',
            'The split points chosen inside a decision tree during training.',
            'max_depth set by you before training begins.',
            'The final predicted churn probability for a customer.'
          ],
          answer: 2,
          explain: 'Hyperparameters (like max_depth or n_estimators) are chosen before training, like setting the oven temperature before baking.'
        },
        {
          q: 'When using SMOTE to handle class imbalance, where should synthetic examples be created?',
          options: [
            'Across the entire dataset before splitting.',
            'Inside the training data only, never in the test set.',
            'Inside the test set so accuracy is balanced.',
            'Only when there are zero churners in the data.'
          ],
          answer: 1,
          explain: 'Resampling before splitting or touching the test set leaks information and distorts evaluation. Always apply SMOTE to training data only.'
        },
        {
          q: 'In practice, where do the largest model improvements usually come from?',
          options: [
            'Running a larger grid search over hyperparameters.',
            'Better data, cleaner labels and stronger business features.',
            'Increasing tree depth until training accuracy reaches 100%.',
            'Switching to a random seed with a luckier split.'
          ],
          answer: 1,
          explain: 'Better data, clear labels and domain features (such as support calls in the last 30 days) deliver far larger gains than hyperparameter tuning.'
        }
      ]);
    }
  });
})();
