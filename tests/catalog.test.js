import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ProjectCatalog } from '../js/models/ProjectCatalog.js';
import { ValidationError } from '../js/models/ValidationError.js';

const raw = (id, title = '제목') => ({
    id,
    title,
    team: { size: 1 },
    period: { start: '2026-01-01', end: '2026-01-02' },
    tags: ['Python'],
    sections: [{ label: 'A', type: 'text', content: 'x' }],
    links: [{ text: 'GitHub', href: 'https://github.com/ji2nook' }],
});

describe('ProjectCatalog', () => {

    describe('실제 데이터', () => {
        test('projects.json의 모든 항목이 규칙을 통과한다', () => {
            const data = JSON.parse(readFileSync(new URL('../data/projects.json', import.meta.url), 'utf8'));
            assert.ok(data.length > 0, 'projects.json이 비어 있음');
            const catalog = ProjectCatalog.fromRaw(data);
            assert.deepEqual(catalog.rejections(), []);         // 실패 시 어느 항목의 무엇이 틀린 것인지 출력
            assert.equal(catalog.snapshot().length, data.length);
        });
    });

    describe('잘못된 항목 처리', () => {
        test('잘못된 항목 1건만 빠지고 나머지는 남긴다', () => {
            const catalog = ProjectCatalog.fromRaw([raw('a'), raw('b', '  '), raw('c')]);
            assert.deepEqual(catalog.snapshot().map(p => p.id), ['a', 'c']);
            assert.equal(catalog.rejections().length, 1);
            assert.equal(catalog.rejections()[0].id, 'b');
        });

        test('id가 겹치면 두 번째 항목이 거부된다', () => {
            const catalog = ProjectCatalog.fromRaw([raw('a', '1'), raw('a', '2')]);
            assert.deepEqual(catalog.snapshot().map(p => p.title), ['1']);
            assert.equal(catalog.rejections().length, 1);
            assert.equal(catalog.rejections()[0].index, 1);
        });

        test('빈 Array면 빈 목록', () => {
            assert.equal(ProjectCatalog.fromRaw([]).snapshot().length, 0);
        });

        test('최상위가 Array가 아니면 거부', () => {
            assert.throws(() => ProjectCatalog.fromRaw({}), ValidationError);
        });
    });

    describe('상태 유지', () => {
        test('외부에서 목록을 바꿔도 catalog는 유지된다', () => {
            const catalog = ProjectCatalog.fromRaw([raw('a')]);
            catalog.snapshot().pop();
            assert.equal(catalog.snapshot().length, 1);
        });
    });

    describe('태그 목록', () => {
        test('모든 태그를 처음 나온 순서로 한 번씩, 대소문자만 다르면 처음 기록한 대로', () => {
            const catalog = ProjectCatalog.fromRaw([
                { ...raw('a'), tags: ['Python', 'Linux'] },
                { ...raw('b'), tags: ['python', 'Godot'] },
            ]);
            assert.deepEqual(catalog.allTags(), ['Python', 'Linux', 'Godot']);
        });

        test('수집한 목록을 바꿔도 다음 결과는 그대로 유지된다', () => {
            const catalog = ProjectCatalog.fromRaw([raw('a')]);
            catalog.allTags().push('Java');
            assert.deepEqual(catalog.allTags(), ['Python']);
        });
    });
});