import { Project } from './Project.js';
import { ValidationError } from './ValidationError.js';

export class ProjectCatalog {
    #projects = [];
    #rejected = [];

    static fromRaw(list) {
        if (!Array.isArray(list)) throw new ValidationError('(파일)', '최상위가 Array가 아닙니다.');
        const catalog = new ProjectCatalog();
        list.forEach((raw, index) => {
            try {
                catalog.add(new Project(raw));
            } catch (error) {
                if (!(error instanceof ValidationError)) throw error;
                catalog.#rejected.push({ index, id: raw?.id ?? '(없음)', reason: error.message });
            }
        });
        return catalog;
    }

    // 검사 완료 후 추가
    add(project) {
        if (this.#projects.some(p => p.id === project.id)) {
            throw new ValidationError('id', `"${project.id}" 중복입니다.`);
        }
        this.#projects.push(project);
    }

    // 내부 Array를 그대로 넘기지 않고 Copy하여 넘김
    snapshot() { return [...this.#projects]; }
    rejections() { return [...this.#rejected]; }

    /** 모든 프로젝트의 태그를 처음 나온 순서로 한 번씩 기록 **/
    allTags() {
        const names = new Map();
        for (const project of this.#projects) {
            for (const tag of project.tags) {
                const key = tag.toLowerCase();
                if (!names.has(key)) names.set(key, tag);
            }
        }
        return [...names.values()];
    }
}