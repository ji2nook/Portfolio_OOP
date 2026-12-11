import { ProjectFilter } from './ProjectFilter.js';
import { tagClass } from '../views/tagColors.js';

/**
 * 검색창, 태그 버튼을 생성하고, 입럭 -> ProjectFilter -> 카드 보이기/숨기기를 연결한다.
 * 규칙은 모두 ProjectFilter에서 관리하고, 여기서는 DOM만 다룬다.
 * **/
export class FilterBar {
    #entries;
    #filter;
    #input;
    #buttons = new Map();
    #count;
    #reset;
    #empty;

    constructor(section, entries, tags) {
        this.#entries = entries;
        this.#filter = new ProjectFilter(tags);
        section.querySelector('h2').after(this.#build(tags));   // 제목 바로 아래, 첫 프로젝트 위
    }

    start() {
        this.#input.addEventListener('input', () => {
            if (this.#filter.setQuery(this.#input.value)) this.#changed();
        });
        for (const [name, button] of this.#buttons) {
            button.addEventListener('click', () => {
                if (this.#filter.toggleTag(name)) this.#changed();
            });
        }
        this.#reset.addEventListener('click', () => {
            if (!this.#filter.clear()) return;
            this.#input.value = '';
            this.#changed();
        });
        
        // URL의 ?q=...&tag=...로 시작 조건을 정한다
        const ignored = this.#filter.load(new URLSearchParams(location.search));
        if (ignored.length > 0) console.warn('[FilterBar] 모르는 태그를 무시한다', ignored);
        this.#input.value = this.#filter.query;
        this.#changed();
    }

    /** 조건이 바뀌면 반드시 이 곳을 거친다 **/
    #changed() {
        this.#render();
        this.#writeUrl();
    }

    /** 주소창만 바꾼다(replaceState: 뒤로 가기 기록이 쌓이지 않고 해시는 그대로 유지) **/
    #writeUrl() {
        const url = new URL(location.href);
        url.search = this.#filter.toSearchParams().toString();      // 조건 없으면 ?까지 없앤다
        history.replaceState(null, '', url);
    }

    #render() {
        let shown = 0;
        for (const { project, element } of this.#entries) {
            const visible = this.#filter.matches(project);
            element.hidden = !visible;
            if (visible) shown += 1;
        }
        const selected = this.#filter.tags;
        for (const [name, button] of this.#buttons) {
            button.setAttribute('aria-pressed', String(selected.includes(name)));
        }
        this.#count.textContent = `${this.#entries.length}개 중 ${shown}개`;
        this.#reset.hidden = this.#filter.isEmpty;
        this.#empty.hidden = shown > 0;
    }

    #build(tags) {
        const bar = document.createElement('div');
        bar.className = 'filter';
        bar.setAttribute('role', 'search');

        this.#input = document.createElement('input');
        this.#input.type = 'search';
        this.#input.placeholder = '프로젝트 검색 (예: TTS, 메시)';
        this.#input.setAttribute('aria-label', '프로젝트 검색');

        const group = document.createElement('div');
        group.className = 'filter-tags';
        group.setAttribute('role', 'group');
        group.setAttribute('aria-label', '기술 태그로 거르기');
        for (const name of tags) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = name;
            const cls = tagClass(name);
            if (cls) button.className = cls;
            group.append(button);
            this.#buttons.set(name, button);
        }

        const status = document.createElement('p');
        status.className = 'filter-status';
        this.#count = document.createElement('span');
        this.#count.setAttribute('aria-live', 'polite');
        this.#reset = document.createElement('button');
        this.#reset.type = 'button';
        this.#reset.textContent = '조건 지우기';
        status.append(this.#count, ' ', this.#reset);

        this.#empty = document.createElement('p');
        this.#empty.className = 'filter-empty';
        this.#empty.textContent = '조건에 맞는 프로젝트가 없습니다.';

        bar.append(this.#input, group, status, this.#empty);
        return bar;
    }
}