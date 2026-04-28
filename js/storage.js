const Storage = {
    KEYS: {
        CONCEPTS: 'speakup_concepts',
        REVIEWS: 'speakup_reviews',
        PROGRESS: 'speakup_progress',
        MODULES: 'speakup_modules'
    },

    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    getConcepts() {
        return this.get(this.KEYS.CONCEPTS) || [];
    },

    saveConcepts(concepts) {
        return this.set(this.KEYS.CONCEPTS, concepts);
    },

    addConcept(concept) {
        const concepts = this.getConcepts();
        concept.id = Date.now().toString();
        concept.createdAt = new Date().toISOString();
        concepts.push(concept);
        this.saveConcepts(concepts);
        return concept;
    },

    updateConcept(id, updates) {
        const concepts = this.getConcepts();
        const index = concepts.findIndex(c => c.id === id);
        if (index !== -1) {
            concepts[index] = { ...concepts[index], ...updates };
            this.saveConcepts(concepts);
            return concepts[index];
        }
        return null;
    },

    deleteConcept(id) {
        const concepts = this.getConcepts();
        const filtered = concepts.filter(c => c.id !== id);
        this.saveConcepts(filtered);
    },

    getReviews() {
        return this.get(this.KEYS.REVIEWS) || {};
    },

    saveReviews(reviews) {
        return this.set(this.KEYS.REVIEWS, reviews);
    },

    getReview(conceptId) {
        const reviews = this.getReviews();
        return reviews[conceptId] || null;
    },

    saveReview(conceptId, reviewData) {
        const reviews = this.getReviews();
        reviews[conceptId] = reviewData;
        this.saveReviews(reviews);
    },

    getProgress() {
        return this.get(this.KEYS.PROGRESS) || {
            totalReviews: 0,
            streak: 0,
            lastReviewDate: null,
            confidenceScore: 0
        };
    },

    saveProgress(progress) {
        return this.set(this.KEYS.PROGRESS, progress);
    },

    updateProgress(updates) {
        const progress = this.getProgress();
        const updated = { ...progress, ...updates };
        this.saveProgress(updated);
        return updated;
    },

    getModules() {
        return this.get(this.KEYS.MODULES) || [];
    },

    saveModules(modules) {
        return this.set(this.KEYS.MODULES, modules);
    },

    initializeDefaultData() {
        if (this.getConcepts().length === 0) {
            const defaultConcepts = [
                {
                    id: '1',
                    title: 'Introduce Yourself',
                    module: 'Basics',
                    chapter: 'First Conversations',
                    level: 1,
                    tags: ['introduction', 'basics', 'daily'],
                    language: 'English',
                    content: `# Introduce Yourself

## Situation
You meet someone new at school or work. Introduce yourself!

## Prompt
"Hi! I'd like to introduce myself..."

## Suggested Answers
- "Hello, my name is [Name]. Nice to meet you!"
- "Hi, I'm [Name]. I'm a student here."
- "Good morning! I'm [Name]. I'm new here."

## Your Turn
Now practice introducing yourself in your own words. Be confident!`,
                    createdAt: new Date().toISOString()
                },
                {
                    id: '2',
                    title: 'Asking for Help',
                    module: 'Basics',
                    chapter: 'Daily Interactions',
                    level: 2,
                    tags: ['help', 'questions', 'daily'],
                    language: 'English',
                    content: `# Asking for Help

## Situation
You need assistance with something. How do you ask politely?

## Prompt
"Excuse me, could you help me with..."

## Suggested Answers
- "Excuse me, could you help me find the library?"
- "Sorry to bother you, but I need some help with this."
- "Could you please explain this to me?"

## Practice
Think of a situation where you need help and practice asking for it.`,
                    createdAt: new Date().toISOString()
                },
                {
                    id: '3',
                    title: 'Se Présenter',
                    module: 'Bases',
                    chapter: 'Premières Conversations',
                    level: 1,
                    tags: ['introduction', 'basics', 'daily'],
                    language: 'French',
                    content: `# Se Présenter

## Situation
Vous rencontrez quelqu'un de nouveau. Présentez-vous!

## Prompt
"Bonjour! Je voudrais me présenter..."

## Réponses Suggérées
- "Bonjour, je m'appelle [Nom]. Enchanté(e)!"
- "Salut, je suis [Nom]. Je suis étudiant(e) ici."
- "Bonjour! Moi, c'est [Nom]. Je suis nouveau/nouvelle ici."

## À Vous
Maintenant, pratiquez votre présentation avec vos propres mots!`,
                    createdAt: new Date().toISOString()
                },
                {
                    id: '4',
                    title: 'Express Your Opinion',
                    module: 'Intermediate',
                    chapter: 'Conversations',
                    level: 3,
                    tags: ['opinion', 'conversation', 'intermediate'],
                    language: 'English',
                    content: `# Express Your Opinion

## Situation
Someone asks what you think about a topic. Share your opinion clearly!

## Prompt
"What do you think about...?"

## Suggested Structures
- "In my opinion, ..."
- "I believe that..."
- "From my perspective, ..."
- "I think... because..."

## Practice
Choose a topic you care about and express your opinion with confidence.

\`\`\`mermaid
graph LR
    A[Topic] --> B[Your Opinion]
    B --> C[Reason 1]
    B --> D[Reason 2]
    C --> E[Conclusion]
    D --> E
\`\`\``,
                    createdAt: new Date().toISOString()
                }
            ];
            
            defaultConcepts.forEach(concept => {
                this.saveConcepts([...this.getConcepts(), concept]);
            });
        }
    }
};
