/**
 * dashboard.js – Dashboard page rendering
 */

const Dashboard = (() => {

  function getDueToday() {
    const concepts = DB.getConcepts();
    const reviews  = DB.getReviews();
    return concepts.filter(c => {
      const r = reviews.find(r => r.conceptId === c.id);
      return SM2.isDue(r);
    });
  }

  function getStats() {
    const progress  = DB.getProgress();
    const concepts  = DB.getConcepts();
    const reviews   = DB.getReviews();
    const settings  = DB.getSettings();
    const dueToday  = getDueToday();
    const mastered  = reviews.filter(r => r.repetitions >= 3 && r.ef >= 2.0).length;
    const sessions  = (progress.sessions || []);
    const todaySessions = sessions.filter(s =>
      new Date(s.date).toDateString() === new Date().toDateString()
    ).length;
    const avgGrade = sessions.length
      ? (sessions.reduce((a, s) => a + s.grade, 0) / sessions.length).toFixed(1)
      : 0;
    return {
      total:        concepts.length,
      dueCount:     dueToday.length,
      mastered,
      streak:       progress.streakDays || 0,
      totalSessions: progress.totalSessions || 0,
      todaySessions,
      dailyGoal:    settings.dailyGoal,
      avgGrade,
    };
  }

  function getLevelLabel(level) {
    const labels = { 1: 'Recognition', 2: 'Completion', 3: 'Guided Dialogue', 4: 'Free Speaking' };
    return labels[level] || 'Practice';
  }

  function getLevelClass(level) {
    return `level-${level}`;
  }

  function render() {
    const stats   = getStats();
    const due     = getDueToday();
    const progress = DB.getProgress();
    const goalPct  = Math.min(100, Math.round((stats.todaySessions / stats.dailyGoal) * 100));
    const confPct  = stats.avgGrade > 0 ? Math.round((stats.avgGrade / 5) * 100) : 0;

    // Group due by module
    const byModule = {};
    due.forEach(c => {
      if (!byModule[c.module]) byModule[c.module] = [];
      byModule[c.module].push(c);
    });

    const moduleCards = Object.entries(byModule).map(([mod, concepts]) => `
      <div class="mb-4">
        <h3 class="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">${mod}</h3>
        <div class="grid gap-3 sm:grid-cols-2">
          ${concepts.map(c => {
            const r = DB.getReviewByConceptId(c.id);
            const days = SM2.daysUntil(r);
            const overdue = days < 0;
            return `
              <div class="card-hover bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer"
                   onclick="navigate('review', '${c.id}')">
                <div class="flex items-start justify-between mb-2">
                  <span class="badge ${getLevelClass(c.level)}">${getLevelLabel(c.level)}</span>
                  <span class="text-xs ${overdue ? 'text-red-500 font-semibold' : 'text-gray-400'}">
                    ${overdue ? `${Math.abs(days)}d overdue` : 'Due today'}
                  </span>
                </div>
                <div class="font-semibold text-gray-800 mb-1">${c.title}</div>
                <div class="text-xs text-gray-500 mb-2">${c.chapter}</div>
                <div class="flex flex-wrap gap-1">
                  ${(c.tags || []).map(t => `<span class="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full">${t}</span>`).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>
      </div>`).join('');

    // Recent sessions
    const sessions = (progress.sessions || []).slice(-5).reverse();
    const recentHtml = sessions.length ? sessions.map(s => {
      const c = DB.getConceptById(s.conceptId);
      const f = FEEDBACK.gradeLabels[s.grade];
      return `
        <div class="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
          <span class="w-2 h-2 rounded-full ${f.color} flex-shrink-0"></span>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium text-gray-700 truncate">${c ? c.title : 'Unknown'}</div>
            <div class="text-xs text-gray-400">${new Date(s.date).toLocaleString()}</div>
          </div>
          <span class="badge ${f.bg} ${f.textColor}">${f.label}</span>
        </div>`;
    }).join('') : '<p class="text-sm text-gray-400 text-center py-4">No sessions yet. Start practicing!</p>';

    const html = `
      <div>
        <!-- Header -->
        <div class="mb-6">
          <h1 class="text-2xl font-bold text-gray-900">Good ${getGreeting()}! 👋</h1>
          <p class="text-gray-500 mt-1">Ready to practice your speaking skills today?</p>
        </div>

        <!-- Stats row -->
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div class="bg-indigo-600 text-white rounded-xl p-4 shadow-sm">
            <div class="text-3xl font-bold">${stats.dueCount}</div>
            <div class="text-indigo-200 text-sm mt-1">Due Today</div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="text-3xl font-bold text-gray-800">${stats.streak}</div>
            <div class="text-gray-400 text-sm mt-1">🔥 Day Streak</div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="text-3xl font-bold text-gray-800">${stats.mastered}</div>
            <div class="text-gray-400 text-sm mt-1">✅ Mastered</div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="text-3xl font-bold text-gray-800">${stats.totalSessions}</div>
            <div class="text-gray-400 text-sm mt-1">📚 Sessions</div>
          </div>
        </div>

        <!-- Daily goal + confidence -->
        <div class="grid sm:grid-cols-2 gap-4 mb-6">
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="flex justify-between items-center mb-2">
              <span class="font-semibold text-gray-700">Daily Goal</span>
              <span class="text-sm text-indigo-600 font-medium">${stats.todaySessions} / ${stats.dailyGoal}</span>
            </div>
            <div class="bg-gray-100 rounded-full h-2">
              <div class="conf-bar" style="width:${goalPct}%"></div>
            </div>
            <div class="text-xs text-gray-400 mt-1">${goalPct}% complete</div>
          </div>
          <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div class="flex justify-between items-center mb-2">
              <span class="font-semibold text-gray-700">Confidence Score</span>
              <span class="text-sm text-purple-600 font-medium">${confPct}%</span>
            </div>
            <div class="bg-gray-100 rounded-full h-2">
              <div class="conf-bar" style="width:${confPct}%; background: linear-gradient(90deg,#8b5cf6,#ec4899)"></div>
            </div>
            <div class="text-xs text-gray-400 mt-1">Avg grade: ${stats.avgGrade}/5</div>
          </div>
        </div>

        <!-- Due today -->
        <div class="mb-6">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-lg font-bold text-gray-800">Today's Speaking Tasks</h2>
            ${due.length > 0 ? `<button onclick="navigate('review')" class="text-sm text-indigo-600 font-medium hover:underline">Start All →</button>` : ''}
          </div>
          ${due.length > 0 ? moduleCards : `
            <div class="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
              <div class="text-4xl mb-2">🎉</div>
              <div class="font-semibold text-green-700">All caught up!</div>
              <div class="text-sm text-green-600 mt-1">No tasks due today. Check back tomorrow!</div>
            </div>`}
        </div>

        <!-- Recent activity -->
        <div class="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <h2 class="text-lg font-bold text-gray-800 mb-3">Recent Activity</h2>
          ${recentHtml}
        </div>
      </div>`;

    document.getElementById('page-dashboard').innerHTML = html;
  }

  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 18) return 'afternoon';
    return 'evening';
  }

  return { render, getDueToday };
})();
