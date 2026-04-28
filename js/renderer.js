const Renderer = {
    async renderMarkdown(markdown) {
        const html = marked.parse(markdown);
        return html;
    },

    async renderWithMermaid(markdown, containerId) {
        const html = await this.renderMarkdown(markdown);
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = html;

        const mermaidBlocks = container.querySelectorAll('code.language-mermaid');
        
        for (let i = 0; i < mermaidBlocks.length; i++) {
            const block = mermaidBlocks[i];
            const code = block.textContent;
            const id = `mermaid-${Date.now()}-${i}`;
            
            try {
                const { svg } = await mermaid.render(id, code);
                const wrapper = document.createElement('div');
                wrapper.className = 'mermaid-diagram';
                wrapper.innerHTML = svg;
                block.parentElement.replaceWith(wrapper);
            } catch (e) {
                console.error('Mermaid render error:', e);
                block.parentElement.innerHTML = `<div class="bg-red-100 text-red-700 p-4 rounded">Mermaid diagram error: ${e.message}</div>`;
            }
        }
    },

    getFeedbackMessage(quality) {
        const messages = {
            5: {
                text: "🎉 Excellent! You're mastering this!",
                class: "feedback-excellent"
            },
            4: {
                text: "😊 Great job! You're doing really well!",
                class: "feedback-excellent"
            },
            3: {
                text: "🙂 Good effort! You're improving!",
                class: "feedback-good"
            },
            2: {
                text: "😐 Not bad! Keep practicing!",
                class: "feedback-good"
            },
            1: {
                text: "😕 You're learning! Try again soon!",
                class: "feedback-retry"
            },
            0: {
                text: "😟 That's okay! Practice makes perfect!",
                class: "feedback-retry"
            }
        };

        return messages[quality] || messages[3];
    },

    getLevelBadge(level) {
        const levels = {
            1: { name: "Recognition", class: "level-1" },
            2: { name: "Completion", class: "level-2" },
            3: { name: "Guided", class: "level-3" },
            4: { name: "Free Speaking", class: "level-4" }
        };
        
        const levelData = levels[level] || levels[1];
        return `<span class="level-badge ${levelData.class}">${levelData.name}</span>`;
    },

    renderTags(tags) {
        if (!tags || tags.length === 0) return '';
        return tags.map(tag => `<span class="tag">${tag}</span>`).join('');
    },

    renderConceptCard(concept, onClick) {
        const review = Storage.getReview(concept.id);
        const isDue = !review || new Date(review.nextReviewDate) <= new Date();
        const dueIndicator = isDue ? '<span class="text-red-500 font-bold">● Due</span>' : '<span class="text-gray-400">○ Reviewed</span>';

        return `
            <div class="card concept-card" onclick="${onClick}">
                <div class="flex justify-between items-start mb-2">
                    <h3 class="text-xl font-bold text-gray-800">${concept.title}</h3>
                    ${dueIndicator}
                </div>
                <div class="text-sm text-gray-600 mb-2">
                    ${concept.module} → ${concept.chapter}
                </div>
                <div class="mb-3">
                    ${this.getLevelBadge(concept.level)}
                    <span class="text-sm text-gray-500 ml-2">${concept.language}</span>
                </div>
                <div>
                    ${this.renderTags(concept.tags)}
                </div>
            </div>
        `;
    }
};
