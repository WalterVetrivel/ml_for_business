/* Searchable, category-filtered Glossary on Resources page (safe DOM rendering) */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var grid = document.getElementById('glossary-grid');
    var searchInput = document.getElementById('glossary-search');
    var filterBtns = document.querySelectorAll('[data-gloss-cat]');
    var countEl = document.getElementById('glossary-count');
    if (!grid || !window.GLOSSARY_TERMS) return;

    var entries = Object.keys(window.GLOSSARY_TERMS).map(function (k) {
      return window.GLOSSARY_TERMS[k];
    }).sort(function (a, b) {
      return a.term.localeCompare(b.term);
    });

    var activeCat = 'All';

    function render() {
      var q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      var matches = entries.filter(function (item) {
        var catOk = activeCat === 'All' || item.category === activeCat;
        var textOk = !q || item.term.toLowerCase().indexOf(q) !== -1 || item.def.toLowerCase().indexOf(q) !== -1;
        return catOk && textOk;
      });

      while (grid.firstChild) grid.removeChild(grid.firstChild);

      if (countEl) {
        countEl.textContent = matches.length + ' of ' + entries.length + ' terms shown';
      }

      if (!matches.length) {
        var empty = document.createElement('div');
        empty.className = 'glass-card';
        var p = document.createElement('p');
        p.textContent = 'No glossary terms match your search. Clear the filter to view all terms.';
        empty.appendChild(p);
        grid.appendChild(empty);
        return;
      }

      matches.forEach(function (item) {
        var card = document.createElement('article');
        card.className = 'glossary-item';

        var title = document.createElement('h3');
        title.className = 'card-title';
        title.textContent = item.term;

        var tagRow = document.createElement('div');
        tagRow.className = 'tag-row';
        var tag = document.createElement('span');
        tag.className = 'tag ' + item.tagClass;
        tag.textContent = item.category;
        tagRow.appendChild(tag);

        var desc = document.createElement('p');
        desc.textContent = item.def;

        card.appendChild(title);
        card.appendChild(tagRow);
        card.appendChild(desc);
        grid.appendChild(card);
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', render);
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-gloss-cat');
        filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
        render();
      });
    });

    render();
  });
})();
