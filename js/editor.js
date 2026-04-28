/**
 * editor.js – Markdown + Mermaid editor for creating speaking activities
 */

const Editor = (() => {

  let editingId = null;

  const DEFAULT_TEMPLATE = `# Speaking Activity Title

## Situation
Describe the communication situation here.

## Prompt
What should the student do or say?

## Scaffolded Sentences
- Sentence starter 1: ___
- Sentence starter 2: ___
- Sentence starter 3: ___

## Dialogue Example
**Speaker A:** Hello! How are you?
**You:** ___
**Speaker A:** Great! What do you think about...?
**You:** ___

## Visual Guide (Mermaid)
\`\`\`mermaid
graph TD
    A[Start] --> B[Greet]
    B --> C[Introduce yourself]
    C --> D[Ask a question]
    D --> E[Listen and respond]
\`\`\`

## Notes
Add any additional notes or tips here.
`;

  function render(id = null) {
    editingId = id;
    const concept = id ? DB.getConceptById(id) : null;

    const allTags = DB.getTags();
    const selectedTags = concept ? (concept.tags || []) : [];

    const html = `
      <div>
        <div class="flex items-center justify-between mb-6">
          <h1 class="text-2xl font-bold text-gray-900">${concept ? 'Edit Activity' : 'Create Activity'}</h1>
          <div class="flex gap-2">
            <button onclick="Editor.save()" class="bg-indigo-600 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-700 text-sm">
              💾 Save
            </button>
            ${concept ? `<button onclick="Editor.deleteConcept('${id}')" class="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-xl font-medium hover:bg-red-100 text-sm">
              🗑️ Delete
            </button>` : ''}
          </div>
        </div>

        <!-- Metadata form -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h2 class="font-semibold text-gray-700 mb-4">Activity Details</h2>
          <div class="grid sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Title *</label>
              <input id="ed-title" type="text" value="${concept ? concept.title : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="e.g. Introduce Yourself" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Module</label>
              <input id="ed-module" type="text" value="${concept ? concept.module : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="e.g. Module 1: Introductions" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Chapter</label>
              <input id="ed-chapter" type="text" value="${concept ? concept.chapter : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="e.g. Chapter 1: Meeting People" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Language</label>
              <select id="ed-language" class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none">
                <option value="en" ${(!concept || concept.language === 'en') ? 'selected' : ''}>🇬🇧 English</option>
                <option value="fr" ${(concept && concept.language === 'fr') ? 'selected' : ''}>🇫🇷 French</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Level</label>
              <select id="ed-level" class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none">
                <option value="1" ${(!concept || concept.level === 1) ? 'selected' : ''}>Level 1 – Recognition</option>
                <option value="2" ${(concept && concept.level === 2) ? 'selected' : ''}>Level 2 – Completion</option>
                <option value="3" ${(concept && concept.level === 3) ? 'selected' : ''}>Level 3 – Guided Dialogue</option>
                <option value="4" ${(concept && concept.level === 4) ? 'selected' : ''}>Level 4 – Free Speaking</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Prompt / Task</label>
              <input id="ed-prompt" type="text" value="${concept ? concept.prompt.replace(/"/g, '&quot;') : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="What should the student do?" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Situation</label>
              <input id="ed-situation" type="text" value="${concept ? concept.situation.replace(/"/g, '&quot;') : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="Describe the communication context" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Free Speaking Prompt</label>
              <input id="ed-freePrompt" type="text" value="${concept ? concept.freePrompt.replace(/"/g, '&quot;') : ''}"
                class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
                placeholder="Open-ended speaking task" />
            </div>
          </div>

          <!-- Tags -->
          <div class="mt-4">
            <label class="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Tags</label>
            <div class="flex flex-wrap gap-2 mb-2" id="tag-list">
              ${allTags.map(t => `
                <span onclick="Editor.toggleTag(this, '${t}')"
                  class="tag-pill badge bg-gray-100 text-gray-600 cursor-pointer select-none ${selectedTags.includes(t) ? 'selected' : ''}">
                  ${t}
                </span>`).join('')}
            </div>
            <div class="flex gap-2">
              <input id="new-tag-input" type="text" placeholder="Add new tag..."
                class="border-2 border-gray-200 rounded-xl px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none"
                onkeydown="if(event.key==='Enter') Editor.addTag()" />
              <button onclick="Editor.addTag()" class="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl text-sm hover:bg-gray-200">+ Add</button>
            </div>
          </div>
        </div>

        <!-- Markdown Editor + Preview -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          <div class="flex border-b border-gray-100">
            <button onclick="Editor.switchTab('write')" id="tab-write"
              class="px-5 py-3 text-sm font-medium text-indigo-600 border-b-2 border-indigo-600">
              ✏️ Write
            </button>
            <button onclick="Editor.switchTab('preview')" id="tab-preview"
              class="px-5 py-3 text-sm font-medium text-gray-400 hover:text-gray-600">
              👁️ Preview
            </button>
          </div>
          <div id="editor-write" class="p-4">
            <textarea id="md-editor"
              class="w-full font-mono text-sm text-gray-700 border-0 focus:outline-none resize-none"
              style="min-height:400px"
              oninput="Editor.updatePreview()"
              placeholder="Write your speaking activity in Markdown...">${concept ? (concept.markdown || DEFAULT_TEMPLATE) : DEFAULT_TEMPLATE}</textarea>
          </div>
          <div id="editor-preview" class="p-4 hidden">
            <div id="md-preview" class="md-preview"></div>
          </div>
        </div>

        <!-- Scaffolded sentences -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-semibold text-gray-700">Scaffolded Sentences</h2>
            <button onclick="Editor.addScaffold()" class="text-sm text-indigo-600 hover:underline">+ Add</button>
          </div>
          <div id="scaffold-list" class="space-y-2">
            ${(concept ? concept.scaffolded : ['Hi, my name is ___. I am from ___.', 'I study ___ and I enjoy ___.', 'Nice to meet you!']).map((s, i) => `
              <div class="flex gap-2 items-center">
                <input type="text" value="${s.replace(/"/g, '&quot;')}" data-scaffold="${i}"
                  class="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none" />
                <button onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 text-lg leading-none">×</button>
              </div>`).join('')}
          </div>
        </div>

        <!-- Multiple choice (Level 1) -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-semibold text-gray-700">Multiple Choice Options <span class="text-xs text-gray-400">(Level 1)</span></h2>
            <button onclick="Editor.addChoice()" class="text-sm text-indigo-600 hover:underline">+ Add</button>
          </div>
          <div id="choice-list" class="space-y-2">
            ${(concept ? concept.choices : [
              { text: 'Correct answer example', correct: true },
              { text: 'Wrong answer example', correct: false },
            ]).map((ch, i) => `
              <div class="flex gap-2 items-center">
                <input type="text" value="${ch.text.replace(/"/g, '&quot;')}" data-choice="${i}"
                  class="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none" />
                <label class="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                  <input type="checkbox" ${ch.correct ? 'checked' : ''} data-correct="${i}" class="accent-indigo-600" /> Correct
                </label>
                <button onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 text-lg leading-none">×</button>
              </div>`).join('')}
          </div>
        </div>

        <!-- Completion sentence -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
          <h2 class="font-semibold text-gray-700 mb-3">Completion Sentence <span class="text-xs text-gray-400">(Level 2 – use ___ for blanks)</span></h2>
          <input id="ed-completion" type="text" value="${concept ? concept.completion.replace(/"/g, '&quot;') : 'Hi, my name is ___. I am from ___ and I study ___.'}",
            class="w-full border-2 border-gray-200 rounded-xl px-3 py-2 text-gray-700 focus:border-indigo-400 focus:outline-none"
            placeholder="Sentence with ___ blanks" />
        </div>
      </div>`;

    document.getElementById('page-editor').innerHTML = html;
    updatePreview();
  }

  function switchTab(tab) {
    const write   = document.getElementById('editor-write');
    const preview = document.getElementById('editor-preview');
    const tw = document.getElementById('tab-write');
    const tp = document.getElementById('tab-preview');

    if (tab === 'write') {
      write.classList.remove('hidden');
      preview.classList.add('hidden');
      tw.classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
      tw.classList.remove('text-gray-400');
      tp.classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
      tp.classList.add('text-gray-400');
    } else {
      write.classList.add('hidden');
      preview.classList.remove('hidden');
      tp.classList.add('text-indigo-600', 'border-b-2', 'border-indigo-600');
      tp.classList.remove('text-gray-400');
      tw.classList.remove('text-indigo-600', 'border-b-2', 'border-indigo-600');
      tw.classList.add('text-gray-400');
      updatePreview();
      // Render mermaid
      setTimeout(() => {
        try { mermaid.init(undefined, document.querySelectorAll('#md-preview .mermaid')); } catch(e) {}
      }, 100);
    }
  }

  function updatePreview() {
    const md  = document.getElementById('md-editor');
    const pre = document.getElementById('md-preview');
    if (!md || !pre) return;

    // Parse mermaid blocks before marked
    let raw = md.value;
    const mermaidBlocks = [];
    raw = raw.replace(/```mermaid\n([\s\S]*?)```/g, (_, code) => {
      const id = `mermaid-${mermaidBlocks.length}`;
      mermaidBlocks.push({ id, code: code.trim() });
      return `<div class="mermaid" id="${id}">${code.trim()}</div>`;
    });

    pre.innerHTML = marked.parse(raw);

    // Re-render mermaid
    setTimeout(() => {
      try { mermaid.init(undefined, document.querySelectorAll('#md-preview .mermaid')); } catch(e) {}
    }, 50);
  }

  function toggleTag(el, tag) {
    el.classList.toggle('selected');
  }

  function addTag() {
    const input = document.getElementById('new-tag-input');
    const tag   = input.value.trim().toLowerCase();
    if (!tag) return;
    DB.saveTag(tag);
    const list = document.getElementById('tag-list');
    const span = document.createElement('span');
    span.className = 'tag-pill badge bg-gray-100 text-gray-600 cursor-pointer select-none selected';
    span.textContent = tag;
    span.setAttribute('onclick', `Editor.toggleTag(this, '${tag}')`);
    list.appendChild(span);
    input.value = '';
  }

  function addScaffold() {
    const list = document.getElementById('scaffold-list');
    const idx  = list.children.length;
    const div  = document.createElement('div');
    div.className = 'flex gap-2 items-center';
    div.innerHTML = `
      <input type="text" value="" data-scaffold="${idx}"
        class="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none"
        placeholder="Sentence starter with ___" />
      <button onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 text-lg leading-none">×</button>`;
    list.appendChild(div);
  }

  function addChoice() {
    const list = document.getElementById('choice-list');
    const idx  = list.children.length;
    const div  = document.createElement('div');
    div.className = 'flex gap-2 items-center';
    div.innerHTML = `
      <input type="text" value="" data-choice="${idx}"
        class="flex-1 border-2 border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 focus:border-indigo-400 focus:outline-none"
        placeholder="Answer option" />
      <label class="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
        <input type="checkbox" data-correct="${idx}" class="accent-indigo-600" /> Correct
      </label>
      <button onclick="this.parentElement.remove()" class="text-red-400 hover:text-red-600 text-lg leading-none">×</button>`;
    list.appendChild(div);
  }

  function save() {
    const title = document.getElementById('ed-title').value.trim();
    if (!title) { alert('Please enter a title.'); return; }

    // Collect scaffolds
    const scaffolds = [...document.querySelectorAll('[data-scaffold]')]
      .map(el => el.value.trim()).filter(Boolean);

    // Collect choices
    const choiceInputs  = [...document.querySelectorAll('[data-choice]')];
    const correctInputs = [...document.querySelectorAll('[data-correct]')];
    const choices = choiceInputs.map((el, i) => ({
      text:    el.value.trim(),
      correct: correctInputs[i] ? correctInputs[i].checked : false,
    })).filter(c => c.text);

    // Collect tags
    const tags = [...document.querySelectorAll('.tag-pill.selected')]
      .map(el => el.textContent.trim());

    const concept = {
      id:         editingId || `c${Date.now()}`,
      title,
      module:     document.getElementById('ed-module').value.trim() || 'Custom Module',
      chapter:    document.getElementById('ed-chapter').value.trim() || 'Custom Chapter',
      language:   document.getElementById('ed-language').value,
      level:      parseInt(document.getElementById('ed-level').value),
      prompt:     document.getElementById('ed-prompt').value.trim(),
      situation:  document.getElementById('ed-situation').value.trim(),
      freePrompt: document.getElementById('ed-freePrompt').value.trim(),
      completion: document.getElementById('ed-completion').value.trim(),
      scaffolded: scaffolds,
      choices,
      tags,
      dialogue:   editingId ? (DB.getConceptById(editingId)?.dialogue || []) : [],
      markdown:   document.getElementById('md-editor').value,
      mermaid:    null,
    };

    DB.saveConcept(concept);
    DB.rebuildTags();

    // Init SM-2 if new
    if (!editingId) {
      const state = SM2.createState();
      DB.saveReview({ ...state, conceptId: concept.id });
    }

    // Show success
    const btn = document.querySelector('button[onclick="Editor.save()"]');
    if (btn) {
      btn.textContent = '✅ Saved!';
      btn.classList.add('bg-green-600');
      btn.classList.remove('bg-indigo-600');
      setTimeout(() => {
        btn.textContent = '💾 Save';
        btn.classList.remove('bg-green-600');
        btn.classList.add('bg-indigo-600');
      }, 2000);
    }

    editingId = concept.id;
  }

  function deleteConcept(id) {
    if (!confirm('Delete this activity? This cannot be undone.')) return;
    DB.deleteConcept(id);
    DB.rebuildTags();
    navigate('library');
  }

  return { render, switchTab, updatePreview, toggleTag, addTag, addScaffold, addChoice, save, deleteConcept };
})();
