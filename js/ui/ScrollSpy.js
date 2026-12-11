import { ActiveSection } from './ActiveSection.js';

export class ScrollSpy {
    #targets;
    #links = new Map();
    #visible = new Set();
    #state;

    constructor(nav, targets) {
        this.#targets = targets;
        for (const target of targets) {
            const link = nav.querySelector(`a[href="#${target.id}"]`);
            if (link) this.#links.set(target.id, link);
        }
        this.#state = new ActiveSection([...this.#links.keys()]);
    }

    start() {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) this.#visible.add(entry.target.id);
                else this.#visible.delete(entry.target.id);
            }
            this.#update();
        }, {
            // 화면 위 80px(고정 메뉴 바: style.css의 scroll-margin-top과 동일한 값) ~ 화면 45% 지점 사이 관찰
            rootMargin: '-80px 0px -55% 0px',
        });

        this.#targets.forEach(t => observer.observe(t));
        window.addEventListener('scroll', () => this.#update(), { passive: true });
    }

    #update() {
        const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

        const next = atBottom
            ? this.#targets.at(-1).id                                                   // 페이지 맨 아래: Contact 강조
            : this.#targets.map(t => t.id).find(id => this.#visible.has(id)) ?? null;   // 문서 순서상 첫 번째, 없을 때는 강조 X

        this.#show(next);
    }

    #show(id) {
        const prev = this.#state.current;
        const changed = id === null ? this.#state.clear() : this.#state.activate(id);
        if (!changed) return;
        this.#links.get(prev)?.removeAttribute('aria-current');
        if (id) this.#links.get(id).setAttribute('aria-current', 'true');
    }
}