/* Single-card interactive Quiz engine with neumorphic circular progress result (DOM API only) */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  function createSvgIcon(pathD) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', pathD);
    svg.appendChild(path);
    return svg;
  }

  function buildNeumorphicRing(correct, total) {
    var pct = Math.round((correct / total) * 100);
    var r = 68;
    var circ = 2 * Math.PI * r;
    var correctLen = (correct / total) * circ;
    var wrongLen = circ - correctLen;

    var ring = document.createElement('div');
    ring.className = 'neo-ring';
    ring.setAttribute('role', 'img');
    ring.setAttribute('aria-label', pct + ' percent correct, ' + correct + ' out of ' + total + ' questions');

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'neo-ring-svg');
    svg.setAttribute('viewBox', '0 0 176 176');

    /* Red track for wrong answers */
    if (wrongLen > 0.5) {
      var wrongCircle = document.createElementNS(NS, 'circle');
      wrongCircle.setAttribute('cx', '88');
      wrongCircle.setAttribute('cy', '88');
      wrongCircle.setAttribute('r', String(r));
      wrongCircle.setAttribute('fill', 'none');
      wrongCircle.setAttribute('stroke', 'var(--chart-5)');
      wrongCircle.setAttribute('stroke-width', '24');
      wrongCircle.setAttribute('stroke-dasharray', circ.toFixed(1));
      wrongCircle.setAttribute('stroke-dashoffset', '0');
      svg.appendChild(wrongCircle);
    }

    /* Green arc for correct answers */
    if (correctLen > 0.5) {
      var okCircle = document.createElementNS(NS, 'circle');
      okCircle.setAttribute('cx', '88');
      okCircle.setAttribute('cy', '88');
      okCircle.setAttribute('r', String(r));
      okCircle.setAttribute('fill', 'none');
      okCircle.setAttribute('stroke', 'var(--chart-3)');
      okCircle.setAttribute('stroke-width', '24');
      okCircle.setAttribute('stroke-linecap', correct === total ? 'butt' : 'round');
      okCircle.setAttribute('stroke-dasharray', correctLen.toFixed(1) + ' ' + circ.toFixed(1));
      okCircle.setAttribute('stroke-dashoffset', '0');
      svg.appendChild(okCircle);
    }

    var inner = document.createElement('div');
    inner.className = 'neo-ring-inner';
    var pctEl = document.createElement('div');
    pctEl.className = 'neo-ring-pct';
    pctEl.textContent = pct + '%';
    var subEl = document.createElement('div');
    subEl.className = 'neo-ring-sub';
    subEl.textContent = correct + ' / ' + total;
    inner.appendChild(pctEl);
    inner.appendChild(subEl);

    ring.appendChild(svg);
    ring.appendChild(inner);
    return ring;
  }

  window.initTopicQuiz = function (containerId, questions) {
    var root = document.getElementById(containerId);
    if (!root || !questions || !questions.length) return;

    var idx = 0;
    var selected = null;
    var checked = false;
    var score = 0;

    function render() {
      while (root.firstChild) root.removeChild(root.firstChild);

      if (idx >= questions.length) {
        var wrong = questions.length - score;
        var wrap = document.createElement('div');
        wrap.className = 'quiz-result-wrap';

        wrap.appendChild(buildNeumorphicRing(score, questions.length));

        var copy = document.createElement('div');
        copy.className = 'quiz-result-copy';

        var doneMeta = document.createElement('div');
        doneMeta.className = 'quiz-meta';
        doneMeta.textContent = 'Quiz complete';
        copy.appendChild(doneMeta);

        var doneTitle = document.createElement('div');
        doneTitle.className = 'quiz-question';
        doneTitle.textContent = score === questions.length
          ? 'All ' + questions.length + ' answers correct.'
          : score + ' of ' + questions.length + ' answers correct.';
        copy.appendChild(doneTitle);

        var legend = document.createElement('div');
        legend.className = 'quiz-legend';

        var okItem = document.createElement('span');
        okItem.className = 'quiz-legend-item';
        var okDot = document.createElement('span');
        okDot.className = 'quiz-dot quiz-dot--correct';
        var okTxt = document.createElement('span');
        okTxt.textContent = 'Correct: ' + score;
        okItem.appendChild(okDot);
        okItem.appendChild(okTxt);

        var wrItem = document.createElement('span');
        wrItem.className = 'quiz-legend-item';
        var wrDot = document.createElement('span');
        wrDot.className = 'quiz-dot quiz-dot--wrong';
        var wrTxt = document.createElement('span');
        wrTxt.textContent = 'Wrong: ' + wrong;
        wrItem.appendChild(wrDot);
        wrItem.appendChild(wrTxt);

        legend.appendChild(okItem);
        legend.appendChild(wrItem);
        copy.appendChild(legend);

        var doneNote = document.createElement('p');
        doneNote.textContent = score === questions.length
          ? 'Strong grasp of this topic. Continue to the next module.'
          : 'Review the Key points above and try again to strengthen any missed ideas.';
        copy.appendChild(doneNote);

        var restartBtn = document.createElement('button');
        restartBtn.type = 'button';
        restartBtn.className = 'btn btn--primary';
        restartBtn.appendChild(createSvgIcon('M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5'));
        var restartSpan = document.createElement('span');
        restartSpan.textContent = 'Start again';
        restartBtn.appendChild(restartSpan);
        restartBtn.addEventListener('click', function () {
          idx = 0;
          selected = null;
          checked = false;
          score = 0;
          render();
          if (window.showToast) window.showToast('Quiz restarted');
        });
        copy.appendChild(restartBtn);

        wrap.appendChild(copy);
        root.appendChild(wrap);
        return;
      }

      var q = questions[idx];

      var meta = document.createElement('div');
      meta.className = 'quiz-meta';
      var qCount = document.createElement('span');
      qCount.textContent = 'Question ' + (idx + 1) + ' of ' + questions.length;
      var qScore = document.createElement('span');
      qScore.textContent = 'Score: ' + score;
      meta.appendChild(qCount);
      meta.appendChild(qScore);
      root.appendChild(meta);

      var qText = document.createElement('div');
      qText.className = 'quiz-question';
      qText.textContent = q.q;
      root.appendChild(qText);

      var optsWrap = document.createElement('div');
      optsWrap.className = 'quiz-options';
      optsWrap.setAttribute('role', 'radiogroup');
      optsWrap.setAttribute('aria-label', q.q);

      q.options.forEach(function (optText, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt';
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(selected === i));
        if (selected === i) btn.classList.add('is-selected');
        if (checked) {
          if (i === q.answer) btn.classList.add('is-correct');
          else if (selected === i) btn.classList.add('is-wrong');
          btn.disabled = true;
        }

        var badge = document.createElement('strong');
        badge.textContent = String.fromCharCode(65 + i) + '.';
        var label = document.createElement('span');
        label.textContent = optText;
        btn.appendChild(badge);
        btn.appendChild(label);

        btn.addEventListener('click', function () {
          if (checked) return;
          selected = i;
          render();
        });
        optsWrap.appendChild(btn);
      });
      root.appendChild(optsWrap);

      if (checked) {
        var fb = document.createElement('div');
        fb.className = 'quiz-feedback';
        var prefix = selected === q.answer ? 'Correct. ' : 'Not quite. ';
        fb.textContent = prefix + q.explain;
        root.appendChild(fb);
      }

      var actions = document.createElement('div');
      actions.className = 'btn-group';

      if (!checked) {
        var checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.className = 'btn btn--primary';
        checkBtn.disabled = selected === null;
        checkBtn.appendChild(createSvgIcon('M20 6 9 17l-5-5'));
        var checkSpan = document.createElement('span');
        checkSpan.textContent = 'Check answer';
        checkBtn.appendChild(checkSpan);
        checkBtn.addEventListener('click', function () {
          if (selected === null) return;
          checked = true;
          if (selected === q.answer) score += 1;
          render();
        });
        actions.appendChild(checkBtn);
      } else {
        var nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.className = 'btn btn--primary';
        nextBtn.appendChild(createSvgIcon('M5 12h14m-6-6 6 6-6 6'));
        var nextSpan = document.createElement('span');
        nextSpan.textContent = idx + 1 < questions.length ? 'Next question' : 'See results';
        nextBtn.appendChild(nextSpan);
        nextBtn.addEventListener('click', function () {
          idx += 1;
          selected = null;
          checked = false;
          render();
        });
        actions.appendChild(nextBtn);
      }

      var resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'btn';
      resetBtn.appendChild(createSvgIcon('M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5'));
      var resetSpan = document.createElement('span');
      resetSpan.textContent = 'Start again';
      resetBtn.appendChild(resetSpan);
      resetBtn.addEventListener('click', function () {
        idx = 0;
        selected = null;
        checked = false;
        score = 0;
        render();
      });
      actions.appendChild(resetBtn);

      root.appendChild(actions);
    }

    render();
  };
})();
