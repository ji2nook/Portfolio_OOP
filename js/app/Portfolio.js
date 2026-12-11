import { loadJson } from './loadJson.js';
import { ProjectCatalog } from '../models/ProjectCatalog.js';

export class Portfolio {
    #section;
    #view;
    #dataPath;

    constructor(section, view, dataPath) {
        this.#section = section;
        this.#view = view;
        this.#dataPath = dataPath;
    }

    async showProjects() {
        let catalog;

        // 파일 불러오기 및 검수
        try {
            catalog = ProjectCatalog.fromRaw(await loadJson(this.#dataPath));
        } catch (error) {
            // 파일 없음 / JSON 문법 오류 / 최상위가 배열이 아님 -> 전체 실패
            console.error('[Portfolio]', error);
            this.#section.append(this.#notice('프로젝트 목록을 불러오지 못했습니다. '));
            return;
        }

        catalog.rejections().forEach(r => console.warn('[Portfolio] 제외된 프로젝트', r));

        const projects = catalog.snapshot();
        if (projects.length === 0) {
            this.#section.append(this.#notice('표시할 프로젝트가 없습니다. '));
            return;
        }

        // article을 #project 섹션에 append
        for (const project of projects) {
            this.#section.append(this.#view.render(project));
        }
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