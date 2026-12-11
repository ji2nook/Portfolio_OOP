import {describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { Project } from '../js/models/Project.js';
import { ProjectFilter } from '../js/ui/ProjectFilter.js';

/** 태그와 본문만 다른 프로젝트를 생성 **/
const project = (id, tags, content = '내용') => new Project({
    id, title: id,
    team: { size: 1 },
    period: { start: '2026-01-01', end: '2026-01-02' },
    tags,
    sections: [{ label: '설명', type: 'text', content }],
    links: [{ text: 'GitHub', href: 'https://github.com/ji2nook' }],
});

const TAGS = ['Python', 'Linux', 'Godot'];
const streaming = project('streaming', ['Python'], 'LLM과 TTS 적응형 스트리밍');
const mesh = project('mesh', ['Python', 'Linux'], '메시 네트워크 신뢰성');
const godot = project('godot', ['Godot'], 'AI NPC 기억');
const all = [streaming, mesh, godot];
const ids = filter => all.filter(p => filter.matches(p)).map(p => p.id);

describe('ProjectFilter', () => {

    describe('규칙', () => {
        test('F1 목록에 없는 태그는 거부하고 조건을 유지한다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Python');
            assert.equal(f.toggleTag('Rust'), false);      // 거부되었는지 확인
            assert.deepEqual([...f.tags], ['Python']);      // 상태가 그대로인지 확인
        });

        test('F2 검색어는 앞뒤 공백을 지우고 대소문자를 무시한다', () => {
            const f = new ProjectFilter(TAGS);
            f.setQuery('  tts  ');
            assert.equal(f.query, 'tts');
            assert.deepEqual(ids(f), ['streaming']);
        });

        test('F2 여러 단어는 모두 포함해야 한다', () => {
            const f = new ProjectFilter(TAGS);
            f.setQuery('python 메시');
            assert.deepEqual(ids(f), ['mesh']);
        });

        test('F3 여러 태그 선택 시 모두 만족하는 프로젝트만 보여준다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Python');
            assert.deepEqual(ids(f), ['streaming', 'mesh']);
            f.toggleTag('Linux');
            assert.deepEqual(ids(f), ['mesh']);
        });

        test('F3 태그와 검색어를 함께 쓰면 둘 다 만족해야 한다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Python');
            f.setQuery('스트리밍');
            assert.deepEqual(ids(f), ['streaming']);
        });

        test('F4 조건이 없으면 전부 일치하는 것으로 처리한다', () => {
            assert.deepEqual(ids(new ProjectFilter(TAGS)), ['streaming', 'mesh', 'godot']);
        });

        test('F5 태그는 대소문자를 무시하고 목록의 이름으로 저장된다', () => {
            const f = new ProjectFilter(TAGS);
            assert.equal(f.toggleTag('python'), true);
            assert.deepEqual([...f.tags], ['Python']);
        });
    });

    describe('변화 없음과 해제', () => {
        test('동일한 검색어로 다시 검색하면 변화 없음(false)', () => {
            const f = new ProjectFilter(TAGS);
            f.setQuery('tts');
            assert.equal(f.setQuery('tts    '), false);
        });

        test('같은 태그를 두 번 누르면 선택 해제', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Godot');
            f.toggleTag('Godot');
            assert.equal(f.isEmpty, true);
        });

        test('clear는 조건을 비우고, 이미 비어 있으면 false를 반환', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Linux');
            f.setQuery('메시');
            assert.equal(f.clear(), true);
            assert.equal(f.isEmpty, true);
            assert.equal(f.clear(), false);
        });
    });

    describe('생성 거부와 상태 유지', () => {
        test('대소문자만 다른 태그가 겹치면 생성을 거부한다', () => {
            assert.throws(() => new ProjectFilter(['Python', 'python']));
        });

        test('선택 목록은 태그 목록 순서이고, 외부에서 변경이 불가능하다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Godot');
            f.toggleTag('Python');
            assert.deepEqual([...f.tags], ['Python', 'Godot']);     // 선택한 순서가 아닌 목록 순서
            assert.throws(() => f.tags.push('Linux'), TypeError);   // 거부되었는지 확인
            assert.deepEqual([...f.tags], ['Python', 'Godot']);     // 상태를 유지하는지 확인
        });
    });

    describe('URL', () => {
        const params = text => new URLSearchParams(text);

        test('U3 조건이 없으면 빈 문자열', () => {
            assert.equal(new ProjectFilter(TAGS).toSearchParams().toString(), '');
        });

        test('U4 태그는 누른 순서와 상관없이 목록 순서로 추가된다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Linux');
            f.toggleTag('Python');
            f.setQuery('메시');
            assert.equal(f.toSearchParams().toString(), 'q=%EB%A9%94%EC%8B%9C&tag=Python&tag=Linux');
        });

        test('주소에서 읽은 조건이 그대로 적용된다', () => {
            const f = new ProjectFilter(TAGS);
            assert.deepEqual(f.load(params('?q=tts&tag=python')), []);
            assert.equal(f.query, 'tts');
            assert.deepEqual([...f.tags], ['Python']);
            assert.deepEqual(ids(f), ['streaming']);
        });

        test('U1 모르는 태그는 버리고 이름을 반환하며, 나머지 조건은 그대로 적용한다', () => {
            const f = new ProjectFilter(TAGS);
            assert.deepEqual(f.load(params('tag=Rust&tag=Linux')), ['Rust']);
            assert.deepEqual([...f.tags], ['Linux']);
        });

        test('U2 같은 태그가 여러 번 입력되어도 한 번만 적용한다', () => {
            const f = new ProjectFilter(TAGS);
            f.load(params('tag=Python&tag=PYTHON'));
            assert.deepEqual([...f.tags], ['Python']);
        });

        test('load는 이전 조건을 덮어쓴다', () => {
            const f = new ProjectFilter(TAGS);
            f.toggleTag('Godot');
            f.setQuery('기억');
            f.load(params(''));
            assert.equal(f.isEmpty, true);
        });

        test('공백이 있는 태그도 쓰고 읽으면 같은 조건이다(왕복)', () => {
            const tags = ['Raspberry Pi', 'llama.cpp'];
            const a = new ProjectFilter(tags);
            a.toggleTag('Raspberry Pi');
            a.toggleTag('llama.cpp');
            a.setQuery('재난 상황');
            const b = new ProjectFilter(tags);
            b.load(params(a.toSearchParams().toString()));
            assert.equal(b.toSearchParams().toString(), a.toSearchParams().toString());
        });
    });
});