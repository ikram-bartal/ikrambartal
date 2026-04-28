/**
 * feedback.js – Encouraging feedback messages based on grade
 */

const FEEDBACK = (() => {

  const messages = {
    5: [
      { emoji: '🌟', text: 'Outstanding! You nailed it!', fr: 'Excellent ! Vous avez réussi !' },
      { emoji: '🏆', text: 'Perfect response! Keep it up!', fr: 'Réponse parfaite ! Continuez !' },
      { emoji: '🎉', text: 'Brilliant! You\'re on fire!', fr: 'Brillant ! Vous êtes en feu !' },
      { emoji: '💫', text: 'Flawless! You\'re a natural speaker!', fr: 'Impeccable ! Vous êtes un orateur naturel !' },
    ],
    4: [
      { emoji: '👏', text: 'Great job! You\'re improving fast!', fr: 'Bravo ! Vous progressez rapidement !' },
      { emoji: '✨', text: 'Well done! Almost perfect!', fr: 'Bien joué ! Presque parfait !' },
      { emoji: '🚀', text: 'Excellent effort! You\'re getting there!', fr: 'Excellent effort ! Vous y arrivez !' },
      { emoji: '💪', text: 'Strong performance! Keep going!', fr: 'Belle performance ! Continuez !' },
    ],
    3: [
      { emoji: '👍', text: 'Good work! You\'re making progress!', fr: 'Bon travail ! Vous progressez !' },
      { emoji: '😊', text: 'Nice effort! Every practice counts!', fr: 'Bel effort ! Chaque pratique compte !' },
      { emoji: '📈', text: 'You\'re improving! Keep practicing!', fr: 'Vous vous améliorez ! Continuez à pratiquer !' },
      { emoji: '🌱', text: 'Growing stronger every day!', fr: 'Vous grandissez chaque jour !' },
    ],
    2: [
      { emoji: '💡', text: 'You\'re close! Try again soon!', fr: 'Vous y êtes presque ! Réessayez bientôt !' },
      { emoji: '🔄', text: 'Good try! Review and come back!', fr: 'Bon essai ! Révisez et revenez !' },
      { emoji: '🌟', text: 'Don\'t give up – you\'re learning!', fr: 'N\'abandonnez pas – vous apprenez !' },
      { emoji: '🎯', text: 'Almost there! A bit more practice!', fr: 'Presque ! Un peu plus de pratique !' },
    ],
    1: [
      { emoji: '💪', text: 'Keep going! Every attempt matters!', fr: 'Continuez ! Chaque tentative compte !' },
      { emoji: '🌱', text: 'It\'s okay to struggle – that\'s how we grow!', fr: 'C\'est normal de lutter – c\'est comme ça qu\'on grandit !' },
      { emoji: '🔥', text: 'Don\'t stop! You\'ll get it next time!', fr: 'N\'arrêtez pas ! Vous y arriverez la prochaine fois !' },
    ],
    0: [
      { emoji: '🤗', text: 'That\'s okay! Review and try again!', fr: 'C\'est normal ! Révisez et réessayez !' },
      { emoji: '💙', text: 'Everyone struggles sometimes. You\'ve got this!', fr: 'Tout le monde a du mal parfois. Vous pouvez le faire !' },
      { emoji: '🌈', text: 'A fresh start is always possible!', fr: 'Un nouveau départ est toujours possible !' },
    ],
  };

  const gradeLabels = {
    5: { label: 'Perfect',    color: 'bg-green-500',  textColor: 'text-green-700',  bg: 'bg-green-50' },
    4: { label: 'Good',       color: 'bg-blue-500',   textColor: 'text-blue-700',   bg: 'bg-blue-50' },
    3: { label: 'Okay',       color: 'bg-yellow-500', textColor: 'text-yellow-700', bg: 'bg-yellow-50' },
    2: { label: 'Hard',       color: 'bg-orange-500', textColor: 'text-orange-700', bg: 'bg-orange-50' },
    1: { label: 'Very Hard',  color: 'bg-red-400',    textColor: 'text-red-700',    bg: 'bg-red-50' },
    0: { label: 'Blackout',   color: 'bg-gray-400',   textColor: 'text-gray-700',   bg: 'bg-gray-50' },
  };

  function get(grade, lang = 'en') {
    const pool = messages[grade] || messages[0];
    const msg  = pool[Math.floor(Math.random() * pool.length)];
    return {
      emoji: msg.emoji,
      text:  lang === 'fr' ? msg.fr : msg.text,
      ...gradeLabels[grade],
    };
  }

  function renderBanner(grade, lang = 'en') {
    const f = get(grade, lang);
    return `
      <div class="pop-in flex items-center gap-3 p-4 rounded-xl ${f.bg} border border-opacity-30 mt-4">
        <span class="text-3xl">${f.emoji}</span>
        <div>
          <div class="font-bold ${f.textColor}">${f.label}</div>
          <div class="text-sm text-gray-600">${f.text}</div>
        </div>
      </div>`;
  }

  return { get, renderBanner, gradeLabels };
})();
