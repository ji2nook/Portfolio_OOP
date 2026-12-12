# 객체지향 프로그래밍을 활용한 포트폴리오 개선

- 배포: https://ji2nook.github.io/Portfolio_OOP/
- 개선 전: [before-oop...main](https://github.com/ji2nook/Portfolio_OOP/compare/before-oop...main) (1차 제출본 `v1-submitted`에서 About 디자인만 변경)
- 기능별 비교: [콘텐츠 관리](https://github.com/ji2nook/Portfolio_OOP/compare/before-oop...before-ext) / [대표 이미지](https://github.com/ji2nook/Portfolio_OOP/compare/before-ext...after-image) / [검색/필터 기능](https://github.com/ji2nook/Portfolio_OOP/compare/after-image...after-filter) / [URL 동기화](https://github.com/ji2nook/Portfolio_OOP/compare/after-filter...after-url)
- 데이터 형식과 규칙: [RULES.md](docs/RULES.md)
- 동작 확인: [VERIFICATION.md](docs/VERIFICATION.md)

## 실행 방법
- 프로젝트 추가: `data/projects.json`의 Array에 프로젝트 항목을 추가할 수 있습니다. 코드를 수정하지 않아도 페이지가 자동으로 구성됩니다.
    - 필수 항목: `id`, `title`, `team.size`, `period`, `tags`, `sections`, `links` / 선택 항목: `note`, `team.role`, `figure`
    - 주요 규칙: 자세한 데이터 형식과 규칙은 [RULES.md](docs/RULES.md)에서 확인할 수 있습니다.
- 페이지 구성 확인: Live Server로 `index.html`를 열어서 수정한 항목을 페이지에서 확인할 수 있습니다.
- 테스트: 터미널에 `npm test`를 입력합니다(Node.js 22 이상 필요).

## 1. 어떤 기능을 왜 개선했는가?
- **A. 프로젝트 콘텐츠 관리**: 이전에는 HTML에 동일한 구조의 `article`을 각각 직접 작성해야 했고, CSS 클래스가 여러 곳에 흩어져 있었습니다. 프로젝트를 추가/수정하려면 블록에 직접 관여해야 했기 때문에 `index.html` 코드가 복잡해지고 오류가 발생하기 쉬웠습니다. JSON 파일에 프로젝트를 추가하면 화면 구성은 유지하면서 검증을 통과한 항목만 화면에 표시하도록 했습니다.
- **B. 검색 및 태그 필터**: 기존에는 각 프로젝트를 일렬로 나열하여 제시하는 형태였습니다. 각 프로젝트마다 기술 태그, 활용 기술이 기재되어 있긴 했지만, 특정 기술을 활용한 프로젝트만 모아서 보기에는 불편했습니다. 기술 태그나 관련 키워드를 바탕으로 검색하여 프로젝트를 필터링하여 볼 수 있는 기능을 추가했습니다.
- **C. 화면 상태 및 구성**: 필터 기능과 함께, 현재 섹션 위치를 표시하는 기능(ScrollSpy)을 추가하여 페이지를 동적으로 구성했습니다. 그리고 프로젝트의 대표 이미지를 추가할 수 있도록 개선하였습니다. 정적이었던 페이지를 직관적으로 이해할 수 있도록 시각적 구성을 추가하였습니다.

## 2. 주요 객체는 각각 무엇을 담당하고 어떻게 협력하는가?
역할에 따라 객체의 종류를 크게 4가지로 나눌 수 있습니다.

#### **A. 규칙 (Model)**
| 객체 | 담당 |
|---|---|
| `Project` | 프로젝트 한 건의 데이터를 생성자에서 모두 검사하고, 통과한 경우에만 생성한다. 생성한 이후에는 바꿀 수 없으며, Meta Line과 검색용 텍스트를 데이터로 생성한다. |
| `ProjectCatalog` | 프로젝트 여러 건 사이의 규칙(id 중복 금지 등)을 지키고, 잘못된 항목은 이유와 함께 기록한 뒤 거부하고 나머지는 계속 받는다. 필터에 쓸 태그 목록을 생성한다. |

#### **B. 표시 (View)**
| 객체 | 담당 |
|---|---|
| `ProjectView` | 검증된 `Project`를 기존 형태와 같은 구조의 카드 DOM으로 생성한다. 태그 고유 색상은 tagColors에서 결정한다. |

#### **C. 조율**
| 객체 | 담당 |
|---|---|
| `Portfolio` | JSON 불러오기 -> 검증 -> 생성을 순서대로 수행한다. 파일이 없거나 표시할 프로젝트가 없으면 안내 문구를 출력한다. |

#### **D. 화면 상태 (UI)**
| 객체 | 담당 |
|---|---|
| `ScrollSpy` | 스크롤 위치를 관측하여 ActiveSection에게 알리고, 그 결과를 상단 메뉴 바의 `aria-current`로 표시한다. |
| `ProjectFilter` | 프로젝트가 검색어/태그 조건에 부합하는지 판단한다. 목록에 없는 태그는 거부하고, 조건을 URL 값으로 바꾸거나 URL 값을 다시 조건으로 읽어들인다. |
| `FilterBar` | 검색창과 태그 버튼을 생성하고, 입력을 ProjectFilter에 전달한 뒤 그 결과로 카드를 숨기거나 보이며 URL을 갱신한다. |

#### 협력 흐름
- **표시**: `Portfolio`가 JSON을 `ProjectCatalog`에 넘기고, Catalog는 항목마다 `new Project()`로 검사합니다. 실패하면 이유를 기록한 뒤 건너뛰고, 통과한 `Project`만 `ProjectView`가 카드로 생성합니다.
- **필터**: `FilterBar`가 입력을 `ProjectFilter`에 전달하고, 조건이 바뀌어 `true`를 받으면 `matches()` 결과로 카드를 숨기거나 보이고 URL을 갱신합니다.
- **강조**: `ScrollSpy`가 보이는 섹션을 `ActiveSection`에 알리고, `true`를 받으면 메뉴의 `aria-current`를 바꿉니다.

규칙은 Model과 상태 객체(`ProjectFilter`, `ActiveSection`)가 판단하고, 화면 객체는 그 결과에 따라 DOM만 바꿉니다.


## 3. 어떤 객체지향 개념을 어디에 적용했는가?
- **캡슐화(Encapsulation)**: 객체의 상태는 그 객체의 method로만 바뀝니다.
    - 모든 필드를 `#`(private)로 두어, 외부에서는 getter로 읽기만 가능합니다.
    - 내보내는 Array도 상태를 유지합니다. `project.tags`는 `Object.freeze`로 고정하여 `push()`하면 `TypeError`를 발생시키고, `catalog.snapshot()`과 `allTags()`는 복사본을 반환하여 원래 목록은 그대로 유지됩니다.
- **검증은 상태가 만들어지거나 바뀌는 곳에서 수행**: 상태를 바꾸는 method가 규칙을 검사합니다.
    - `Project` 생성자는 모든 값을 먼저 검사하여 local 변수에 받은 뒤, 마지막에 한꺼번에 field에 대입합니다. 중간에 하나라도 검사에 실패하면 객체가 생성되지 않습니다. 이는 주소 값을 읽는 `ProjectFilter.load()`에도 동일하게 적용됩니다.
    - 상태를 바꾸는 `ActiveSection.activate()`와 `ProjectFilter.toggleTag()`는 method 안에서 요청을 검사합니다. 바뀌었다면 `true`, 거부했거나 바뀐 사항이 없으면 `false`를 반환하고, `true`일 때만 화면을 다시 구성합니다.
- **상속(Inheritance)**: `ValidationError`만 `Error`를 상속하여 데이터 오류와 코드 버그를 `instanceof`로 구분합니다. 섹션의 유형은 'text'와 'list' 두 종류뿐이기 때문에 상속 대신 Renderer 표로 처리했습니다.

## 4. 실제로 어떤 동작을 확인했는가?
69건의 테스트를 진행하였고([결과](docs/evidence/test-summary.png)), 페이지를 수동으로 실행하며 확인했습니다. 전체 동작 확인은 [VERIFICATION.md](docs/VERIFICATION.md)에서 확인할 수 있습니다.

| 분류 | 입력 및 조건 | 결과 | 근거 |
|---|---|---|---|
| 정상(유지) | 기존 JSON의 프로젝트 4건 | 개선 전과 DOM 동일 | [dom-diff](docs/evidence/dom-diff.png) |
| 정상 | 'Python' 태그 선택 이후 '조건 지우기' | 2건 출력 이후 4건 전체 출력, URL의 `?` 제거 | [filter-python](docs/evidence/filter-python.png) |
| 예외 | 첫 프로젝트 `title`을 `"  "`로 설정 | 해당 항목만 제외하고 3건 출력, Console 경고 | [invalid-title](docs/evidence/invalid-title.png) |
| 경계 | 인원 0명 / 평년 2월 29일 / 이미지 크기 29 | `ValidationError`로 거부 (1명 / 윤년 / 30은 허용) | `project.test.js` |
| 경계 | 검색어 `ABC` | 0건 출력, '조건 지우기' 활성화 | [filter-empty](docs/evidence/filter-empty.png) |
| 상태 유지 | `toggleTag('Rust')` (존재하지 않는 태그 'Rust') / `project.tags.push()` | `false` / `TypeError`, 이전 상태 유지 | `project-filter.test.js`, `project.test.js` |
| 확장 | 새로운 프로젝트 추가(새 태그 Rust 포함) | 코드 수정 없이 프로젝트 섹션, Rust 태그 버튼 자동 생성 | [new-project](docs/evidence/new-project.png) |

## 5. 다른 방법과 비교한 이점·비용·한계는 무엇인가?

| 비교 방법 | 해당 방법의 이점 | 현재 방식의 이점 | 현재 방식의 비용
|---|---|---|---|
| HTML에 직접 작성 (기존 방식) | 파일 구조가 단순하고 서버 없이도 페이지가 열리며, JS 없이도 볼 수 있음 | 프로젝트를 JSON에서 쉽게 추가할 수 있음, 잘못된 데이터는 페이지 구성 이전에 방지하고 관리 | 로컬에서 페이지를 볼 때도 서버(Live Server) 필요 |
| Python 등으로 HTML 생성 (페이지 생성 과정 개선) | 결과가 정적 HTML이라 JS 없이도 볼 수 있고, 검색 노출에 유리함, 빌드할 때 검증이 완료되기 때문에 페이지 방문자에게 오류가 노출되지 않음 | 데이터 수정 후 push하면 즉시 적용됨, 필터와 ScrollSpy 등 페이지 방문자가 조작하는 상태를 동일한 언어로 처리 가능 | 방문자의 브라우저에서 검증이 수행됨, 잘못된 항목은 화면에서 조용히 빠지기 때문에 Console이나 `npm test`로 확인 필요 |

#### 기타 한계
- JS가 꺼져 있거나 projects.json을 읽지 못하면 프로젝트 전체가 보이지 않습니다. GitHub 페이지를 안내하도록 대비해 두었습니다.
- URL은 `replaceState`로 변경됩니다. 필터를 수정할 때마다 기록이 쌓이지 않는 대신, 뒤로 가기를 통해 필터를 되돌릴 수는 없습니다.
- 현재 기준 13개의 태그 중 두 프로젝트 이상에 쓰인 것은 Python 뿐이고, 태그 종류 자체도 많아서 필터링 기능의 필요성에 비해 화면에서 차지하는 비중이 큽니다. 추후에 `ProjectFilter`는 유지하되 `FilterBar`를 수정하여 Project 섹션 상단의 Skill 섹션을 활용하여 필터 기능을 개선할 계획입니다.
- Skill 섹션과 Result 섹션은 내용 변경이 활발하지 않아 HTML에 그대로 두었습니다. 두 섹션에 대한 데이터 검증이 적용되지 않습니다.