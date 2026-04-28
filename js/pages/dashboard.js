import { StorageService } from '../services/storage.js';
import { SpacedRepetitionService } from '../services/spaced-repetition.js';
import { FeedbackService } from '../services/feedback.js';

export class DashboardPage {
    constructor(params) {
        this.params = params;
    }

    async render() {
        const app = document.getElementById('app');
        
        const dueReviews = await SpacedRepetitionService.getDueReviews();
        const stats = await SpacedRepetitionService.getStatistics();
        const allProgress = await StorageService.getAll('progress');
        
        const totalReviews = allProgress.reduce((sum, p) => sum + p.totalReviews, 0);
        const averageGrade = totalReviews > 0 
            ? allProgress.reduce((sum, p) => sum + (p.averageGrade * p.totalReviews), 0) / totalReviews 
            : 0;
        
        const confidenceInfo = FeedbackService.getConfidenceLevel(averageGrade);
        const progressMessage = FeedbackService.getProgressMessage(totalReviews, averageGrade);
        const motivationalTip = FeedbackService.getMotivationalTip();

        const conceptsWithDetails = await Promise.all(
            dueReviews.map(async (progress) => {
                const concept = await StorageService.get('concepts', progress.conceptId);
                return { ...progress, concept };
            })
        );

        app.innerHTML = `
            <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
                <nav class="bg-white shadow-sm">
                    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div class="flex justify-between h-16 items-center">
                            <div class="flex items-center">
                                <h1 class="text-2xl font-bold text-indigo-600">🗣️ SpeakUp</h1>
                            </div>
                            <div class="flex space-x-4">
                                <a href="#/" class="text-indigo-600 font-medium">Dashboard</a>
                                <a href="#/editor" class="text-gray-600 hover:text-indigo-600">Editor</a>
                            </div>
                        </div>
                    </div>
                </nav>

                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div class="mb-8 fade-in">
                        <h2 class="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h2>
                        <p class="text-gray-600">${progressMessage}</p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div class="bg-white rounded-lg shadow-md p-6 fade-in">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm text-gray-600 mb-1">Due Today</p>
                                    <p class="text-3xl font-bold text-indigo-600">${stats.dueToday}</p>
                                </div>
                                <div class="bg-indigo-100 rounded-full p-3">
                                    <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-lg shadow-md p-6 fade-in" style="animation-delay: 0.1s">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm text-gray-600 mb-1">Total Practices</p>
                                    <p class="text-3xl font-bold text-green-600">${totalReviews}</p>
                                </div>
                                <div class="bg-green-100 rounded-full p-3">
                                    <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div class="bg-white rounded-lg shadow-md p-6 fade-in" style="animation-delay: 0.2s">
                            <div class="flex items-center justify-between">
                                <div>
                                    <p class="text-sm text-gray-600 mb-1">Confidence Level</p>
                                    <p class="text-2xl font-bold ${confidenceInfo.color}">${confidenceInfo.level}</p>
                                </div>
                                <div class="${confidenceInfo.bg} rounded-full p-3">
                                    <svg class="w-8 h-8 ${confidenceInfo.color}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-lg shadow-lg p-6 mb-8 text-white fade-in">
                        <div class="flex items-start">
                            <div class="bg-white bg-opacity-20 rounded-full p-3 mr-4">
                                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"></path>
                                </svg>
                            </div>
                            <div>
                                <h3 class="text-lg font-semibold mb-2">💡 Daily Tip</h3>
                                <p class="text-white text-opacity-90">${motivationalTip}</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-lg shadow-md p-6 fade-in">
                        <div class="flex justify-between items-center mb-6">
                            <h3 class="text-xl font-bold text-gray-900">Today's Speaking Tasks</h3>
                            ${dueReviews.length > 0 ? `
                                <button onclick="window.location.hash='/review'" class="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition">
                                    Start Practice
                                </button>
                            ` : ''}
                        </div>

                        ${dueReviews.length === 0 ? `
                            <div class="text-center py-12">
                                <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                </svg>
                                <h4 class="text-xl font-semibold text-gray-700 mb-2">All Caught Up!</h4>
                                <p class="text-gray-500 mb-4">No reviews due today. Great job staying on track!</p>
                                <a href="#/editor" class="text-indigo-600 hover:text-indigo-700 font-medium">Create new speaking activities →</a>
                            </div>
                        ` : `
                            <div class="space-y-4">
                                ${conceptsWithDetails.map((item, index) => `
                                    <div class="border border-gray-200 rounded-lg p-4 hover:border-indigo-300 hover:shadow-md transition cursor-pointer" 
                                         onclick="window.location.hash='/practice?id=${item.conceptId}'"
                                         style="animation: fadeIn 0.3s ease-in ${index * 0.05}s both">
                                        <div class="flex justify-between items-start">
                                            <div class="flex-1">
                                                <h4 class="font-semibold text-gray-900 mb-1">${item.concept.title}</h4>
                                                <div class="flex flex-wrap gap-2 mb-2">
                                                    ${item.concept.tags.map(tag => `
                                                        <span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">${tag}</span>
                                                    `).join('')}
                                                </div>
                                                <div class="flex items-center text-sm text-gray-500">
                                                    <span class="mr-4">Level ${item.concept.level}</span>
                                                    <span class="mr-4">Reviews: ${item.totalReviews}</span>
                                                    ${item.averageGrade > 0 ? `<span>Avg: ${item.averageGrade.toFixed(1)}/5</span>` : ''}
                                                </div>
                                            </div>
                                            <div class="ml-4">
                                                <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                                                    Practice Now
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;
    }

    destroy() {}
}
