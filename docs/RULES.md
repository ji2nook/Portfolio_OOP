# 데이터 형식과 규칙

[README](../README.md)를 보충하는 문서입니다. 새 프로젝트는 `../data/project.json` Array의 끝에 추가합니다. 코드는 수정하지 않습니다. 아래 규칙을 지키지 않은 항목은 화면에서 제외되고, Console에 `[Portfolio] 제외된 프로젝트`와 이유가 출력됩니다. 프로젝트를 추가하고 `npm test`를 실행하면 실제 데이터 테스트를 통해 어긴 항목과 이유를 알려줍니다.

## 개별 프로젝트 형식

```json
{
    "id": "project-id",
    "title": "프로젝트 제목",
    "team": { "size": 1, "role": "팀 내 역할" },
    "period": { "start": "2026-12-01", "end": "2026-12-02" },
    "note": "Meta Line 끝에 추가되는 설명 (선택)",
    "tags": ["기술 태그 1", "기술 태그 2"],
    "figure": {
        "layout": "cols-2",
        "images": [{ "src": "assets/a.png", "alt": "이미지 설명", "width": 800, "height": 450 }],
        "caption": "캡션 (선택)"
    },
    "sections": [
        { "label": "개발 계기", "type": "text", "content": "한 문단으로 구성된 개발 계기" },
        { "label": "트러블슈팅", "type": "list", "content": [
            "트러블슈팅 내용",
            [{ "text": "링크를 표시할 텍스트", "href": "https://github.com/..." }, " - 트러블슈팅 세부 설명"]
        ]}
    ],
    "links": [{ "text": "GitHub", "href": "https://github.com/..." }]
}
```

- 선택 항목: `team.role`, `note`, `figure`(내부의 `layout`, `width`/`height`, `caption` 각각 별도)
- 새로운 태그의 색상: 등록되지 않은 태그는 회색 점으로 통일하여 표시된다. 색상을 정하려면 `js/views/tagColors.js`에 한 줄을 추가하고 `style.css`에서 색상을 정한다.

## 규칙

| 구분 | 규칙 | 담당하는 곳 |
|---|---|---|
| R1 | `id`: 비어 있지 않고, 영문 소문자/숫자/'-'만 허용한다 | `Project` |
| R2 | `title`: 공백만으로 이루어지거나 비어 있지 않아야 한다 | `Project` |
| R3 | `team.size`: 1 이상의 정수여야 한다 | `Project` |
| R4 | `period`: `YYYY-MM-DD` 형식으로 작성되어야 한다 | `Project` |
| R4 | `period`: 실제로 존재하는 날짜여야 한다 | `Project` |
| R4 | `period`: 종료일은 시작일보다 늦거나 같은 날짜여야 한다 | `Project` |
| R5 | `tags`: 하나의 프로젝트마다 한 개 이상 존재해야 한다 | `Project` |
| R5 | `tags`: 하나의 프로젝트 안에서 대소문자 상관없이 중복이 없어야 한다 | `Project` |
| R6 | `sections`: 하나의 프로젝트마다 한 개 이상 존재해야 한다 | `Project` |
| R6 | `sections`: 하나의 프로젝트 안에서 중복되는 라벨이 없어야 한다 | `Project` |
| R6 | `sections`: `type`은 `text` 또는 `list`여야 하며, list는 비어 있지 않아야 한다 | `Project` |
| R7 | 모든 링크의 `href`: `https://` 또는 `mailto:`로 시작해야 한다 | `Project` |
| R8 | `links`: 하나의 프로젝트마다 한 개 이상 존재해야 한다 | `Project` |
| R9 | `images`: `figure`가 있다면 한 개 이상 존재해야 한다 | `Project` |
| R10 | `alt`: `images`가 있다면 비어 있지 않아야 한다 | `Project` |
| R11 | `src`: `assets/`로 시작해야 하며, `..`은 포함하지 않아야 한다 | `Project` |
| R12 | `layout`: `cols-2`, `phones`, 또는 없어야 한다 | `Project` |
| R13 | `width`/`height`: 30 이상의 정수로 설정해야 한다 | `Project` |
| S1 | 상단 메뉴 바에서 강조되는 메뉴는 항상 0개 또는 1개이다 | `ActiveSection` |
| S2 | 등록되지 않은 섹션 id는 거부하고 이전 상태를 유지한다 | `ActiveSection` |
| S3 | 페이지 최상단(About)에서는 강조되지 않는다 | `ScrollSpy` |
| S4 | 페이지 최하단에 닿으면 Contact를 강조한다 | `ScrollSpy` |
| F1 | 목록에 없는 태그에 대한 필터링은 거부하고 이전 조건을 유지한다 | `ProjectFilter.toggleTag()` |
| F2 | 검색어는 앞뒤 공백을 지우고 대소문자를 무시하며, 여러 단어는 모두 포함해야 일치한다고 판단한다 | `setQuery()`, `matches()` |
| F3 | 여러 태그를 선택한 경우나 검색어와 태그 둘 다 입력한 경우, 해당 조건을 모두 만족한 프로젝트만 출력한다 | `matches()` |
| F4 | 조건이 설정되지 않은 경우, 모든 프로젝트를 출력한다 | `matches()` |
| F5 | 태그는 대소문자를 무시하고 목록의 이름으로 저장한다 | `#canonical()` |
| U1 | URL의 알 수 없는 태그는 버린 뒤 Console에서 경고를 출력하고, 나머지 조건만 적용한다 | `load()`, `FilterBar` |
| U2 | URL에 동일한 태그가 여러 번 와도 한 번만 적용한다 | `load()` |
| U3 | 조건이 없으면 URL의 `?`도 제거한다 | `toSearchParams()` |
| U4 | 태그는 목록 순서로 작성되며, 같은 조건이면 항상 같은 주소로 작성된다 | `toSearchParams()` |
| U5 | `history.replaceState`로 뒤로 가기 기록은 누적하지 않고, 해시는 유지한다 | `FilterBar` |