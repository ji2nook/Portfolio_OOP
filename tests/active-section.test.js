import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ActiveSection } from '../js/ui/ActiveSection.js';

const ids = ['skill', 'project', 'result', 'contact'];

describe('ActiveSection', () => {

    describe('규칙', () => {
        test('S1 다른 section을 켜면 이전 것은 자동으로 꺼진다', () => {
            const s = new ActiveSection(ids);
            s.activate('skill');
            s.activate('project');
            assert.equal(s.current, 'project');
        });

        test('S2 모르는 id는 거부하고 이전 상태를 유지한다', () => {
            const s = new ActiveSection(ids);
            s.activate('skill');
            assert.equal(s.activate('about'), false);   // 거부되었는지 확인
            assert.equal(s.current, 'skill');           // 상태가 그대로인지 확인
        });

        test('S3 clear 이후에는 아무것도 활성화되지 않는다', () => {
            const s = new ActiveSection(ids);
            s.activate('result');
            assert.equal(s.clear(), true);
            assert.equal(s.current, null);
        });
    });

    describe('생성 거부', () => {
        test('동일한 값으로 다시 바꾸면 변화 없음(false)', () => {
            const s = new ActiveSection(ids);
            s.activate('skill');
            assert.equal(s.activate('skill'), false);
        });

        test('id가 겹치면 생성이 거부된다', () => {
            assert.throws(() => new ActiveSection(['a', 'a']));
        });
    });
});