import { tagClass } from './tagColors.js';

/** HTML 요소 구성 **/
function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.append(...[children].flat().filter(child => child !== null && child !== undefined));
    return node;
}

/** 문자열(텍스트/링크) 노드 목록 **/
function inline(content) {
    if (typeof content === 'string') return [content];
    return content.map(part => (typeof part === 'string' ? part : el('a', { href: part.href }, part.text)));
}

function renderFigure(figure) {
    const className = ['shots', figure.layout].filter(Boolean).join(' ');
    return el('figure', { class: className }, [
        ...figure.images.map(img => {
            const attrs = { src: img.src, alt: img.alt };
            if (img.width) attrs.width = img.width;
            if (img.height) attrs.height = img.height;
            attrs.loading = 'lazy';
            return el('img', attrs);
        }),
        figure.caption ? el('figcaption', {}, figure.caption) : null,
    ]);
}

/** 섹션 종류별 뷰 구성 (새로운 종류는 여기에 한 줄씩 추가) **/
const SECTION_RENDERERS = {
    text: content => el('p', {}, inline(content)),
    list: items => el('ul', {}, items.map(item => el('li', {}, inline(item)))),
};

export class ProjectView {

    // 프로젝트 하나를 개별 article로 생성
    render(project) {
        const dl = el('dl');
        for (const section of project.sections) {
            dl.append(
                el('dt', {}, section.label),
                el('dd', {}, SECTION_RENDERERS[section.type](section.content)),
            );
        }

        return el('article', { class: 'featured' }, [
            el('h3', {}, project.title),
            el('p', {}, project.metaLine()),
            el('ul', { class: 'tags' }, project.tags.map(name => {
                const cls = tagClass(name);
                return el('li', cls ? { class: cls } : {}, name);
            })),
            project.figure ? renderFigure(project.figure) : null,
            dl,
            el('p', {}, project.links.map(link => el('a', { href: link.href }, link.text))),
        ]);
    }
}