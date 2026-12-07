/* Interactive visualisations & quiz for Model Evaluation (Session 3, Part 1) */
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

  /* 1. Quick Poll: Ship This Model? */
  function initPoll() {
    var btns = document.querySelectorAll('[data-poll-choice]');
    var result = document.getElementById('poll-result');
    if (!btns.length || !result) return;
    var msgs = {
      'A': 'Careful. Only 5% of ConnectTel customers churn. A lazy model that predicts "nobody churns" also scores 95% accuracy while catching 0 of 50 churners.',
      'B': 'Good instinct. Accuracy alone hides what happens on the rare 5% churn class. Always ask for the confusion matrix, recall and business cost first.',
      'C': 'Spot on. Because 95% of customers stay, predicting "stay" for everyone gives 95% accuracy and zero business value.'
    };
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var c = btn.getAttribute('data-poll-choice');
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        result.textContent = msgs[c] || '';
        result.hidden = false;
      });
    });
  }

  /* 2. 5-Fold Cross-Validation Interactive Diagram */
  function initKFold() {
    var svg = document.getElementById('kfold-svg');
    var btns = document.querySelectorAll('[data-fold-round]');
    var detail = document.getElementById('kfold-detail');
    if (!svg || !btns.length) return;

    var scores = [0.84, 0.81, 0.86, 0.83, 0.85];

    function render(activeRound) {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var foldW = 86;
      var gap = 8;
      var startX = 90;

      for (var r = 0; r < 5; r++) {
        var y = 18 + r * 38;
        var isSel = r === activeRound;
        if (isSel) {
          svg.appendChild(el('rect', {
            x: 6, y: y - 5, width: 618, height: 32, rx: 6,
            fill: 'var(--accent-primary-soft)', stroke: 'var(--accent-primary)', 'stroke-width': 1.2
          }));
        }
        svg.appendChild(el('text', {
          x: 16, y: y + 16, 'font-size': 12, 'font-weight': isSel ? '700' : '600',
          class: isSel ? 'svg-title' : ''
        }, 'Round ' + (r + 1)));

        for (var f = 0; f < 5; f++) {
          var isVal = f === r;
          var x = startX + f * (foldW + gap);
          svg.appendChild(el('rect', {
            x: x, y: y, width: foldW, height: 22, rx: 4,
            fill: isVal ? 'var(--chart-2)' : 'var(--chart-1)',
            opacity: isSel ? '1' : '0.45'
          }));
          svg.appendChild(el('text', {
            x: x + foldW / 2, y: y + 15, 'text-anchor': 'middle',
            'font-size': 11, 'font-weight': '700', fill: '#ffffff'
          }, isVal ? 'Validate' : 'Train'));
        }

        svg.appendChild(el('text', {
          x: 575, y: y + 16, 'font-size': 12, 'font-weight': '700',
          class: 'svg-title'
        }, 'AUC ' + scores[r].toFixed(2)));
      }

      if (detail) {
        detail.textContent = 'Round ' + (activeRound + 1) + ': trains on 4 folds, validates on Fold ' +
          (activeRound + 1) + ', scoring ' + scores[activeRound].toFixed(2) +
          ' AUC. Across all 5 rounds the result is 0.84 ± 0.02.';
      }
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var r = parseInt(btn.getAttribute('data-fold-round'), 10);
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render(r);
      });
    });

    render(0);
  }

  /* 3. Interactive Confusion Matrix, Threshold & Live ROC Curve (real churn_data.csv predictions) */
  function initThresholdRoc() {
    var slider = document.getElementById('eval-thr-slider');
    var thrVal = document.getElementById('eval-thr-val');
    var rocSvg = document.getElementById('eval-roc-svg');
    if (!slider || !window.FDP_DATA) return;

    var preds = window.FDP_DATA.churnTestPreds;
    var totalPos = preds.filter(function (p) { return p[1] === 1; }).length;
    var totalNeg = preds.length - totalPos;

    /* Precompute ROC curve points */
    var rocPts = [];
    for (var t = 1.0; t >= 0; t -= 0.02) {
      var tp = 0, fp = 0;
      for (var i = 0; i < preds.length; i++) {
        if (preds[i][0] >= t) {
          if (preds[i][1] === 1) tp++; else fp++;
        }
      }
      rocPts.push({ fpr: fp / totalNeg, tpr: tp / totalPos, thr: t });
    }

    function update() {
      var thr = parseFloat(slider.value);
      thrVal.textContent = thr.toFixed(2);

      var tp = 0, fp = 0, fn = 0, tn = 0;
      for (var i = 0; i < preds.length; i++) {
        var pred = preds[i][0] >= thr ? 1 : 0;
        var actual = preds[i][1];
        if (pred === 1 && actual === 1) tp++;
        else if (pred === 1 && actual === 0) fp++;
        else if (pred === 0 && actual === 1) fn++;
        else tn++;
      }

      var acc = ((tp + tn) / preds.length) * 100;
      var prec = tp + fp ? (tp / (tp + fp)) * 100 : 0;
      var rec = tp + fn ? (tp / (tp + fn)) * 100 : 0;
      var f1 = prec + rec ? (2 * prec * rec) / (prec + rec) : 0;
      var cost = fn * 6000 + fp * 500;
      var fpr = fp / totalNeg;
      var tpr = tp / totalPos;

      document.getElementById('cm-tp').textContent = String(tp);
      document.getElementById('cm-fn').textContent = String(fn);
      document.getElementById('cm-fp').textContent = String(fp);
      document.getElementById('cm-tn').textContent = String(tn);
      document.getElementById('kpi-acc').textContent = acc.toFixed(1) + '%';
      document.getElementById('kpi-prec').textContent = prec.toFixed(1) + '%';
      document.getElementById('kpi-rec').textContent = rec.toFixed(1) + '%';
      document.getElementById('kpi-f1').textContent = f1.toFixed(1) + '%';
      document.getElementById('kpi-cost').textContent = formatINR(cost);

      /* Render SVG ROC Curve with active threshold marker */
      if (rocSvg) {
        while (rocSvg.firstChild) rocSvg.removeChild(rocSvg.firstChild);
        var padL = 48, padR = 18, padT = 18, padB = 38;
        var w = 360 - padL - padR;
        var h = 260 - padT - padB;
        function sx(v) { return padL + v * w; }
        function sy(v) { return padT + (1 - v) * h; }

        /* Grid lines */
        [0, 0.25, 0.5, 0.75, 1].forEach(function (g) {
          rocSvg.appendChild(el('line', { x1: sx(0), y1: sy(g), x2: sx(1), y2: sy(g), class: 'svg-grid' }));
          rocSvg.appendChild(el('line', { x1: sx(g), y1: sy(0), x2: sx(g), y2: sy(1), class: 'svg-grid' }));
          rocSvg.appendChild(el('text', { x: padL - 8, y: sy(g) + 4, 'text-anchor': 'end', 'font-size': 10 }, g.toFixed(2)));
          rocSvg.appendChild(el('text', { x: sx(g), y: padT + h + 16, 'text-anchor': 'middle', 'font-size': 10 }, g.toFixed(2)));
        });

        /* Random baseline */
        rocSvg.appendChild(el('line', {
          x1: sx(0), y1: sy(0), x2: sx(1), y2: sy(1),
          stroke: 'var(--ink-muted)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4'
        }));

        /* ROC polyline */
        var ptsStr = rocPts.map(function (pt) { return sx(pt.fpr).toFixed(1) + ',' + sy(pt.tpr).toFixed(1); }).join(' ');
        rocSvg.appendChild(el('polyline', {
          points: ptsStr, fill: 'none', stroke: 'var(--chart-1)', 'stroke-width': 2.5
        }));

        /* Current operating point */
        rocSvg.appendChild(el('circle', {
          cx: sx(fpr), cy: sy(tpr), r: 6,
          fill: 'var(--chart-2)', stroke: 'var(--surface-solid)', 'stroke-width': 2
        }));

        rocSvg.appendChild(el('text', {
          x: sx(0.55), y: sy(0.2), 'font-size': 12, 'font-weight': '700', class: 'svg-title'
        }, 'AUC = ' + window.FDP_DATA.churnAuc.toFixed(2)));

        rocSvg.appendChild(el('text', {
          x: padL + w / 2, y: 254, 'text-anchor': 'middle', 'font-size': 11
        }, 'False alarm rate (FPR)'));

        rocSvg.appendChild(el('text', {
          x: 13, y: padT + h / 2, 'text-anchor': 'middle', 'font-size': 11,
          transform: 'rotate(-90 13 ' + (padT + h / 2) + ')'
        }, 'Recall (TPR)'));
      }
    }

    slider.addEventListener('input', update);

    document.querySelectorAll('[data-preset-thr]').forEach(function (b) {
      b.addEventListener('click', function () {
        slider.value = b.getAttribute('data-preset-thr');
        update();
      });
    });

    update();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPoll();
    initKFold();
    initThresholdRoc();

    if (window.initTopicQuiz) {
      window.initTopicQuiz('eval-quiz', [
        {
          q: 'Only 5% of ConnectTel customers churn. Why is 95% accuracy misleading here?',
          options: [
            'Because accuracy can only be used for regression problems.',
            'Because a model that predicts nobody churns also scores 95% and catches zero churners.',
            'Because 95% is always a sign of data leakage.',
            'Because accuracy requires k-fold cross-validation first.'
          ],
          answer: 1,
          explain: 'With imbalanced classes (95% stay, 5% churn), predicting the majority class gives 95% accuracy without identifying a single at-risk customer.'
        },
        {
          q: 'When should you use the test set?',
          options: [
            'After every hyperparameter change so you know the true score.',
            'To choose between a decision tree and a random forest.',
            'Once, at the very end, to report an honest score on unseen data.',
            'Only when the dataset has fewer than 1,000 rows.'
          ],
          answer: 2,
          explain: 'Tuning on the test set turns it into a validation set and makes the final score optimistic. Keep the test set locked until the end.'
        },
        {
          q: 'A retention offer costs ₹500 and a lost customer costs ₹6,000. Which adjustment lowers total business cost?',
          options: [
            'Raising the decision threshold to 0.8 so precision is higher.',
            'Lowering the decision threshold (for example to 0.3 or 0.2) to raise recall and catch more churners.',
            'Removing all features that correlate with monthly charges.',
            'Reporting RMSE instead of recall.'
          ],
          answer: 1,
          explain: 'Misses (₹6,000) cost 12 times more than false alarms (₹500), so lowering the threshold to catch more churners reduces total expected cost.'
        },
        {
          q: 'Which metric is easiest to explain to a business manager when forecasting next year spend in rupees?',
          options: [
            'MAE (Mean Absolute Error), such as off by ₹2,750 per customer.',
            'MSE (Mean Squared Error) in squared rupees.',
            'ROC-AUC between 0.5 and 1.0.',
            'Silhouette score.'
          ],
          answer: 0,
          explain: 'MAE stays in the target unit (rupees) and directly communicates the average size of a prediction miss.'
        }
      ]);
    }
  });
})();
