/**
 * sm2.js – SuperMemo SM-2 spaced repetition algorithm
 *
 * State per concept:
 *   ef          – easiness factor (default 2.5, min 1.3)
 *   interval    – days until next review
 *   repetitions – successful review count
 *   nextReview  – ISO date string
 */

const SM2 = (() => {

  function createState() {
    return {
      ef:          2.5,
      interval:    0,
      repetitions: 0,
      nextReview:  new Date().toISOString(),
    };
  }

  /**
   * Update SM-2 state based on grade (0–5).
   * Grade meaning:
   *   0 – complete blackout
   *   1 – incorrect, but remembered on seeing answer
   *   2 – incorrect, but easy to recall
   *   3 – correct with serious difficulty
   *   4 – correct after hesitation
   *   5 – perfect response
   */
  function update(state, grade) {
    const s = { ...state };

    if (grade < 3) {
      // Failed – reset repetitions, short interval
      s.repetitions = 0;
      s.interval    = 1;
    } else {
      if (s.repetitions === 0)      s.interval = 1;
      else if (s.repetitions === 1) s.interval = 6;
      else                          s.interval = Math.round(s.interval * s.ef);

      s.repetitions++;
    }

    // Update EF
    s.ef = s.ef + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
    if (s.ef < 1.3) s.ef = 1.3;

    // Set next review date
    const next = new Date();
    next.setDate(next.getDate() + s.interval);
    s.nextReview = next.toISOString();

    return s;
  }

  /** Returns true if the concept is due today or overdue */
  function isDue(state) {
    if (!state || !state.nextReview) return true;
    return new Date(state.nextReview) <= new Date();
  }

  /** Days until next review (negative = overdue) */
  function daysUntil(state) {
    if (!state || !state.nextReview) return 0;
    const diff = new Date(state.nextReview) - new Date();
    return Math.ceil(diff / 86400000);
  }

  return { createState, update, isDue, daysUntil };
})();
