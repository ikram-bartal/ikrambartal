/**
 * db.js – LocalStorage-backed database layer
 * Models: concepts, reviews, progress, tags
 */

const DB = (() => {
  const KEYS = {
    concepts: 'speakup_concepts',
    reviews:  'speakup_reviews',
    progress: 'speakup_progress',
    tags:     'speakup_tags',
    settings: 'speakup_settings',
  };

  function _get(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch { return []; }
  }
  function _getObj(key) {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  function _set(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  // ── Concepts ──────────────────────────────────────────────
  function getConcepts() { return _get(KEYS.concepts); }

  function saveConcept(concept) {
    const list = getConcepts();
    const idx  = list.findIndex(c => c.id === concept.id);
    if (idx >= 0) list[idx] = concept;
    else list.push(concept);
    _set(KEYS.concepts, list);
    return concept;
  }

  function deleteConcept(id) {
    _set(KEYS.concepts, getConcepts().filter(c => c.id !== id));
    _set(KEYS.reviews,  getReviews().filter(r => r.conceptId !== id));
  }

  function getConceptById(id) {
    return getConcepts().find(c => c.id === id) || null;
  }

  // ── Reviews (SM-2 state per concept) ─────────────────────
  function getReviews() { return _get(KEYS.reviews); }

  function getReviewByConceptId(conceptId) {
    return getReviews().find(r => r.conceptId === conceptId) || null;
  }

  function saveReview(review) {
    const list = getReviews();
    const idx  = list.findIndex(r => r.conceptId === review.conceptId);
    if (idx >= 0) list[idx] = review;
    else list.push(review);
    _set(KEYS.reviews, list);
    return review;
  }

  // ── Progress ──────────────────────────────────────────────
  function getProgress() { return _getObj(KEYS.progress); }

  function saveProgress(data) {
    const p = { ...getProgress(), ...data };
    _set(KEYS.progress, p);
    return p;
  }

  function logSession(conceptId, grade, response) {
    const p = getProgress();
    if (!p.sessions) p.sessions = [];
    p.sessions.push({
      conceptId,
      grade,
      response,
      date: new Date().toISOString(),
    });
    if (!p.totalSessions) p.totalSessions = 0;
    p.totalSessions++;
    if (!p.streakDays) p.streakDays = 0;
    const today = new Date().toDateString();
    if (p.lastSessionDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      p.streakDays = p.lastSessionDate === yesterday ? p.streakDays + 1 : 1;
      p.lastSessionDate = today;
    }
    _set(KEYS.progress, p);
    return p;
  }

  // ── Tags ──────────────────────────────────────────────────
  function getTags() { return _get(KEYS.tags); }

  function saveTag(tag) {
    const list = getTags();
    if (!list.includes(tag)) { list.push(tag); _set(KEYS.tags, list); }
  }

  function rebuildTags() {
    const tags = new Set();
    getConcepts().forEach(c => (c.tags || []).forEach(t => tags.add(t)));
    _set(KEYS.tags, [...tags]);
  }

  // ── Settings ──────────────────────────────────────────────
  function getSettings() {
    return { dailyGoal: 5, language: 'en', ...(_getObj(KEYS.settings)) };
  }
  function saveSettings(s) { _set(KEYS.settings, { ...getSettings(), ...s }); }

  return {
    getConcepts, saveConcept, deleteConcept, getConceptById,
    getReviews, getReviewByConceptId, saveReview,
    getProgress, saveProgress, logSession,
    getTags, saveTag, rebuildTags,
    getSettings, saveSettings,
  };
})();
