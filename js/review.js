/**
 * review.js – Review / speaking practice page
 * Supports all 4 levels: Recognition, Completion, Guided Dialogue, Free Speaking
 */

const Review = (() => {

  let queue        = [];
  let currentIdx   = 0;
  let currentLevel = 1;
  let userResponse = '';
  let answered     = false;

  // ── Queue management ──────────────────────────────────────

  function buildQueue(specificId = null) {
    if (specificId) {
      const c = DB.getConceptById(specificId);
      queue = c ? [c] : [];
    } else {
      const due = Dashboard.getDueToday();
      queue = due.length > 0 ? due : DB.getConcepts().slice(0, 5);
    }
    currentIdx = 0;
    answered   = false;
  }

  // ── Render helpers ────────────────────────────────────────

  function renderLevel1(concept) {
    const choices = [...concept.choices].sort(() => Math.random() - 0.5);
    return `
      <div id="level1-choices" class="space-y-3 mt-4">
        <p class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Choose the best response:</p>
        ${choices.map((ch, i) => `
          <button onclick="Review.selectChoice(this, ${ch.correct})"
            class="w-full text-left px-4 py-3 rounded-xl border-2 border-gray-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 transition text-gray-700 font-medium">
            <span class="inline-block w-6 h-6 rounded-full bg-gray-100 text-center text-xs leading-6 mr-2 font-bold">${String.fromCharCode(65+i)}</span>
            ${ch.text}
          </button>`).join('')}
      </div>`;
  }

  function renderLevel2(concept) {
    return `
      <div class="mt-4">
        <p class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Complete the sentence:</p>
        <div class="bg-indigo-50 rounded-xl p-4 mb-4 text-indigo-800 font-medium text-lg">
          ${concept.completion.replace(/___/g, '<span class="inline-block border-b-2 border-indigo-400 min-w-[60px] text-center text-indigo-400">___</span>')}
        </div>
        <p class="text-sm text-gray-500 mb-2">Suggested scaffolds:</p>
        <div class="space-y-2 mb-4">
          ${concept.scaffolded.map(s => `
            <div class="bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600 border border-gray-200">${s}</div>`).join('')}
        </div>
        <textarea id="user-response" class="speaking-input w-full border-2 border-gray-200 rounded-xl p-3 text-gray-700 focus:border-indigo-400 focus:outline-none"
          placeholder="Type your completed sentence here..." oninput="Review.captureResponse(this.value)"></textarea>
      </div>`;
  }

  function renderLevel3(concept) {
    const lines = concept.dialogue.map((line, i) => {
      const isUser = line.speaker === 'You' || line.speaker === 'Vous';
      return `
        <div class="flex ${isUser ? 'justify-end' : 'justify-start'} mb-3">
          <div class="max-w-xs lg:max-w-md">
            <div class="text-xs text-gray-400 mb-1 ${isUser ? 'text-right' : ''}">${line.speaker}</div>
            <div class="${isUser
              ? 'bg-indigo-600 text-white rounded-2xl rounded-tr-sm'
              : 'bg-gray-100 text-gray-800 rounded-2xl rounded-tl-sm'} px-4 py-2 text-sm">
              ${isUser
                ? `<textarea class="bg-transparent text-white placeholder-indigo-200 w-full focus:outline-none resize-none speaking-input"
                    placeholder="Your response..." oninput="Review.captureResponse(this.value)"
                    style="min-height:50px"></textarea>`
                : line.text}
            </div>
          </div>
        </div>`;
    }).join('');

    return `
      <div class="mt-4">
        <p class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Complete the dialogue:</p>
        <div class="bg-white rounded-xl border border-gray-200 p-4 mb-4">
          ${lines}
        </div>
        <div class="bg-yellow-50 rounded-xl p-3 border border-yellow-200">
          <p class="text-xs font-semibold text-yellow-700 mb-1">💡 Scaffolds</p>
          ${concept.scaffolded.map(s => `<div class="text-sm text-yellow-800">${s}</div>`).join('')}
        </div>
      </div>`;
  }

  function renderLevel4(concept) {
    return `
      <div class="mt-4">
        <p class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Free Speaking Practice:</p>
        <div class="bg-purple-50 rounded-xl p-4 mb-4 border border-purple-200">
          <p class="text-purple-800 font-medium">${concept.freePrompt}</p>
        </div>
        <div class="bg-gray-50 rounded-xl p-3 mb-4 border border-gray-200">
          <p class="text-xs font-semibold text-gray-500 mb-2">💡 Sentence starters:</p>
          ${concept.scaffolded.map(s => `<div class="text-sm text-gray-600 mb-1">${s}</div>`).join('')}
        </div>
        <textarea id="user-response" class="speaking-input w-full border-2 border-gray-200 rounded-xl p-3 text-gray-700 focus:border-indigo-400 focus:outline-none"
          rows="5" placeholder="Write or speak your response here. Take your time!"
          oninput="Review.captureResponse(this.value)"></textarea>
        <div class="flex items-center gap-2 mt-2 text-xs text-gray-400">
          <span>🎙️</span>
          <span>Tip: Say your answer out loud first, then write it down.</span>
        </div>
      </div>`;
  }

  function renderMermaid(concept) {
    if (!concept.mermaid) return '';
    return `
      <div class="mt-4">
        <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Visual Guide</p>
        <div class="mermaid">${concept.mermaid}</div>
      </div>`;
  }

  function renderGradeBar() {
    return `
      <div id="grade-bar" class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40 px-4 py-3">
        <div class="max-w-5xl mx-auto">
          <div id="feedback-area"></div>
          <div class="flex items-center gap-2 mt-2">
            <span class="text-xs text-gray-500 font-medium mr-1">How did it go?</span>
            ${[0,1,2,3,4,5].map(g => {
              const f = FEEDBACK.gradeLabels[g];
              return `<button onclick="Review.grade(${g})"
                class="grade-btn flex-1 py-2 rounded-lg text-xs font-bold ${f.bg} ${f.textColor} border border-gray-200 hover:opacity-80">
                ${g}<br><span class="font-normal text-xs opacity-70">${f.label}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>`;
  }

  // ── Main render ───────────────────────────────────────────

  function render(specificId = null) {
    buildQueue(specificId);

    if (queue.length === 0) {
      document.getElementById('page-review').innerHTML = `
        <div class="text-center py-16">
          <div class="text-5xl mb-4">🎉</div>
          <h2 class="text-2xl font-bold text-gray-800 mb-2">All done for today!</h2>
          <p class="text-gray-500 mb-6">You've completed all your speaking tasks. Come back tomorrow!</p>
          <button onclick="navigate('dashboard')" class="bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-indigo-700">
            Back to Dashboard
          </button>
        </div>`;
      return;
    }

    renderCurrent();
  }

  function renderCurrent() {
    if (currentIdx >= queue.length) {
      renderComplete();
      return;
    }

    const concept = queue[currentIdx];
    const review  = DB.getReviewByConceptId(concept.id);
    answered = false;
    userResponse = '';

    const levelLabels = { 1: 'Recognition', 2: 'Completion', 3: 'Guided Dialogue', 4: 'Free Speaking' };
    const levelIcons  = { 1: '🔍', 2: '✏️', 3: '💬', 4: '🎙️' };

    let activityHtml = '';
    switch (concept.level) {
      case 1: activityHtml = renderLevel1(concept); break;
      case 2: activityHtml = renderLevel2(concept); break;
      case 3: activityHtml = renderLevel3(concept); break;
      case 4: activityHtml = renderLevel4(concept); break;
      default: activityHtml = renderLevel4(concept);
    }

    const html = `
      <div class="pb-32">
        <!-- Progress -->
        <div class="flex items-center gap-3 mb-4">
          <div class="flex-1 bg-gray-200 rounded-full h-2">
            <div class="bg-indigo-500 h-2 rounded-full transition-all" style="width:${Math.round((currentIdx/queue.length)*100)}%"></div>
          </div>
          <span class="text-sm text-gray-500">${currentIdx+1} / ${queue.length}</span>
        </div>

        <!-- Card -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <!-- Header -->
          <div class="flex items-start justify-between mb-3">
            <div>
              <span class="badge level-${concept.level} mb-2 inline-block">
                ${levelIcons[concept.level]} ${levelLabels[concept.level]}
              </span>
              <h2 class="text-xl font-bold text-gray-900">${concept.title}</h2>
              <p class="text-sm text-gray-400">${concept.chapter}</p>
            </div>
            <span class="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-lg">${concept.language === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'}</span>
          </div>

          <!-- Situation -->
          <div class="bg-indigo-50 rounded-xl p-3 mb-3 border-l-4 border-indigo-400">
            <p class="text-xs font-semibold text-indigo-500 uppercase tracking-wide mb-1">Situation</p>
            <p class="text-indigo-800 text-sm">${concept.situation}</p>
          </div>

          <!-- Prompt -->
          <div class="mb-3">
            <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Your Task</p>
            <p class="text-gray-800 font-medium">${concept.prompt}</p>
          </div>

          <!-- Activity -->
          ${activityHtml}

          <!-- Mermaid -->
          ${renderMermaid(concept)}
        </div>

        <!-- Tags -->
        <div class="flex flex-wrap gap-2 mb-4">
          ${(concept.tags || []).map(t => `<span class="text-xs bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full">${t}</span>`).join('')}
        </div>
      </div>

      ${renderGradeBar()}`;

    document.getElementById('page-review').innerHTML = html;

    // Render mermaid if present
    if (concept.mermaid) {
      setTimeout(() => {
        try { mermaid.init(undefined, document.querySelectorAll('.mermaid')); } catch(e) {}
      }, 100);
    }
  }

  function renderComplete() {
    const sessions = (DB.getProgress().sessions || []).filter(s =>
      new Date(s.date).toDateString() === new Date().toDateString()
    );
    const avg = sessions.length
      ? (sessions.reduce((a, s) => a + s.grade, 0) / sessions.length).toFixed(1)
      : 0;

    document.getElementById('page-review').innerHTML = `
      <div class="text-center py-12">
        <div class="text-6xl mb-4">🏆</div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Session Complete!</h2>
        <p class="text-gray-500 mb-6">You practiced ${sessions.length} speaking task${sessions.length !== 1 ? 's' : ''} today.</p>
        <div class="inline-flex items-center gap-4 bg-white rounded-2xl shadow-sm border border-gray-100 px-8 py-4 mb-8">
          <div class="text-center">
            <div class="text-3xl font-bold text-indigo-600">${sessions.length}</div>
            <div class="text-xs text-gray-400">Tasks</div>
          </div>
          <div class="w-px h-10 bg-gray-200"></div>
          <div class="text-center">
            <div class="text-3xl font-bold text-purple-600">${avg}</div>
            <div class="text-xs text-gray-400">Avg Grade</div>
          </div>
          <div class="w-px h-10 bg-gray-200"></div>
          <div class="text-center">
            <div class="text-3xl font-bold text-green-600">${DB.getProgress().streakDays || 1}</div>
            <div class="text-xs text-gray-400">🔥 Streak</div>
          </div>
        </div>
        <div class="flex gap-3 justify-center">
          <button onclick="navigate('dashboard')" class="bg-indigo-600 text-white px-6 py-2 rounded-xl font-medium hover:bg-indigo-700">
            Dashboard
          </button>
          <button onclick="Review.render()" class="bg-white border border-gray-200 text-gray-700 px-6 py-2 rounded-xl font-medium hover:bg-gray-50">
            Practice More
          </button>
        </div>
      </div>`;
  }

  // ── Interactions ──────────────────────────────────────────

  function selectChoice(btn, correct) {
    if (answered) return;
    const btns = document.querySelectorAll('#level1-choices button');
    btns.forEach(b => b.disabled = true);

    if (correct) {
      btn.classList.add('border-green-400', 'bg-green-50', 'text-green-700');
      btn.innerHTML += ' ✓';
    } else {
      btn.classList.add('border-red-400', 'bg-red-50', 'text-red-700');
      btn.innerHTML += ' ✗';
      // Highlight correct
      btns.forEach(b => {
        if (b !== btn && b.textContent.includes('✗') === false) {
          // We can't easily re-check, so just show feedback
        }
      });
    }
    userResponse = btn.textContent.trim();
    answered = true;
  }

  function captureResponse(val) {
    userResponse = val;
  }

  function grade(g) {
    const concept = queue[currentIdx];
    if (!concept) return;

    // Update SM-2
    const existing = DB.getReviewByConceptId(concept.id) || SM2.createState();
    const updated  = SM2.update(existing, g);
    DB.saveReview({ ...updated, conceptId: concept.id });

    // Log session
    DB.logSession(concept.id, g, userResponse);

    // Show feedback
    const fb = FEEDBACK.renderBanner(g, concept.language);
    const fbArea = document.getElementById('feedback-area');
    if (fbArea) fbArea.innerHTML = fb;

    // Auto-advance after delay
    setTimeout(() => {
      currentIdx++;
      renderCurrent();
    }, 1800);
  }

  return { render, grade, selectChoice, captureResponse };
})();
