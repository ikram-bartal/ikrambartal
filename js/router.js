import { DashboardPage } from './pages/dashboard.js';
import { EditorPage } from './pages/editor.js';
import { ReviewPage } from './pages/review.js';
import { PracticePage } from './pages/practice.js';

export class Router {
    constructor() {
        this.routes = {
            '/': DashboardPage,
            '/editor': EditorPage,
            '/review': ReviewPage,
            '/practice': PracticePage
        };
        this.currentPage = null;
    }

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        window.addEventListener('load', () => this.handleRoute());
    }

    handleRoute() {
        const hash = window.location.hash.slice(1) || '/';
        const [path, query] = hash.split('?');
        const params = new URLSearchParams(query);
        
        const PageClass = this.routes[path] || this.routes['/'];
        
        if (this.currentPage && this.currentPage.destroy) {
            this.currentPage.destroy();
        }
        
        this.currentPage = new PageClass(params);
        this.currentPage.render();
    }

    navigate(path) {
        window.location.hash = path;
    }
}

export const router = new Router();
