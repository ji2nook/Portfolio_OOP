import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { Project } from '../js/models/Project.js';
import { ValidationError } from '../js/models/ValidationError.js';

/** 모든 규칙을 통과하는 정상 데이터. 각 테스트는 여기에서 하나의 요소만 변경. **/
const valid = () => ({
    id: 'sample',
    title: '샘플',
    team: { size: 1 },
    period: { start: '2026-12-01', end: '2026-12-08' },
    note: '특이사항',
    tags: ['Python'],
    sections: [{ label: '개발 계기', type: 'text', content: '내용' }],
    links: [{ text: 'GitHub', href: 'https://github.com/ji2nook' }],
});


const rejectedBy = field => error => error instanceof ValidationError && error.field === field;

describe('Project', () => {


    // ========== 1. 정상: 기존 HTML과 동일한 형태의 Meta Line ==========
    describe('1. Meta Line', () => {
        test('1인, note 있음', () => {
            assert.equal(new Project(valid()).metaLine(), '1인 / 2026.12.01. ~ 2026.12.08. / 특이사항');
        });

        test('역할 있음, note 없음', () => {
            const p = new Project({ ...valid(), team: { size: 5, role: '팀장' }, note: undefined });
            assert.equal(p.metaLine(), '5인 (팀장) / 2026.12.01. ~ 2026.12.08.');
        });
    });


    // ========== 2. 거부: 각 규칙마다 최소 하나 이상, 거부 사유(field) 확인 ==========
    const rejected = [
        // [거부 사유,                         field,                           valid() 값]
        ['R1 id가 비어 있음',                  'id',                            r => ({ ...r, id: '' })],
        ['R1 id에 대문자 포함',                'id',                            r => ({ ...r, id: 'Sample' })],
        ['R2 제목이 공백',                     'title',                         r => ({ ...r, title: '  ' })],
        ['R3 인원이 0명',                      'team.size',                     r => ({ ...r, team: { size: 0 } })],
        ['R3 인원이 소수',                     'team.size',                     r => ({ ...r, team: { size: 1.5 } })],
        ['R3 인원이 문자열',                   'team.size',                     r => ({ ...r, team: { size: '1' } })],
        ['R4 종료일이 시작일보다 빠름',         'period',                        r => ({ ...r, period: { start: '2026-12-08', end: '2026-12-01' } })],
        ['R4 존재하지 않는 날짜 (2월 30일)',    'period.start',                  r => ({ ...r, period: { start: '2026-02-30', end: '2026-03-01' } })],
        ['R4 평년의 2월 29일',                 'period.start',                  r => ({ ...r, period: { start: '2026-02-29', end: '2026-03-01' } })],
        ['R4 날짜 표기 형식 오류',              'period.start',                  r => ({ ...r, period: { start: '2026.12.01', end: '2026-12-08' } })],
        ['R4 종료일 누락',                     'period.end',                    r => ({ ...r, period: { start: '2026-12-01' } })],
        ['R5 태그 0개',                        'tags',                          r => ({ ...r, tags: [] })],
        ['R5 대소문자 무관 태그 중복',          'tags[1]',                       r => ({ ...r, tags: ['Python', 'python'] })],
        ['R6 섹션 0개',                        'sections',                      r => ({ ...r, sections: [] })],
        ['R6 섹션 라벨 중복',                  'sections[1].label',             r => ({ ...r, sections: [
            { label: 'A', type: 'text', content: 'x' },
            { label: 'A', type: 'text', content: 'y' },
        ] })],
        ['R6 알 수 없는 섹션 타입',             'sections[0].type',             r => ({ ...r, sections: [{ label: 'A', type: 'table', content: 'x' }] })],
        ['R6 빈 리스트 섹션',                   'sections[0].content',          r => ({ ...r, sections: [{ label: 'A', type: 'list', content: [] }] })],
        ['R7 javascript: 형식 링크',            'links[0].href',                r => ({ ...r, links: [{ text: 'x', href: 'javascript:alert(1)' }] })],
        ['R7 본문 속 http 형식 링크',           'sections[0].content[0].href',   r => ({ ...r, sections: [
            { label: 'A', type: 'text', content: [{ text: 'x', href: 'http://a.com' }] },
        ] })],
        ['R8 링크 0개',                        'links',                         r => ({ ...r, links: [] })],
        ['R9 이미지 0개',                      'figure.images',                 r => ({ ...r, figure: { images: [] } })],
        ['R10 alt가 비어 있음',                'figure.images[0].alt',          r => ({ ...r, figure: { images: [{ src: 'assets/a.png', alt: '' }] } })],
        ['R11 assets 밖의 경로',               'figure.images[0].src',          r => ({ ...r, figure: { images: [{ src: '../secret.png', alt: 'x' }] } })],
        ['R12 알 수 없는 layout',              'figure.layout',                 r => ({ ...r, figure: { layout: 'grid', images: [{ src: 'assets/a.png', alt: 'x' }] } })],
        ['R13 width 29',                       'figure.images[0].width',        r => ({ ...r, figure: { images: [{ src: 'assets/a.png', alt: 'x', width: 29 }] } })],
    ];

    describe('2. 거부', () => {
        for (const [name, field, change] of rejected) {
            test(name, () => {
                assert.throws(() => new Project(change(valid())), rejectedBy(field));
            });
        }
    });


    // ========== 3. 경계 허용: 허용 가능한 범위 ==========
    const accepted = [
        ['R3 인원 1명',                         r => ({ ...r, team: { size: 1 } })],
        ['R4 시작일과 종료일 같음',              r => ({ ...r, period: { start: '2026-12-01', end: '2026-12-01' } })],
        ['R4 윤년의 2월 29일',                  r => ({ ...r, period: { start: '2024-02-29', end: '2024-03-01' } })],
        ['R7 mailto: 링크',                    r => ({ ...r, links: [{ text: 'E-mail', href: 'mailto:ji2nookdev@gmail.com' }] })],
        ['R13 width 30',                        r => ({ ...r, figure: { images: [{ src: 'assets/a.png', alt: 'x', width: 30 }] } })],
    ];

    describe('3. 허용', () => {
        for (const [name, change] of accepted) {
            test(name, () => {
                assert.doesNotThrow(() => new Project(change(valid())));
            });
        }
        test('R9 figure가 없으면 null (선택 필드)', () => {
            assert.equal(new Project(valid()).figure, null);
        });
    });


    // ========== 4. 상태 유지 ==========
    describe('4. 상태 유지', () => {
        test('만든 뒤 태그 목록은 바뀌지 않는다', () => {
            const p = new Project(valid());
            assert.throws(() => p.tags.push('Java'), TypeError);    // 거부되었는지 확인
            assert.deepEqual([...p.tags], ['Python']);              // 상태가 그대로인지 확인
        });

        test('원본 데이터를 나중에 바꿔도 Project는 영향을 받지 않는다', () => {
            const raw = valid();
            const p = new Project(raw);
            raw.tags.push('Java');
            assert.deepEqual([...p.tags], ['Python']);
        });
    });


    // ========== 5. 검색 테스트 ==========
    describe('5. 검색 테스트', () => {
        test('제목/Meta Line/태그/라벨/본문을 소문자로 모두 수집한다', () => {
            const text = new Project(valid()).searchText();
            for (const word of ['샘플', '특이사항', 'python', '개발 계기', '내용']) {
                assert.ok(text.includes(word), `"${word}" 없음`);
            }
        });

        test('본문 속 링크는 텍스트만 수집한다 (주소는 수집하지 않음)', () => {
            const p = new Project({ ...valid(), sections: [
                { label: 'A', type: 'list', content: [[{ text: 'TTS 지연', href: 'https://a.com/xyz' }, ' - 해결']] },
            ] });
            assert.ok(p.searchText().includes('tts 지연 - 해결'));
            assert.ok(!p.searchText().includes('a.com'));
        });
    });
});