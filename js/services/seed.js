import { StorageService } from './storage.js';

export class SeedService {
    static async seedInitialData() {
        const modules = await StorageService.getAll('modules');
        if (modules.length > 0) return;

        const moduleId1 = await StorageService.add('modules', {
            name: 'English Basics',
            description: 'Fundamental English communication',
            language: 'en'
        });

        const moduleId2 = await StorageService.add('modules', {
            name: 'Français Essentiel',
            description: 'Communication française de base',
            language: 'fr'
        });

        const chapterId1 = await StorageService.add('chapters', {
            moduleId: moduleId1,
            name: 'Introductions',
            order: 1
        });

        const chapterId2 = await StorageService.add('chapters', {
            moduleId: moduleId1,
            name: 'Daily Conversations',
            order: 2
        });

        const chapterId3 = await StorageService.add('chapters', {
            moduleId: moduleId2,
            name: 'Présentations',
            order: 1
        });

        await StorageService.add('concepts', {
            moduleId: moduleId1,
            chapterId: chapterId1,
            title: 'Introduce Yourself',
            level: 1,
            tags: ['introduction', 'basics', 'greeting'],
            content: `# Introduce Yourself

## Situation
You meet someone for the first time at a social event.

## Your Task
Introduce yourself including your name, where you're from, and what you do.

## Suggested Structure
- Greeting
- Name
- Origin
- Occupation/Study
- Nice closing

## Example Answers

### Level 1 (Beginner)
"Hello, my name is Sarah. I'm from Paris. I'm a student."

### Level 2 (Intermediate)
"Hi! My name is Sarah and I'm from Paris, France. I'm currently studying computer science at university."

### Level 3 (Advanced)
"Hello! It's nice to meet you. My name is Sarah, and I'm originally from Paris, though I've been living here for about two years now. I'm a computer science student, specializing in artificial intelligence. How about you?"

## Practice Prompt
Now it's your turn! Introduce yourself in your own words.`,
            activities: [
                {
                    type: 'multiple-choice',
                    question: 'Which greeting is most appropriate for a formal introduction?',
                    options: ['Hey!', 'Hello, nice to meet you.', 'Yo!', 'What\'s up?'],
                    correct: 1
                },
                {
                    type: 'fill-blank',
                    sentence: 'My name ___ John and I ___ from London.',
                    blanks: ['is', 'am'],
                    answers: [['is'], ['am', 'come']]
                },
                {
                    type: 'guided-dialogue',
                    prompt: 'Complete this introduction: "Hello, my name is ___, I\'m from ___, and I ___."'
                },
                {
                    type: 'free-speaking',
                    prompt: 'Introduce yourself as if you\'re at a job interview.'
                }
            ]
        });

        await StorageService.add('concepts', {
            moduleId: moduleId1,
            chapterId: chapterId2,
            title: 'Ask for Help',
            level: 2,
            tags: ['help', 'daily', 'polite'],
            content: `# Ask for Help

## Situation
You need assistance but don't want to be rude.

## Your Task
Politely ask someone for help with a problem.

## Key Phrases
- "Excuse me, could you help me with...?"
- "I'm sorry to bother you, but..."
- "Would you mind helping me...?"
- "I need some assistance with..."

## Example Scenarios

### At a Store
"Excuse me, could you help me find the electronics section?"

### At Work
"I'm sorry to bother you, but would you mind explaining this report to me?"

### On the Street
"Excuse me, I'm a bit lost. Could you tell me how to get to the train station?"

## Practice Prompt
Think of a situation where you need help. How would you ask politely?`,
            activities: [
                {
                    type: 'multiple-choice',
                    question: 'Which phrase is most polite?',
                    options: ['Help me now!', 'Could you help me, please?', 'You must help me.', 'I need help.'],
                    correct: 1
                },
                {
                    type: 'free-speaking',
                    prompt: 'You\'re lost in a new city. Ask someone for directions to the nearest subway station.'
                }
            ]
        });

        await StorageService.add('concepts', {
            moduleId: moduleId1,
            chapterId: chapterId2,
            title: 'Express Your Opinion',
            level: 3,
            tags: ['opinion', 'discussion', 'advanced'],
            content: `# Express Your Opinion

## Situation
You're in a discussion and want to share your viewpoint respectfully.

## Your Task
Express your opinion clearly while respecting others' views.

## Useful Phrases
- "In my opinion..."
- "I believe that..."
- "From my perspective..."
- "I think..."
- "It seems to me that..."

## Agreeing & Disagreeing
- **Agree**: "I completely agree with you."
- **Partially agree**: "I see your point, but..."
- **Disagree**: "I respectfully disagree because..."

## Example

**Topic**: Should students wear uniforms?

**Opinion**: "In my opinion, school uniforms can be beneficial. I believe they help reduce social pressure about clothing and create a sense of equality among students. However, I also understand that some people feel uniforms limit personal expression."

## Practice Prompt
What's your opinion on learning languages online versus in a classroom?`,
            activities: [
                {
                    type: 'free-speaking',
                    prompt: 'Share your opinion on this topic: "Is social media good or bad for society?"'
                }
            ]
        });

        await StorageService.add('concepts', {
            moduleId: moduleId2,
            chapterId: chapterId3,
            title: 'Se Présenter',
            level: 1,
            tags: ['présentation', 'base', 'salutation'],
            content: `# Se Présenter

## Situation
Vous rencontrez quelqu'un pour la première fois lors d'un événement social.

## Votre Tâche
Présentez-vous en incluant votre nom, votre origine et votre activité.

## Structure Suggérée
- Salutation
- Nom
- Origine
- Profession/Études
- Formule de politesse

## Exemples de Réponses

### Niveau 1 (Débutant)
"Bonjour, je m'appelle Marie. Je viens de Lyon. Je suis étudiante."

### Niveau 2 (Intermédiaire)
"Bonjour ! Je m'appelle Marie et je viens de Lyon, en France. J'étudie actuellement l'informatique à l'université."

### Niveau 3 (Avancé)
"Bonjour ! Enchanté de vous rencontrer. Je m'appelle Marie, et je suis originaire de Lyon, bien que j'habite ici depuis environ deux ans maintenant. Je suis étudiante en informatique, spécialisée en intelligence artificielle. Et vous ?"

## Exercice Pratique
À vous maintenant ! Présentez-vous avec vos propres mots.`,
            activities: [
                {
                    type: 'multiple-choice',
                    question: 'Quelle salutation est la plus appropriée pour une présentation formelle ?',
                    options: ['Salut !', 'Bonjour, enchanté.', 'Coucou !', 'Ça va ?'],
                    correct: 1
                },
                {
                    type: 'free-speaking',
                    prompt: 'Présentez-vous comme si vous étiez à un entretien d\'embauche.'
                }
            ]
        });

        const concepts = await StorageService.getAll('concepts');
        for (const concept of concepts) {
            await StorageService.put('progress', {
                conceptId: concept.id,
                easinessFactor: 2.5,
                interval: 1,
                repetition: 0,
                nextReview: new Date().toISOString().split('T')[0],
                lastReviewed: null,
                totalReviews: 0,
                averageGrade: 0
            });
        }
    }
}
