const app = {
    currentPage: 'dashboard',
    currentConcept: null,
    currentReviewIndex: 0,
    reviewQueue: [],

    init() {
        Storage.initializeDefaultData();
        this.navigate('dashboard');
    },

    navigate(page) {
        this.currentPage = page;
        const content = document.getElementById('app-content');
        const bottomBar = document.getElementById('bottom-bar');

        bottomBar.classList.add('hidden');

        switch(page) {
            case 'dashboard':
                this.renderDashboard(content);
                break;
            case 'editor':
                this.renderEditor(content);
                break;
            case 'review':
                this.startReview(content);
                break;
            case 'library':
                this.renderLibrary(content);
                break;
        }
    },

    renderDashboard(container) {
        const stats = SpacedRepetition.getStatistics();
        const progress = Storage.getProgress();

        container.innerHTML = `
            <div class="max-w-6xl mx-auto">
                <h2 class="text-3xl font-bold text-gray-800 mb-8">Welcome to SpeakUp!</h2>
                
                <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div class="card stat-card bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                        <div class="stat-number text-white">${stats.dueToday}</div>
                        <div class="stat-label text-indigo-100">Due Today</div>
                    </div>
                    <div class="card stat-card bg-gradient-to-br from-green-500 to-teal-600 text-white">
                        <div class="stat-number text-white">${stats.streak}</div>
                        <div class="stat-label text-green-100">Day Streak</div>
                    </div>
                    <div class="card stat-card bg-gradient-to-br from-orange-500 to-red-600 text-white">
                        <div class="stat-number text-white">${stats.confidenceScore}%</div>
                        <div class="stat-label text-orange-100">Confidence</div>
                    </div>
                    <div class="card stat-card bg-gradient-to-br from-pink-500 to-rose-600 text-white">
                        <div class="stat-number text-white">${stats.masteredConcepts}</div>
                        <div class="stat-label text-pink-100">Mastered</div>
                    </div>
                </div>

                <div class="card mb-8">
                    <h3 class="text-2xl font-bold text-gray-800 mb-4">Your Progress</h3>
                    <div class="mb-2 flex justify-between text-sm text-gray-600">
                        <span>Reviewed: ${stats.reviewedConcepts} / ${stats.totalConcepts}</span>
                        <span>${Math.round((stats.reviewedConcepts / stats.totalConcepts) * 100)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(stats.reviewedConcepts / stats.totalConcepts) * 100}%"></div>
                    </div>
                </div>

                <div class="card">
                    <h3 class="text-2xl font-bold text-gray-800 mb-4">Today's Practice</h3>
                    ${stats.dueToday > 0 ? `
                        <p class="text-gray-600 mb-4">You have ${stats.dueToday} speaking activities ready for practice!</p>
                        <button onclick="app.navigate('review')" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                            Start Practice Session
                        </button>
                    ` : `
                        <p class="text-gray-600 mb-4">Great job! You've completed all your reviews for today! 🎉</p>
                        <button onclick="app.navigate('library')" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                            Browse Library
                        </button>
                    `}
                </div>

                <div class="mt-8 card bg-gradient-to-r from-purple-100 to-pink-100">
                    <h3 class="text-xl font-bold text-gray-800 mb-3">💡 Confidence Tip</h3>
                    <p class="text-gray-700">
                        Remember: Every time you practice speaking, you're building confidence! 
                        Don't worry about perfection—focus on expressing yourself clearly.
                    </p>
                </div>
            </div>
        `;
    },

    renderEditor(container) {
        const concepts = Storage.getConcepts();
        const modules = [...new Set(concepts.map(c => c.module))];

        container.innerHTML = `
            <div class="max-w-7xl mx-auto">
                <h2 class="text-3xl font-bold text-gray-800 mb-6">Content Editor</h2>
                
                <div class="card mb-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-4">Create New Speaking Activity</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <input type="text" id="concept-title" placeholder="Activity Title" 
                            class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <input type="text" id="concept-module" placeholder="Module" list="modules-list"
                            class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <datalist id="modules-list">
                            ${modules.map(m => `<option value="${m}">`).join('')}
                        </datalist>
                        <input type="text" id="concept-chapter" placeholder="Chapter"
                            class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                        <select id="concept-level" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option value="1">Level 1 - Recognition</option>
                            <option value="2">Level 2 - Completion</option>
                            <option value="3">Level 3 - Guided</option>
                            <option value="4">Level 4 - Free Speaking</option>
                        </select>
                        <select id="concept-language" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            <option value="English">English</option>
                            <option value="French">French</option>
                        </select>
                        <input type="text" id="concept-tags" placeholder="Tags (comma-separated)"
                            class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 md:col-span-2">
                    </div>
                    <button onclick="app.saveNewConcept()" class="bg-indigo-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-indigo-700 transition">
                        Save Activity
                    </button>
                </div>

                <div class="editor-container">
                    <div class="editor-pane">
                        <h3 class="text-lg font-bold text-gray-800 mb-2">Markdown Editor</h3>
                        <textarea id="markdown-editor" class="editor-textarea" placeholder="Write your content in Markdown...

# Activity Title

## Situation
Describe the speaking situation...

## Prompt
The speaking prompt...

## Suggested Answers
- Answer 1
- Answer 2

## Your Turn
Instructions for free practice...

\`\`\`mermaid
graph LR
    A[Start] --> B[Speak]
\`\`\`
"></textarea>
                    </div>
                    <div class="editor-pane">
                        <h3 class="text-lg font-bold text-gray-800 mb-2">Live Preview</h3>
                        <div id="markdown-preview" class="preview-pane"></div>
                    </div>
                </div>
            </div>
        `;

        const editor = document.getElementById('markdown-editor');
        editor.addEventListener('input', () => {
            this.updatePreview();
        });
    },

    async updatePreview() {
        const editor = document.getElementById('markdown-editor');
        const preview = document.getElementById('markdown-preview');
        if (editor && preview) {
            await Renderer.renderWithMermaid(editor.value, 'markdown-preview');
        }
    },

    saveNewConcept() {
        const title = document.getElementById('concept-title').value;
        const module = document.getElementById('concept-module').value;
        const chapter = document.getElementById('concept-chapter').value;
        const level = parseInt(document.getElementById('concept-level').value);
        const language = document.getElementById('concept-language').value;
        const tags = document.getElementById('concept-tags').value.split(',').map(t => t.trim()).filter(t => t);
        const content = document.getElementById('markdown-editor').value;

        if (!title || !module || !chapter || !content) {
            alert('Please fill in all required fields');
            return;
        }

        const concept = {
            title,
            module,
            chapter,
            level,
            language,
            tags,
            content
        };

        Storage.addConcept(concept);
        alert('Activity saved successfully!');
        
        document.getElementById('concept-title').value = '';
        document.getElementById('concept-module').value = '';
        document.getElementById('concept-chapter').value = '';
        document.getElementById('concept-tags').value = '';
        document.getElementById('markdown-editor').value = '';
        document.getElementById('markdown-preview').innerHTML = '';
    },

    startReview(container) {
        this.reviewQueue = SpacedRepetition.getDueReviews();
        this.currentReviewIndex = 0;

        if (this.reviewQueue.length === 0) {
            container.innerHTML = `
                <div class="max-w-4xl mx-auto text-center">
                    <div class="card">
                        <h2 class="text-3xl font-bold text-gray-800 mb-4">All Done! 🎉</h2>
                        <p class="text-gray-600 mb-6">You've completed all your reviews for today!</p>
                        <button onclick="app.navigate('dashboard')" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                            Back to Dashboard
                        </button>
                    </div>
                </div>
            `;
            return;
        }

        this.showCurrentReview(container);
    },

    async showCurrentReview(container) {
        if (this.currentReviewIndex >= this.reviewQueue.length) {
            this.navigate('dashboard');
            return;
        }

        const concept = this.reviewQueue[this.currentReviewIndex];
        this.currentConcept = concept;

        const progress = `${this.currentReviewIndex + 1} / ${this.reviewQueue.length}`;

        container.innerHTML = `
            <div class="max-w-4xl mx-auto">
                <div class="mb-4 flex justify-between items-center">
                    <span class="text-gray-600 font-semibold">Progress: ${progress}</span>
                    <span class="text-gray-600">${concept.language}</span>
                </div>
                
                <div class="speaking-prompt">
                    <h2 class="text-3xl font-bold mb-2">${concept.title}</h2>
                    <p class="text-indigo-100">${concept.module} → ${concept.chapter}</p>
                </div>

                <div class="card">
                    <div id="concept-content"></div>
                </div>

                <div id="feedback-area"></div>

                <div class="card bg-blue-50 mt-6">
                    <h3 class="text-lg font-bold text-gray-800 mb-3">📝 Practice Instructions</h3>
                    <p class="text-gray-700 mb-3">
                        1. Read the situation and prompt carefully<br>
                        2. Look at the suggested answers for guidance<br>
                        3. Practice speaking out loud (yes, really speak!)<br>
                        4. Rate your confidence using the buttons below
                    </p>
                    <p class="text-sm text-gray-600 italic">
                        Remember: The goal is to build confidence, not perfection!
                    </p>
                </div>
            </div>
        `;

        await Renderer.renderWithMermaid(concept.content, 'concept-content');

        const bottomBar = document.getElementById('bottom-bar');
        bottomBar.classList.remove('hidden');
    },

    gradeAnswer(quality) {
        if (!this.currentConcept) return;

        SpacedRepetition.recordReview(this.currentConcept.id, quality);

        const feedbackArea = document.getElementById('feedback-area');
        const feedback = Renderer.getFeedbackMessage(quality);
        
        feedbackArea.innerHTML = `
            <div class="feedback-message ${feedback.class}">
                ${feedback.text}
            </div>
        `;

        setTimeout(() => {
            this.currentReviewIndex++;
            const container = document.getElementById('app-content');
            this.showCurrentReview(container);
        }, 1500);
    },

    renderLibrary(container) {
        const concepts = Storage.getConcepts();
        const modules = [...new Set(concepts.map(c => c.module))];
        const languages = [...new Set(concepts.map(c => c.language))];

        container.innerHTML = `
            <div class="max-w-6xl mx-auto">
                <h2 class="text-3xl font-bold text-gray-800 mb-6">Activity Library</h2>
                
                <div class="card mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input type="text" id="search-input" placeholder="Search activities..." 
                            class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            onkeyup="app.filterLibrary()">
                        <select id="filter-module" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            onchange="app.filterLibrary()">
                            <option value="">All Modules</option>
                            ${modules.map(m => `<option value="${m}">${m}</option>`).join('')}
                        </select>
                        <select id="filter-language" class="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            onchange="app.filterLibrary()">
                            <option value="">All Languages</option>
                            ${languages.map(l => `<option value="${l}">${l}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div id="library-content" class="grid grid-cols-1 md:grid-cols-2 gap-6">
                </div>
            </div>
        `;

        this.filterLibrary();
    },

    filterLibrary() {
        const concepts = Storage.getConcepts();
        const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
        const moduleFilter = document.getElementById('filter-module')?.value || '';
        const languageFilter = document.getElementById('filter-language')?.value || '';

        const filtered = concepts.filter(concept => {
            const matchesSearch = concept.title.toLowerCase().includes(searchTerm) ||
                                concept.tags.some(tag => tag.toLowerCase().includes(searchTerm));
            const matchesModule = !moduleFilter || concept.module === moduleFilter;
            const matchesLanguage = !languageFilter || concept.language === languageFilter;
            
            return matchesSearch && matchesModule && matchesLanguage;
        });

        const libraryContent = document.getElementById('library-content');
        if (filtered.length === 0) {
            libraryContent.innerHTML = `
                <div class="col-span-2 text-center text-gray-500 py-8">
                    No activities found. Try adjusting your filters.
                </div>
            `;
            return;
        }

        libraryContent.innerHTML = filtered.map(concept => 
            Renderer.renderConceptCard(concept, `app.viewConcept('${concept.id}')`)
        ).join('');
    },

    async viewConcept(conceptId) {
        const concepts = Storage.getConcepts();
        const concept = concepts.find(c => c.id === conceptId);
        if (!concept) return;

        const container = document.getElementById('app-content');
        container.innerHTML = `
            <div class="max-w-4xl mx-auto">
                <button onclick="app.navigate('library')" class="mb-4 text-indigo-600 hover:text-indigo-800 font-semibold">
                    ← Back to Library
                </button>
                
                <div class="speaking-prompt">
                    <h2 class="text-3xl font-bold mb-2">${concept.title}</h2>
                    <p class="text-indigo-100">${concept.module} → ${concept.chapter}</p>
                    <div class="mt-3">
                        ${Renderer.getLevelBadge(concept.level)}
                        <span class="ml-2 text-white">${concept.language}</span>
                    </div>
                </div>

                <div class="card">
                    <div id="concept-detail-content"></div>
                </div>

                <div class="card">
                    <h3 class="text-xl font-bold text-gray-800 mb-3">Practice This Activity</h3>
                    <button onclick="app.practiceOne('${conceptId}')" class="bg-indigo-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-indigo-700 transition">
                        Start Practice
                    </button>
                </div>
            </div>
        `;

        await Renderer.renderWithMermaid(concept.content, 'concept-detail-content');
    },

    practiceOne(conceptId) {
        const concepts = Storage.getConcepts();
        const concept = concepts.find(c => c.id === conceptId);
        if (!concept) return;

        this.reviewQueue = [concept];
        this.currentReviewIndex = 0;
        const container = document.getElementById('app-content');
        this.showCurrentReview(container);
    }
};
