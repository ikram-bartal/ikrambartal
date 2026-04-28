import { StorageService } from './storage.js';

export class SpacedRepetitionService {
    static async updateProgress(conceptId, grade) {
        const progress = await StorageService.get('progress', conceptId);
        
        if (!progress) {
            throw new Error('Progress not found for concept');
        }

        const { easinessFactor, interval, repetition } = this.calculateSM2(
            grade,
            progress.easinessFactor,
            progress.interval,
            progress.repetition
        );

        const today = new Date();
        const nextReviewDate = new Date(today);
        nextReviewDate.setDate(today.getDate() + interval);

        const totalReviews = progress.totalReviews + 1;
        const averageGrade = ((progress.averageGrade * progress.totalReviews) + grade) / totalReviews;

        await StorageService.put('progress', {
            conceptId,
            easinessFactor,
            interval,
            repetition,
            nextReview: nextReviewDate.toISOString().split('T')[0],
            lastReviewed: today.toISOString().split('T')[0],
            totalReviews,
            averageGrade
        });

        await StorageService.add('reviews', {
            conceptId,
            grade,
            reviewDate: today.toISOString(),
            easinessFactor,
            interval,
            nextReview: nextReviewDate.toISOString().split('T')[0]
        });

        return { easinessFactor, interval, repetition, nextReview: nextReviewDate };
    }

    static calculateSM2(grade, ef, interval, repetition) {
        let newEF = ef + (0.1 - (5 - grade) * (0.08 + (5 - grade) * 0.02));
        
        if (newEF < 1.3) {
            newEF = 1.3;
        }

        let newRepetition = repetition;
        let newInterval = interval;

        if (grade < 3) {
            newRepetition = 0;
            newInterval = 1;
        } else {
            newRepetition = repetition + 1;
            
            if (newRepetition === 1) {
                newInterval = 1;
            } else if (newRepetition === 2) {
                newInterval = 6;
            } else {
                newInterval = Math.round(interval * newEF);
            }
        }

        return {
            easinessFactor: newEF,
            interval: newInterval,
            repetition: newRepetition
        };
    }

    static async getDueReviews() {
        const today = new Date().toISOString().split('T')[0];
        const allProgress = await StorageService.getAll('progress');
        
        return allProgress.filter(p => p.nextReview <= today);
    }

    static async getUpcomingReviews(days = 7) {
        const today = new Date();
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + days);
        
        const todayStr = today.toISOString().split('T')[0];
        const futureStr = futureDate.toISOString().split('T')[0];
        
        const allProgress = await StorageService.getAll('progress');
        
        return allProgress.filter(p => p.nextReview > todayStr && p.nextReview <= futureStr);
    }

    static async getStatistics() {
        const allProgress = await StorageService.getAll('progress');
        const dueReviews = await this.getDueReviews();
        
        const totalConcepts = allProgress.length;
        const reviewedConcepts = allProgress.filter(p => p.totalReviews > 0).length;
        const averageConfidence = allProgress.reduce((sum, p) => sum + p.averageGrade, 0) / totalConcepts || 0;
        
        return {
            totalConcepts,
            reviewedConcepts,
            dueToday: dueReviews.length,
            averageConfidence: averageConfidence.toFixed(2),
            totalReviews: allProgress.reduce((sum, p) => sum + p.totalReviews, 0)
        };
    }
}
