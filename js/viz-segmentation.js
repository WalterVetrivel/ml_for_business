/* Interactive visualisations & quiz for Customer Segmentation (Session 4) */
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

  /* 1. K-Means Step-by-Step Worked Example (Exact 6 ConnectTel customers A-F from Slides 12-15) */
  function initWorkedKMeans() {
    var svg = document.getElementById('km-walk-svg');
    var tbody = document.getElementById('km-walk-tbody');
    var btns = document.querySelectorAll('[data-km-step]');
    var note = document.getElementById('km-walk-note');
    if (!svg || !tbody || !btns.length) return;

    var pts = [
      { id: 'A', x: 2, y: 3 },
      { id: 'B', x: 3, y: 4 },
      { id: 'C', x: 2, y: 5 },
      { id: 'D', x: 8, y: 8 },
      { id: 'E', x: 9, y: 10 },
      { id: 'F', x: 10, y: 8 }
    ];

    var steps = [
      {
        c1: { x: 2.00, y: 3.00 }, c2: { x: 8.00, y: 8.00 }, assigned: false,
        note: 'Step 1 (Start): pick k = 2 starting centroids. Centroid 1 starts at A (2, 3) and Centroid 2 starts at D (8, 8).'
      },
      {
        c1: { x: 2.00, y: 3.00 }, c2: { x: 8.00, y: 8.00 }, assigned: true,
        note: 'Step 2 (Assign): measure Euclidean distance from every customer to both centroids. Nearest centroid wins: Group 1 gets A, B, C; Group 2 gets D, E, F.'
      },
      {
        c1: { x: 2.33, y: 4.00 }, c2: { x: 9.00, y: 8.67 }, assigned: true,
        note: 'Step 3 (Update): move each centroid to the average of its members. Centroid 1 moves to (2.33, 4.00); Centroid 2 moves to (9.00, 8.67).'
      },
      {
        c1: { x: 2.33, y: 4.00 }, c2: { x: 9.00, y: 8.67 }, assigned: true, converged: true,
        note: 'Step 4 (Repeat): re-assign to the updated centroids. Every customer stays in the same group, so K-Means has converged (Group 1: light users; Group 2: heavy users).'
      }
    ];

    function dist(a, b) {
      return Math.sqrt(Math.pow(a.x - b.x, 2) + Math.pow(a.y - b.y, 2));
    }

    function render(stepIdx) {
      var st = steps[stepIdx];
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      while (tbody.firstChild) tbody.removeChild(tbody.firstChild);

      var padL = 44, padR = 18, padT = 18, padB = 36;
      var w = 380 - padL - padR;
      var h = 260 - padT - padB;
      function sx(v) { return padL + (v / 11) * w; }
      function sy(v) { return padT + (1 - v / 11) * h; }

      [0, 2, 4, 6, 8, 10].forEach(function (g) {
        svg.appendChild(el('line', { x1: padL, y1: sy(g), x2: padL + w, y2: sy(g), class: 'svg-grid' }));
        svg.appendChild(el('line', { x1: sx(g), y1: padT, x2: sx(g), y2: padT + h, class: 'svg-grid' }));
        svg.appendChild(el('text', { x: padL - 8, y: sy(g) + 4, 'text-anchor': 'end', 'font-size': 10 }, String(g)));
        svg.appendChild(el('text', { x: sx(g), y: padT + h + 15, 'text-anchor': 'middle', 'font-size': 10 }, String(g)));
      });

      /* Connection lines from points to their assigned centroid */
      pts.forEach(function (p) {
        var d1 = dist(p, st.c1);
        var d2 = dist(p, st.c2);
        var grp = d1 <= d2 ? 1 : 2;
        if (st.assigned) {
          var target = grp === 1 ? st.c1 : st.c2;
          svg.appendChild(el('line', {
            x1: sx(p.x), y1: sy(p.y), x2: sx(target.x), y2: sy(target.y),
            stroke: grp === 1 ? 'var(--chart-1)' : 'var(--chart-2)',
            'stroke-width': 1.5, 'stroke-dasharray': '4 3', opacity: '0.75'
          }));
        }

        /* Populate distance table row */
        var tr = document.createElement('tr');
        var cells = [
          p.id + ' (' + p.x + ', ' + p.y + ')',
          st.assigned ? d1.toFixed(2) : '-',
          st.assigned ? d2.toFixed(2) : '-',
          st.assigned ? 'Group ' + grp : 'Unassigned'
        ];
        cells.forEach(function (val) {
          var td = document.createElement('td');
          td.textContent = val;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });

      /* Draw customer dots */
      pts.forEach(function (p) {
        var d1 = dist(p, st.c1);
        var d2 = dist(p, st.c2);
        var grp = d1 <= d2 ? 1 : 2;
        var fill = !st.assigned ? 'var(--ink-muted)' : (grp === 1 ? 'var(--chart-1)' : 'var(--chart-2)');
        svg.appendChild(el('circle', {
          cx: sx(p.x), cy: sy(p.y), r: 6.5, fill: fill, stroke: 'var(--surface-solid)', 'stroke-width': 1.8
        }));
        svg.appendChild(el('text', {
          x: sx(p.x) + 9, y: sy(p.y) + 4, 'font-size': 11, 'font-weight': '700', class: 'svg-title'
        }, p.id));
      });

      /* Draw centroids as diamonds */
      [
        { c: st.c1, fill: 'var(--chart-1)', lbl: 'C1' },
        { c: st.c2, fill: 'var(--chart-2)', lbl: 'C2' }
      ].forEach(function (item) {
        var cx = sx(item.c.x), cy = sy(item.c.y);
        svg.appendChild(el('polygon', {
          points: cx + ',' + (cy - 9) + ' ' + (cx + 9) + ',' + cy + ' ' + cx + ',' + (cy + 9) + ' ' + (cx - 9) + ',' + cy,
          fill: item.fill, stroke: 'var(--ink-primary)', 'stroke-width': 2
        }));
      });

      svg.appendChild(el('text', { x: padL + w / 2, y: 254, 'text-anchor': 'middle', 'font-size': 11 }, 'Data usage (GB per month)'));
      svg.appendChild(el('text', {
        x: 13, y: padT + h / 2, 'text-anchor': 'middle', 'font-size': 11,
        transform: 'rotate(-90 13 ' + (padT + h / 2) + ')'
      }, 'Monthly bill (₹100s)'));

      if (note) note.textContent = st.note;
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-km-step'), 10);
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render(idx);
      });
    });

    render(0);
  }

  /* 2. Elbow & Silhouette Interactive Chart (real connecttel_customers.csv data) */
  function initElbow() {
    var svg = document.getElementById('elbow-svg');
    var slider = document.getElementById('elbow-k-slider');
    if (!svg || !slider || !window.FDP_DATA) return;

    var data = window.FDP_DATA.elbowData;

    function render() {
      var k = parseInt(slider.value, 10);
      var row = data[k - 1];
      document.getElementById('elbow-k-val').textContent = String(k);
      document.getElementById('elbow-inertia').textContent = row.inertia.toLocaleString('en-IN');
      document.getElementById('elbow-sil').textContent = row.silhouette !== null ? row.silhouette.toFixed(3) : 'N/A';

      var advice = document.getElementById('elbow-advice');
      if (k === 4) {
        advice.textContent = 'k = 4 is the clear elbow (inertia drops steeply up to 4 then flattens) and achieves the highest silhouette score (0.575). Marketing can cleanly act on 4 personas.';
      } else if (k < 4) {
        advice.textContent = 'With k = ' + k + ', inertia is still high and distinct customer behaviours are merged together.';
      } else {
        advice.textContent = 'Beyond k = 4, inertia drops slowly while silhouette falls to ' + row.silhouette.toFixed(3) + '. Too many overlapping segments make campaigns harder to run.';
      }

      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var padL = 54, padR = 20, padT = 20, padB = 36;
      var w = 440 - padL - padR;
      var h = 230 - padT - padB;
      function sx(val) { return padL + ((val - 1) / 7) * w; }
      function sy(inert) { return padT + (1 - inert / 8500) * h; }

      [0, 2000, 4000, 6000, 8000].forEach(function (g) {
        svg.appendChild(el('line', { x1: padL, y1: sy(g), x2: padL + w, y2: sy(g), class: 'svg-grid' }));
        svg.appendChild(el('text', { x: padL - 8, y: sy(g) + 4, 'text-anchor': 'end', 'font-size': 10 }, String(g)));
      });

      /* Highlight k=4 elbow */
      svg.appendChild(el('line', {
        x1: sx(4), y1: padT, x2: sx(4), y2: padT + h,
        stroke: 'var(--chart-3)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3'
      }));
      svg.appendChild(el('text', { x: sx(4), y: 13, 'text-anchor': 'middle', 'font-size': 10, 'font-weight': '700', fill: 'var(--chart-3)' }, 'Elbow: k = 4'));

      var ptsStr = data.map(function (d) { return sx(d.k).toFixed(1) + ',' + sy(d.inertia).toFixed(1); }).join(' ');
      svg.appendChild(el('polyline', { points: ptsStr, fill: 'none', stroke: 'var(--chart-6)', 'stroke-width': 2.5 }));

      data.forEach(function (d) {
        var isActive = d.k === k;
        svg.appendChild(el('circle', {
          cx: sx(d.k), cy: sy(d.inertia), r: isActive ? 6.5 : 4,
          fill: isActive ? 'var(--chart-2)' : 'var(--chart-6)',
          stroke: 'var(--surface-solid)', 'stroke-width': 1.8
        }));
        svg.appendChild(el('text', { x: sx(d.k), y: padT + h + 15, 'text-anchor': 'middle', 'font-size': 10 }, 'k=' + d.k));
      });

      svg.appendChild(el('text', { x: padL + w / 2, y: 224, 'text-anchor': 'middle', 'font-size': 11 }, 'Number of clusters (k)'));
    }

    slider.addEventListener('input', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', function () {
    initWorkedKMeans();
    initElbow();

    if (window.initTopicQuiz) {
      window.initTopicQuiz('seg-quiz', [
        {
          q: 'How is unsupervised learning different from supervised learning?',
          options: [
            'Unsupervised learning always achieves higher accuracy.',
            'Unsupervised data comes without labels or an answer key, so the algorithm discovers structure on its own.',
            'Unsupervised learning cannot use numerical columns.',
            'Unsupervised learning only works on text documents.'
          ],
          answer: 1,
          explain: 'In unsupervised learning there is no target label like churned yes/no; we evaluate usefulness with measures like elbow, silhouette and business sense.'
        },
        {
          q: 'Why must you scale features with StandardScaler before running K-Means on ConnectTel data?',
          options: [
            'To remove all outliers automatically.',
            'Because unscaled rupees (hundreds to thousands) would swamp months of tenure and GB of data in Euclidean distance.',
            'Because K-Means only accepts positive integers.',
            'To turn clustering into a supervised problem.'
          ],
          answer: 1,
          explain: 'Euclidean distance treats a 100-rupee bill gap as larger than a 58-month tenure gap unless features are standardised to comparable units.'
        },
        {
          q: 'When does K-Means stop repeating its Assign and Update steps?',
          options: [
            'After exactly two rounds.',
            'When accuracy reaches 95%.',
            'When no customer changes group and the centroids stop moving (convergence).',
            'When inertia becomes negative.'
          ],
          answer: 2,
          explain: 'K-Means alternates Assign and Update until assignments stop changing, meaning the centroids have stabilised.'
        },
        {
          q: 'In ConnectTel segmentation, Struggling Switchers have a 45% churn rate while Budget Basics have 10%. What is the smart business action?',
          options: [
            'Send the same ₹500 offer to every customer.',
            'Prioritise urgent service fixes and onboarding calls for Struggling Switchers, and use low-cost SMS upsells for Budget Basics.',
            'Delete Budget Basics from the database.',
            'Ignore churn risk once segments are created.'
          ],
          answer: 1,
          explain: 'Combining unsupervised segments (who they are) with supervised churn risk (how risky) directs retention budget where it matters most.'
        }
      ]);
    }
  });
})();
