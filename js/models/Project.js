import { ValidationError } from './ValidationError.js';

const SECTION_TYPES = ['text', 'list'];
const MIN_IMAGE_SIZE = 30;

export class Project {
    #id; #title; #team; #period; #note; #tags; #sections; #links; #figure;

    constructor(raw) {
        if (raw === null || typeof raw !== 'object') throw new ValidationError('(전체)', '객체가 아닙니다.');

        // 1. 검사: 하나라도 실패 시 예외 발생 (객체 생성 안 됨)
        const id = Project.#text(raw.id, 'id');
        if (!/^[a-z0-9-]+$/.test(id)) throw new ValidationError('id', '영문 소문자, 숫자, 하이픈만 입력 가능합니다.');
        const title = Project.#text(raw.title, 'title');
        const team = Project.#checkTeam(raw.team);
        const period = Project.#checkPeriod(raw.period);
        const note = raw.note === undefined ? '' : Project.#text(raw.note, 'note');
        const tags = Project.#checkTags(raw.tags);
        const sections = Project.#checkSections(raw.sections);
        const links = Project.#checkLinks(raw.links);
        const figure = raw.figure === undefined ? null : Project.#checkFigure(raw.figure);

        // 2. 대입: 모든 검사 통과한 이후에만 수행
        this.#id = id;
        this.#title = title;
        this.#team = team;
        this.#period = period;
        this.#note = note;
        this.#tags = tags;
        this.#sections = sections;
        this.#links = links;
        this.#figure = figure;
    }

    // ========== 읽기 ==========
    get id() { return this.#id; }
    get title() { return this.#title; }
    get tags() { return this.#tags; }
    get sections() { return this.#sections; }
    get links() { return this.#links; }
    get figure() { return this.#figure; }

    /** 출력 예시: "5인 (팀장) / 2022.05.05. ~ 2022.06.21. / 음식 모듈, UI 구성(공동) 담당" **/
    metaLine() {
        const team = `${this.#team.size}인` + (this.#team.role ? ` (${this.#team.role})` : '');
        const dot = iso => iso.replaceAll('-', '.') + '.';
        const period = `${dot(this.#period.start)} ~ ${dot(this.#period.end)}`;
        return [team, period, this.#note].filter(Boolean).join(' / ');
    }

    /** 검색 및 필터링에 사용할 문자열 수집. 제목/Meta Line/태그/섹션 라벨과 내용 **/
    searchText() {
        const plain = line => (typeof line === 'string' ? line : line.map(p => (typeof p === 'string' ? p : p.text)).join(''));
        const parts = [this.#title, this.metaLine(), ...this.#tags];
        for (const section of this.#sections) {
            parts.push(section.label);
            const lines = section.type === 'text' ? [section.content] : section.content;
            parts.push(...lines.map(plain));
        }
        return parts.join('\n').toLowerCase();
    }

    // ========== 규칙 (내부 전용) ==========
    static #text(value, field) {
        if (typeof value !== 'string' || value.trim() === '') throw new ValidationError(field, '비어 있습니다.');
        return value.trim();
    }

    static #checkTeam(team) {
        if (!Number.isInteger(team?.size) || team.size < 1) {
            throw new ValidationError('team.size', '1 이상의 정수여야 합니다.');
        }
        const role = team.role === undefined ? '' : Project.#text(team.role, 'team.role');
        return Object.freeze({ size: team.size, role });
    }

    static #checkPeriod(period) {
        const start = Project.#date(period?.start, 'period.start');
        const end = Project.#date(period?.end, 'period.end');
        if (end < start) throw new ValidationError('period', '종료일이 시작일보다 빠릅니다.');
        return Object.freeze({ start, end });
    }

    static #date(value, field) {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            throw new ValidationError(field, '날짜 표기 방식이 YYYY-MM-DD 형식이 아닙니다.');
        }
        // Date는 2026-02-30을 3월 2일로 인식해버리기 때문에 원래 문자열이 실제로 존재하는 날짜인지 확인 필요
        if (new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) !== value) {
            throw new ValidationError(field, '존재하지 않는 날짜입니다.');
        }
        return value;
    }

    static #checkTags(tags) {
        if (!Array.isArray(tags) || tags.length === 0) throw new ValidationError('tags', '1개 이상 필요합니다.');
        const seen = new Set();
        return Object.freeze(tags.map((tag, i) => {
            const name = Project.#text(tag, `tags[${i}]`);
            const key = name.toLowerCase();
            if (seen.has(key)) throw new ValidationError(`tags[${i}]`, `"${name}"을(를) 중복 기재했습니다.`);
            seen.add(key);
            return name;
        }));
    }

    static #checkSections(sections) {
        if (!Array.isArray(sections) || sections.length === 0) {
            throw new ValidationError('sections', '1개 이상의 내용이 필요합니다.');
        }
        const labels = new Set();
        return Object.freeze(sections.map((s, i) => {
            const label = Project.#text(s?.label, `sections[${i}].label`);
            if (labels.has(label)) throw new ValidationError(`sections[${i}].label`, `중복 "${label}"이(가) 이미 있습니다.`);
            labels.add(label);

            if (!SECTION_TYPES.includes(s.type)) {
                throw new ValidationError(`sections[${i}].type`, `text/list만 입력 가능합니다. (받은 값; ${s.type})`);
            }

            let content;
            if (s.type === 'text') {
                content = Project.#inline(s.content, `sections[${i}].content`);
            } else {
                if (!Array.isArray(s.content) || s.content.length === 0) {
                    throw new ValidationError(`sections[${i}].content`, '목록이 비어 있습니다.');
                }
                content = Object.freeze(s.content.map((item, j) => Project.#inline(item, `sections[${i}].content[${j}]`)));
            }
            return Object.freeze({ label, type: s.type, content });
        }));
    }

    /** inline: 문자열 또는 [문자열 | {text, href}]를 한 줄로 배열 **/
    static #inline(value, field) {
        if (typeof value === 'string') return Project.#text(value, field);
        if (!Array.isArray(value) || value.length === 0) {
            throw new ValidationError(field, '문자열 또는 조각 배열이어야 합니다.');
        }
        return Object.freeze(value.map((part, k) => {
            if (typeof part === 'string') return part;          // 주요 기능, 트러블슈팅 등의 섹션에서 " - (설명)" 앞 공백을 삭제하지 않기 위해 trim하지 않음
            return Object.freeze({
                text: Project.#text(part?.text, `${field}[${k}].text`),
                href: Project.#href(part?.href, `${field}[${k}].href`),
            });
        }));
    }

    static #href(value, field) {
        if (typeof value !== 'string' || !/^(https:\/\/|mailto:)/.test(value)) {
            throw new ValidationError(field, 'https:// 또는 mailto:로 시작해야 합니다.');
        }
        return value;
    }

    static #checkLinks(links) {
        if (!Array.isArray(links) || links.length === 0) throw new ValidationError('links', '1개 이상 필요합니다(GitHub 레포지토리 등)');
        return Object.freeze(links.map((link, i) => Object.freeze({
            text: Project.#text(link?.text, `links[${i}].text`),
            href: Project.#href(link?.href, `links[${i}].href`),
        })));
    }

    static #checkFigure(figure) {
        const LAYOUTS = ['cols-2', 'phones'];
        if (figure === null || typeof figure !== 'object') throw new ValidationError('figure', '객체가 아닙니다');
        if (figure.layout !== undefined && !LAYOUTS.includes(figure.layout)) {
            throw new ValidationError('figure.layout', 'cols-2 / phones만 가능합니다');
        }
        if (!Array.isArray(figure.images) || figure.images.length === 0) {
            throw new ValidationError('figure.images', '이미지가 1개 이상 필요합니다');
        }

        const images = figure.images.map((img, i) => {
            const field = `figure.images[${i}]`;
            const src = Project.#text(img?.src, `${field}.src`);
            if (!src.startsWith('assets/') || src.includes('..')) {
                throw new ValidationError(`${field}.src`, 'assets/ 내부에 있는 파일만 가능합니다');
            }
            const result = { src, alt: Project.#text(img.alt, `${field}.alt`) };
            for (const key of ['width', 'height']) {
                if (img[key] === undefined) continue;
                if (!Number.isInteger(img[key]) || img[key] < MIN_IMAGE_SIZE) {
                    throw new ValidationError(`${field}.${key}`, '30 이상의 정수여야 합니다');
                }
                result[key] = img[key];
            }
            return Object.freeze(result);
        });

        return Object.freeze({
            layout: figure.layout ?? null,
            images: Object.freeze(images),
            caption: figure.caption === undefined ? '' : Project.#text(figure.caption, 'figure.caption'),
        });
    }
}