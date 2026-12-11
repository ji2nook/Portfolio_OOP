import { loadJson } from './loadJson.js';
import { ProjectCatalog } from '../models/ProjectCatalog.js';

const NOTHING = Object.freeze({ entries: [], tags: [] });

export class Portfolio {
    #section;
    #view;
    #dataPath;

    constructor(section, view, dataPath) {
        this.#section = section;
        this.#view = view;
        this.#dataPath = dataPath;
    }

    /** 프로젝트를 생성하고, { entries: [{ project, element }], tags }를 반환한다 **/
    async showProjects() {
        let catalog;

        // 파일 불러오기 및 검수
        try {
            catalog = ProjectCatalog.fromRaw(await loadJson(this.#dataPath));
        } catch (error) {
            // 파일 없음 / JSON 문법 오류 / 최상위가 배열이 아님 -> 전체 실패
            console.error('[Portfolio]', error);
            this.#section.append(this.#notice('프로젝트 목록을 불러오지 못했습니다. '));
            return NOTHING;
        }

        catalog.rejections().forEach(r => console.warn('[Portfolio] 제외된 프로젝트', r));

        const projects = catalog.snapshot();
        if (projects.length === 0) {
            this.#section.append(this.#notice('표시할 프로젝트가 없습니다. '));
            return NOTHING;
        }

        // article을 #project 섹션에 append
        const entries = projects.map(project => {
            const element = this.#view.render(project);
            this.#section.append(element);
            return { project, element };
        });
        return { entries, tags: catalog.allTags() };
    }

    #notice(text) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = 'https://github.com/ji2nook';
        a.textContent = 'GitHub';
        p.append(text, a, '에서 저장소를 볼 수 있습니다.');
        return p;
    }
}