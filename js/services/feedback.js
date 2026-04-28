export class FeedbackService {
    static messages = {
        5: [
            "Outstanding! You're a natural communicator!",
            "Perfect! Your confidence is shining through!",
            "Excellent work! You've mastered this!",
            "Brilliant! Keep up this amazing progress!",
            "Superb! You're speaking like a pro!"
        ],
        4: [
            "Great job! You're doing really well!",
            "Very good! Your skills are improving!",
            "Well done! You're making excellent progress!",
            "Impressive! Keep going, you're almost there!",
            "Fantastic effort! You're getting better every time!"
        ],
        3: [
            "Good work! You're on the right track!",
            "Nice try! You're improving steadily!",
            "Keep it up! Practice makes perfect!",
            "You're doing fine! Keep practicing!",
            "Solid effort! You're making progress!"
        ],
        2: [
            "Don't worry! You're learning and that's what matters!",
            "Keep trying! Every attempt makes you better!",
            "You're improving! Practice a bit more!",
            "Good effort! Let's review and try again!",
            "You're on your way! Keep practicing!"
        ],
        1: [
            "That's okay! Learning takes time!",
            "Don't give up! You can do this!",
            "Every expert was once a beginner!",
            "Keep going! You're braver than you think!",
            "Try again! You're building confidence with each attempt!"
        ],
        0: [
            "It's alright! Let's review the material together!",
            "No worries! Everyone starts somewhere!",
            "Take your time! You'll get there!",
            "Let's practice more! You've got this!",
            "Stay positive! Progress takes patience!"
        ]
    };

    static getEncouragingMessage(grade) {
        const gradeMessages = this.messages[grade] || this.messages[3];
        return gradeMessages[Math.floor(Math.random() * gradeMessages.length)];
    }

    static getMotivationalTip() {
        const tips = [
            "Speak out loud, even when alone. It builds muscle memory!",
            "Record yourself speaking. You'll be surprised at your progress!",
            "Don't fear mistakes. They're stepping stones to fluency!",
            "Practice daily, even for just 5 minutes. Consistency is key!",
            "Celebrate small wins. Every sentence spoken is progress!",
            "Think in the language you're learning. It speeds up fluency!",
            "Watch movies or videos in your target language!",
            "Find a language partner or join a speaking group!",
            "Read aloud to improve pronunciation and confidence!",
            "Set small, achievable goals. Success builds confidence!"
        ];
        return tips[Math.floor(Math.random() * tips.length)];
    }

    static getProgressMessage(totalReviews, averageGrade) {
        if (totalReviews === 0) {
            return "Start your journey! Every great speaker began with a single word.";
        }
        
        if (totalReviews < 5) {
            return `You've completed ${totalReviews} practice${totalReviews > 1 ? 's' : ''}! You're building momentum!`;
        }
        
        if (averageGrade >= 4) {
            return `Amazing! ${totalReviews} practices with an average of ${averageGrade.toFixed(1)}/5. You're excelling!`;
        }
        
        if (averageGrade >= 3) {
            return `Great progress! ${totalReviews} practices completed. Keep up the good work!`;
        }
        
        return `You've practiced ${totalReviews} times. Every practice makes you stronger!`;
    }

    static getConfidenceLevel(averageGrade) {
        if (averageGrade >= 4.5) return { level: 'Expert', color: 'text-purple-600', bg: 'bg-purple-100' };
        if (averageGrade >= 4) return { level: 'Advanced', color: 'text-blue-600', bg: 'bg-blue-100' };
        if (averageGrade >= 3) return { level: 'Intermediate', color: 'text-green-600', bg: 'bg-green-100' };
        if (averageGrade >= 2) return { level: 'Developing', color: 'text-yellow-600', bg: 'bg-yellow-100' };
        return { level: 'Beginner', color: 'text-orange-600', bg: 'bg-orange-100' };
    }
}
