/* Renders the ConnectTel scatter preview chart in the Home page Playground Spotlight */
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

  document.addEventListener('DOMContentLoaded', function () {
    var svg = document.getElementById('home-preview-svg');
    var tbody = document.getElementById('home-preview-tbody');
    if (!svg || !window.FDP_DATA || !window.FDP_DATA.segPoints) return;

    var pts = window.FDP_DATA.segPoints.slice(0, 48);
    var padL = 52, padR = 16, padT = 14, padB = 36;
    var w = 440 - padL - padR;
    var h = 236 - padT - padB;
    function sx(gb) { return padL + (gb / 65) * w; }
    function sy(bill) { return padT + (1 - (bill - 150) / 1700) * h; }

    [300, 600, 900, 1200, 1500, 1800].forEach(function (b) {
      svg.appendChild(el('line', { x1: padL, y1: sy(b), x2: padL + w, y2: sy(b), class: 'svg-grid' }));
      svg.appendChild(el('text', { x: padL - 8, y: sy(b) + 4, 'text-anchor': 'end', 'font-size': 10 }, '₹' + b));
    });
    [0, 15, 30, 45, 60].forEach(function (gb) {
      svg.appendChild(el('text', { x: sx(gb), y: padT + h + 15, 'text-anchor': 'middle', 'font-size': 10 }, gb + ' GB'));
    });

    svg.appendChild(el('line', { x1: padL, y1: padT + h, x2: padL + w, y2: padT + h, class: 'svg-axis' }));

    pts.forEach(function (p) {
      svg.appendChild(el('circle', {
        cx: sx(Math.min(64, p.data)),
        cy: sy(Math.max(180, Math.min(1820, p.bill))),
        r: 4.2,
        fill: p.churned ? 'var(--chart-2)' : 'var(--chart-1)',
        opacity: '0.88'
      }));
    });

    svg.appendChild(el('text', { x: padL + w / 2, y: 230, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600' }, 'Data usage (GB / month)'));
    svg.appendChild(el('text', {
      x: 13, y: padT + h / 2, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '600',
      transform: 'rotate(-90 13 ' + (padT + h / 2) + ')'
    }, 'Monthly bill (₹)'));

    if (tbody) {
      pts.slice(0, 8).forEach(function (p) {
        var tr = document.createElement('tr');
        [p.id, '₹' + p.bill, p.data + ' GB', p.tenure + ' mo', p.churned ? 'Yes' : 'No'].forEach(function (val) {
          var td = document.createElement('td');
          td.textContent = val;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }
  });
})();
