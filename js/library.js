/**
 * library.js – Library page: browse, search, filter by tags
 * Hierarchical: Module → Chapter → Concept
 */

const Library = (() => {

  let activeFilter = { tags: [], lang: '', search: '', level: 0 };

  function render() {
    const concepts = DB.getConcepts();
    const tags     = DB.getTags();

    const html = `
      <div>
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Activity Library</h1>
          <button onclick="navigate('editor')" class="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 text-sm">
            + New Activity
          </button>
        </div>

        <!-- Search & Filters -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-5">
          <div class="flex gap-3 mb-3">
            <input id="lib-search" type="text" placeholder="🔍 Search activities..."
              class="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none"
              oninput="Library.applyFilter()" />
            <select id="lib-lang" onchange="Library.applyFilter()"
              class="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none">
              <option value="">All Languages</option>
              <option value="en">🇬🇧 English</option>
              <option value="fr">🇫🇷 French</option>
            </select>
            <select id="lib-level" onchange="Library.applyFilter()"
              class="border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none">
              <option value="0">All Levels</option>
              <option value="1">Level 1 – Recognition</option>
              <option value="2">Level 2 – Completion</option>
              <option value="3">Level 3 – Dialogue</option>
              <option value="4">Level 4 – Free Speaking</option>
            </select>
          </div>
          <!-- Tag filters -->
          <div class="flex flex-wrap gap-2">
            ${tags.map(t => `
              <span onclick="Library.toggleTagFilter('${t}', this)"
                class="tag-pill badge bg-gray-100 text-gray-600 text-xs cursor-pointer select-none">
                ${t}
              </span>`).join('')}
          </div>
        </div>

        <!-- Concept list -->
        <div id="lib-content">
          ${renderConcepts(concepts)}
        </div>
      </div>`;

    document.getElementById('page-library').innerHTML = html;
  }

  function renderConcepts(concepts) {
    if (concepts.length === 0) {
      return `<div class="text-center py-12 text-gray-400">
        <div class="text-4xl mb-3">📭</div>
        <p>No activities found. Try adjusting your filters or create a new one.</p>
      </div>`;
    }

    // Group by module → chapter
    const tree = {};
    concepts.forEach(c => {
      if (!tree[c.module]) tree[c.module] = {};
      if (!tree[c.module][c.chapter]) tree[c.module][c.chapter] = [];
      tree[c.module][c.chapter].push(c);
    });

    return Object.entries(tree).map(([mod, chapters]) => `
      <div class="mb-6">
        <h2 class="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2">
          <span class="text-indigo-500">📚</span> ${mod}
        </h2>
        ${Object.entries(chapters).map(([chap, items]) => `
          <div class="mb-4 ml-4">
            <h3 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
              <span>📖</span> ${chap}
            </h3>
            <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              ${items.map(c => renderConceptCard(c)).join('')}
            </div>
          </div>`).join('')}
      </div>`).join('');
  }

  function renderConceptCard(c) {
    const review = DB.getReviewByConceptId(c.id);
    const due    = SM2.isDue(review);
    const days   = SM2.daysUntil(review);
    const levelLabels = { 1: 'Recognition', 2: 'Completion', 3: 'Dialogue', 4: 'Free Speaking' };
    const mastered = review && review.repetitions >= 3 && review.ef >= 2.0;

    return `
      <div class="card-hover bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div class="flex items-start justify-between mb-2">
          <span class="badge level-${c.level} text-xs">${levelLabels[c.level] || 'Practice'}</span>
          <div class="flex items-center gap-1">
            ${mastered ? '<span title="Mastered" class="text-green-500 text-sm">✅</span>' : ''}
            ${due ? '<span title="Due for review" class="text-orange-500 text-sm">🔔</span>' : ''}
            <span class="text-xs text-gray-400">${c.language === 'fr' ? '🇫🇷' : '🇬🇧'}</span>
          </div>
        </div>
        <h4 class="font-semibold text-gray-800 mb-1 text-sm">${c.title}</h4>
        <p class="text-xs text-gray-500 mb-2 line-clamp-2">${c.prompt}</p>
        <div class="flex flex-wrap gap-1 mb-3">
          ${(c.tags || []).slice(0, 3).map(t => `<span class="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">${t}</span>`).join('')}
        </div>
        <div class="text-xs text-gray-400 mb-3">
          ${due ? '<span class="text-orange-500 font-medium">Due now</span>' : `Next: ${days}d`}
          ${review ? ` · Rep: ${review.repetitions} · EF: ${(review.ef||2.5).toFixed(1)}` : ''}
        </div>
        <div class="flex gap-2">
          <button onclick="navigate('review', '${c.id}')"
            class="flex-1 bg-indigo-600 text-white text-xs py-1.5 rounded-lg hover:bg-indigo-700 font-medium">
            Practice
          </button>
          <button onclick="navigate('editor', '${c.id}')"
            class="flex-1 bg-gray-100 text-gray-600 text-xs py-1.5 rounded-lg hover:bg-gray-200 font-medium">
            Edit
          </button>
        </div>
      </div>`;
  }

  function applyFilter() {
    const search = (document.getElementById('lib-search')?.value || '').toLowerCase();
    const lang   = document.getElementById('lib-lang')?.value || '';
    const level  = parseInt(document.getElementById('lib-level')?.value || '0');
    const selTags = [...document.querySelectorAll('.tag-pill.selected')].map(el => el.textContent.trim());

    let concepts = DB.getConcepts();

    if (search) {
      concepts = concepts.filter(c =>
        c.title.toLowerCase().includes(search) ||
        c.prompt.toLowerCase().includes(search) ||
        (c.tags || []).some(t => t.toLowerCase().includes(search))
      );
    }
    if (lang)  concepts = concepts.filter(c => c.language === lang);
    if (level) concepts = concepts.filter(c => c.level === level);
    if (selTags.length) {
      concepts = concepts.filter(c => selTags.every(t => (c.tags || []).includes(t)));
    }

    document.getElementById('lib-content').innerHTML = renderConcepts(concepts);
  }

  function toggleTagFilter(tag, el) {
    el.classList.toggle('selected');
    applyFilter();
  }

  return { render, applyFilter, toggleTagFilter };
})();
