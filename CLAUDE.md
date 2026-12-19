# Portfolio — CLAUDE.md

> **에이전트는 먼저 [`README.md`](README.md)와 [`rules/portfolio-rules.md`](rules/portfolio-rules.md)를 읽을 것.**

## 한 줄 요약

Lydia Oh — 2026 Fall US UX 인턴용 포트폴리오. **현재 Vanilla HTML/CSS/JS 멀티 페이지**. Next.js는 로드맵.

## 오너 & 목표

- **오너:** Lydia Oh (Jung Eun) · ari@memecore.org
- **타겟:** Google, Meta UX intern
- **UI 언어:** English only

## 기술 스택 (현재)

| 역할 | 기술 |
|------|------|
| 마크업 | HTML5 |
| 스타일 | Vanilla CSS + CSS Variables (`styles.css`) |
| JS | `script.js` (GNB, reveal, 모바일 메뉴) |
| 폰트 | Manrope |

## 파일 구조

```
Portfolio/
├── README.md              ← 프로젝트 규칙 (최우선 요약)
├── CLAUDE.md              ← 이 파일
├── rules/portfolio-rules.md
├── index.html             ← Home
├── styles.css · script.js
├── work/ · about/ · lab/ · article/ · resume/
└── docs/
```

## GNB

- Lydia (home) · Work · Lab · Article · About · **`LinkedIn`** (hover 시 `Let's Talk!`) → LinkedIn (맨 오른쪽)
- 플로팅 pill bar · `styles.css` GNB 섹션

## Home (`index.html`) 섹션

| 순서 | 내용 |
|------|------|
| Hero | Locked headline (README §5) |
| Selected Work | **4** cards |
| Proof | `.story-strip` |
| Footer | 공통 |

**없음:** Referrals, Contact CTA, Hero LinkedIn

## Locked copy

- Hero: `Hi, I'm Lydia, a product designer who brings AI experiences to life by bridging design and engineering.`
- GNB CTA: `LinkedIn` (hover: `Let's Talk!`)

## 작업 지침

- 색상: CSS Variable만
- Work(케이스 스터디) 페이지: **Max width 1360px, 좌우 마진 40px** (콘텐츠 폭 1280px)
- 영상·애니메이션: 화질은 최대화, 용량은 최소화하기 위해 **WebP 또는 WebM**으로 한다 (GIF·MP4 원본은 변환해서 사용)
- `rules/portfolio-rules.md` 금지 규칙 준수
- 한 작업 = 한 파일(또는 GNB처럼 동일 패턴 일괄) 위주

## ⚠️ 절대 금지

> **사용자가 명시적으로 요청한 것만 변경할 것.**
> 요청 범위 밖의 디자인, 레이아웃, 기능, 텍스트, 색상, 애니메이션은 절대 임의로 수정하지 않는다.
> "더 나아 보일 것 같아서", "관련된 김에" 같은 이유로 추가 변경 금지.
> **내가 말하지 않은 건 함부로 바꾸지 말기.** 지정한 수치(패딩·간격·높이 등)는 정확히 그 값만 적용하고, `min-height` 등으로 임의 보정하지 않는다.

## Figma MCP 연동

- **Figma 데스크탑 앱 아님** — Web(브라우저) 기반 Figma MCP로 연동할 것
- Figma REST API 사용 시 rate limit(429) 주의 → 폴링으로 대기
- API Token은 사용자에게 요청 (Personal access tokens)

## 에이전트 문서

| 작업 | 파일 |
|------|------|
| 기능 | [docs/agents/feature-agent.md](docs/agents/feature-agent.md) |
| 콘텐츠 | [docs/agents/content-agent.md](docs/agents/content-agent.md) |
| 리뷰 | [docs/agents/review-agent.md](docs/agents/review-agent.md) |
