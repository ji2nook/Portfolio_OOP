# 확인 사례 전체

[README](../README.md)를 보충하는 문서입니다. 자동 테스트는 `npm test`(69건: `project` 37 / `catalog` 8 / `active-section` 5 / `project-filter` 19)로 실행할 수 있으며, 수동 사례는 아래 절차를 통해 재현할 수 있습니다. 경계 및 예외 상황은 파일을 임시로 수정하여 점검한 뒤 복구했습니다.

## 확인 사례

| 번호 | 분류 | 입력 및 조건 | 결과 | 근거 |
|---|---|---|---|---|
| 1 | 정상 (유지) | 기존 JSON에 작성된 프로젝트 4건, 개선 전후의 `#project > article` outerHTML 비교 | 개선 전과 DOM이 동일함 | [dom-diff](evidence/dom-diff.png), [before](compare/before.txt) / [after](compare/after.txt) |
| 2 | 정상 (유지) | 360 / 768 / 1280px별 전체 화면 | 개선 전과 동일한 구조 | [screens](screens/) |
| 3 | 예외 | 첫 번째 프로젝트 `title`을 `"  "`로 설정 | 해당 프로젝트를 제외한 3건의 프로젝트만 출력, Console 경고 | [invalid-title](evidence/invalid-title.png) |
| 4 | 예외 | 같은 `id` 2건 | 두 번째 항목만 거부, 첫 번째 항목은 유지 (`index: 1` 거부) | `catalog.test.js` |
| 5 | 예외 | 규칙 R1 ~ R13 위반 (25가지) | 각 규칙의 `field`로 `ValidationError` 반환 | `project.test.js` "2. 거부", [캡처](evidence/test-result-project-1-rules.png) |
| 6-1 | 경계 | 인원 1명 / 0명 | 전자는 허용, 후자는 거부 | `project.test.js` "2. 거부" / "3. 허용", [캡처](evidence/test-result-project-1-rules.png) |
| 6-2 | 경계 | 시작일 = 종료일, 윤년 2월 29일 / 평년 2월 29일 | 전자는 허용, 후자는 거부 | `project.test.js` "2. 거부" / "3. 허용", [캡처](evidence/test-result-project-1-rules.png) |
| 6-3 | 경계 | `mailto:` / `javascript:`/`http` | 전자는 허용, 후자는 거부 | `project.test.js` "2. 거부" / "3. 허용", [캡처](evidence/test-result-project-1-rules.png) |
| 6-4 | 경계 | 이미지 크기 30 / 29 | 전자는 허용, 후자는 거부 | `project.test.js` "2. 거부" / "3. 허용", [캡처](evidence/test-result-project-1-rules.png) |
| 7 | 경계 | `projects.json`을 `[]`로 설정 | "표시할 프로젝트가 없습니다", FilterBar 없음 | `catalog.test.js` "빈 배열이면 빈 목록", [캡처](evidence/test-result-project-catalog.png) |
| 8 | 상태 유지 | `project.tags.push('Java')` / 원본 배열을 나중에 변경 | `TypeError` / `Project`는 그대로 유지 | `project.test.js` "4. 상태 유지", [캡처](evidence/test-result-project-1-rules.png) |
| 9 | 상태 유지 | `catalog.snapshot().pop()` | catalog는 그대로 유지 | `catalog.test.js`, [캡처](evidence/test-result-project-catalog.png) |
| 10 | 상태 유지 | `ActiveSection.activate('about')` (강조 대상에서 제외되어 등록되지 않은 id임) | `false`, 이전 강조 항목 유지 | `active-section.test.js` 규칙 S2, [캡처](evidence/test-result-active-section.png) |
| 11 | 정상 | Python 태그 선택 | Python을 사용한 프로젝트 2건 출력, "4개 중 2개", 번호 갱신, URL `?tag=Python` | [filter-python](evidence/filter-python.png) |
| 12 | 정상 | 조건 지우기 | 초기 설정대로 프로젝트 4건 출력, 검색창이 비워지고 태그 버튼 해제, URL의 `?` 제거 | 수동 절차를 통해 확인 |
| 13 | 경계 | 검색어 `ABC` | 해당 검색어가 포함된 프로젝트가 없으므로 0건 출력, 조건 지우기 버튼 활성화 | [filter-empty](evidence/filter-empty.png) |
| 14 | 상태 유지 | `ProjectFilter.toggleTag('Rust')` (목록에 없는 태그) | `false`, 이전에 선택했던 태그 유지 | `project-filter.test.js` 규칙 F1, [캡처](evidence/test-result-project-filter.png) |
| 15 | 정상 | `?q=tts&tag=Python` URL로 페이지 열기 | 태그 및 검색어 조건 적용 | [url-load](evidence/url-load.png) |
| 16 | 예외 | `?tag=Rust&tag=Linux` URL로 페이지 열기 | 'Rust' 태그는 버리고 경고, Linux만 적용, URL 정리 | [url-unknown](evidence/url-unknown.png), `project-filter.test.js` 규칙 U1, [캡처](evidence/test-result-project-filter.png) |
| 17 | 확장 | 대표 이미지 / 검색 및 필터 / URL 동기화 모듈을 더할 때 바뀐 각각의 파일 | 관련 파일만 수정됨 | [image-diff](evidence/image-diff.png), [filter-diff](evidence/filter-diff.png), [url-diff](evidence/url-diff.png) |
| 18 | 확장 | 새로운 프로젝트(태그 Python, Rust) 임시 추가 | 코드 수정 없이 번호 05, Rust 태그 버튼 자동 생성, 테스트 통과 | [new-project](evidence/new-project.png) |

### 수동 절차
- **A. 스크롤 강조**: Live Server(또는 배포된 페이지)로 열고 스크롤을 이동한다. Console에서 `document.querySelectorAll('.site-nav [aria-current]').length`가 항상 0 또는 1인지 확인한다.
- **B. 조건 해제**: 태그 버튼을 누르고 검색창에 키워드를 입력한 뒤 "조건 지우기"를 누른다. 프로젝트 4개, 텍스트 '4개 중 4개', 빈 검색창, 눌리지 않은 버튼, `?`가 없는 주소인지 확인한다.

규칙 목록은 [RULES.md](RULES.md)에 있습니다.