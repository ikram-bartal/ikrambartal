const SpacedRepetition = {
    calculateNextReview(quality, reviewData = null) {
        const data = reviewData || {
            easinessFactor: 2.5,
            interval: 0,
            repetition: 0
        };

        let { easinessFactor, interval, repetition } = data;

        if (quality >= 3) {
            if (repetition === 0) {
                interval = 1;
            } else if (repetition === 1) {
                interval = 6;
            } else {
                interval = Math.round(interval * easinessFactor);
            }
            repetition++;
        } else {
            repetition = 0;
            interval = 1;
        }

        easinessFactor = easinessFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
        
        if (easinessFactor < 1.3) {
            easinessFactor = 1.3;
        }

        const nextReviewDate = new Date();
        nextReviewDate.setDate(nextReviewDate.getDate() + interval);

        return {
            easinessFactor,
            interval,
            repetition,
            nextReviewDate: nextReviewDate.toISOString(),
            lastReviewDate: new Date().toISOString(),
            lastQuality: quality
        };
    },

    getDueReviews() {
        const concepts = Storage.getConcepts();
        const reviews = Storage.getReviews();
        const now = new Date();
        
        const dueItems = concepts.filter(concept => {
            const review = reviews[concept.id];
            
            if (!review) {
                return true;
            }
            
            const nextReview = new Date(review.nextReviewDate);
            return nextReview <= now;
        });

        return dueItems;
    },

    getTodayReviews() {
        return this.getDueReviews();
    },

    recordReview(conceptId, quality) {
        const currentReview = Storage.getReview(conceptId);
        const newReview = this.calculateNextReview(quality, currentReview);
        Storage.saveReview(conceptId, newReview);

        const progress = Storage.getProgress();
        const today = new Date().toDateString();
        const lastReview = progress.lastReviewDate ? new Date(progress.lastReviewDate).toDateString() : null;
        
        let streak = progress.streak || 0;
        if (lastReview !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            if (lastReview === yesterday.toDateString()) {
                streak++;
            } else if (lastReview !== today) {
                streak = 1;
            }
        }

        const totalReviews = (progress.totalReviews || 0) + 1;
        const avgQuality = progress.avgQuality || 0;
        const newAvgQuality = (avgQuality * (totalReviews - 1) + quality) / totalReviews;

        Storage.updateProgress({
            totalReviews,
            streak,
            lastReviewDate: new Date().toISOString(),
            confidenceScore: Math.round(newAvgQuality * 20),
            avgQuality: newAvgQuality
        });

        return newReview;
    },

    getStatistics() {
        const concepts = Storage.getConcepts();
        const reviews = Storage.getReviews();
        const progress = Storage.getProgress();
        
        const dueToday = this.getDueReviews().length;
        const totalConcepts = concepts.length;
        const reviewedConcepts = Object.keys(reviews).length;
        const masteredConcepts = Object.values(reviews).filter(r => r.repetition >= 3 && r.lastQuality >= 4).length;

        return {
            dueToday,
            totalConcepts,
            reviewedConcepts,
            masteredConcepts,
            streak: progress.streak || 0,
            confidenceScore: progress.confidenceScore || 0,
            totalReviews: progress.totalReviews || 0
        };
    }
};
