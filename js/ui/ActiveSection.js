export class ActiveSection {
    #allowed;
    #current = null;

    constructor(ids) {
        if (new Set(ids).size !== ids.length) throw new Error('Section id 중복');
        this.#allowed = new Set(ids);
    }

    get current() { return this.#current; }

    /** 값이 바뀌면 true, 거부하면 false 반환하고 상태 유지 **/
    activate(id) {
        if (!this.#allowed.has(id)) return false;   // 미확인 section은 거부
        if (id === this.#current) return false;     // 이미 같은 값이면 바꿀 필요 없음
        this.#current = id;
        return true;
    }

    clear() {
        if (this.#current === null) return false;
        this.#current = null;
        return true;
    }
}