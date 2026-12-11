/**
 * 프로젝트 목록의 검색어/태그 조건. DOM을 알지 못한다.
 * 조건을 바꾸는 method는 바뀌었으면 true, 거부하거나 그대로면 false 반환
 * **/
export class ProjectFilter {
    #tagNames = new Map();      // 소문자 -> 태그 목록의 원래 이름
    #query = '';
    #selected = new Set();      // 선택된 태그 (원래 이름)

    constructor(tags) {
        for (const name of tags) {
            const key = name.toLowerCase();
            if (this.#tagNames.has(key)) throw new Error(`태그 중복: ${name}`);
            this.#tagNames.set(key, name);
        }
    }

    get query() { return this.#query; }

    /** 선택된 태그. 순서는 태그 목록 순서를 따름(동일 조건이면 항상 같은 순서) **/
    get tags() {
        return Object.freeze([...this.#tagNames.values()].filter(name => this.#selected.has(name)));
    }

    get isEmpty() { return this.#query === '' && this.#selected.size === 0; }

    setQuery(text) {
        if (typeof text !== 'string') return false;
        const query = text.trim();                  // 앞뒤 공백은 조건이 아님
        if (query === this.#query) return false;    // 이미 같은 값: 바뀌지 않음
        this.#query = query;
        return true;
    }

    toggleTag(name) {
        const tag = this.#canonical(name);
        if (tag === null) return false;             // 목록에 없는 태그는 거부
        if (this.#selected.has(tag)) this.#selected.delete(tag);
        else this.#selected.add(tag);
        return true;
    }

    clear() {
        if (this.isEmpty) return false;
        this.#query = '';
        this.#selected.clear();
        return true;
    }

    /** 현재 프로젝트가 조건에 부합하는지 검사 **/
    matches(project) {
        const own = new Set(project.tags.map(tag => tag.toLowerCase()));
        for (const tag of this.#selected) {
            if (!own.has(tag.toLowerCase())) return false;                                  // 선택한 태그를 모두 만족해야 함
        }
        if (this.#query === '') return true;                                                // 조건이 없으면 모두 일치
        const text = project.searchText();
        return this.#query.toLowerCase().split(/\s+/).every(word => text.includes(word));   // 단어마다 포함
    }

    /** URL 동기화 **/
    toSearchParams() {
        const params = new URLSearchParams();
        if (this.#query) params.set('q', this.#query);
        for (const tag of this.tags) params.append('tag', tag);
        return params;
    }

    /**
     * 주소의 값으로 조건 전체를 바꾼다. 알 수 없는 태그는 버린 뒤 그 이름을 반환한다.
     * 생성자처럼 모두 검사한 뒤에 한꺼번에 대입.
    **/
    load(params) {
        const query = (params.get('q') ?? '').trim();
        const selected = new Set();
        const ignored = [];
        for (const name of params.getAll('tag')) {
            const tag = this.#canonical(name);
            if (tag === null) ignored.push(name);
            else selected.add(tag);
        }

        this.#query = query;
        this.#selected = selected;
        return ignored;
    }

    /** 대소문자를 무시하고 목록의 이름으로 변경. 목록에 없으면 null **/
    #canonical(name) {
        if (typeof name !== 'string') return null;
        return this.#tagNames.get(name.trim().toLowerCase()) ?? null;
    }
}