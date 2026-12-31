<div align="center">

<a href="https://shamp.kr">
  <img src="assets/icon/logo.svg" alt="Shamp Blog 로고" width="96" height="96">
</a>

# Shamp Blog

**만들고, 느끼고, 남겨 두는 노트**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Deploy](https://img.shields.io/github/actions/workflow/status/Shamp07/shamp-blog/deploy.yml?branch=master&style=flat-square&label=deploy)](https://github.com/Shamp07/shamp-blog/actions/workflows/deploy.yml)
[![License](https://img.shields.io/github/license/Shamp07/shamp-blog?style=flat-square)](LICENSE)

[**블로그 보러 가기 →**](https://shamp.kr)

[버그 신고](https://github.com/Shamp07/shamp-blog/issues) · [기능 요청](https://github.com/Shamp07/shamp-blog/issues)

</div>

## 소개

끊임없이 무언가를 만들어 내는 사람이 되고 싶어서, 그 자취를 남기려고 다시 살려 낸 블로그입니다. 만드는 과정과 그때의 감정, 그리고 결과를 담는 제 노트 입니다.

- 아직 그런 사람은 아닙니다. 되어 가는 중이라고 우기려면 증거가 필요해서 기록합니다.
- 남을 돕겠다는 거창한 뜻은 없습니다. 제일 열심히 읽을 독자는 아마 몇 달 뒤의 저입니다.
- 결과가 늘 좋지는 않습니다. 망한 것도 자취라서 같이 적어 둡니다.
- 처음에는 한 줄 한 줄 손으로 짠 블로그인데, 지금은 AI가 함께 다듬고 있습니다. 솔직히 저보다 손이 훨씬 빠릅니다.

## 주요 기능

| | |
| --- | --- |
| **읽기** | 무한 스크롤 목록, 목차, 읽는 시간, 조회수(같은 방문자는 24시간에 한 번), 이전·다음 글, 코드 하이라이팅, 반응형 레이아웃 |
| **쓰기** | [GFM](https://github.github.com/gfm/)을 지원하는 마크다운 에디터, 나란히 보는 실시간 미리 보기, 임시 저장 |
| **AI 다듬기** | 발행하면 Claude가 맞춤법과 가독성을 다듬은 글을 따로 저장, 원문과 바꿔 보기 |
| **이미지** | 프리사인 URL로 브라우저에서 S3에 직접 업로드, 안 쓰는 이미지 한 번에 정리 |
| **계정** | 이메일 인증 가입, JWT 쿠키 로그인, scrypt 비밀번호 해시, 관리자 권한 분리 |

## 기술 스택

| 영역 | 사용 기술 |
| --- | --- |
| 프론트엔드 | Next.js (Pages Router), React, TypeScript, TanStack Query, MobX, Emotion, MUI |
| 에디터·뷰어 | md-editor-rt, CodeMirror, react-markdown |
| 백엔드 | Next.js API Routes, DynamoDB, S3, CloudFront, Nodemailer |
| AI | Claude (Amazon Bedrock 또는 Claude API) |
| 배포 | Vercel, GitHub Actions |
| 코드 품질 | Oxlint, oxfmt |

## 구조

```mermaid
flowchart LR
    B([브라우저])
    V["Vercel<br/>Next.js"]
    D[("DynamoDB")]
    S[("S3")]
    C["CloudFront<br/>img.shamp.kr"]
    L["Claude"]

    B -->|페이지·API| V
    V -->|글·사용자| D
    V -->|발행한 글 다듬기| L
    V -.->|업로드 URL 발급| B
    B -->|이미지 업로드| S
    B -->|이미지 조회| C
    C --> S
```

Vercel에서는 액세스 키 없이 OIDC로 IAM Role을 받아 AWS에 접근합니다. `master`에 푸시하면 GitHub Actions가 타입, 린트, 포맷을 검사한 뒤 배포합니다.

<details>
<summary><b>폴더 구조</b></summary>

```text
├── pages/          라우트와 API
├── components/     화면 컴포넌트 (atoms: 공용 컴포넌트)
├── hooks/          데이터 패칭과 화면 로직
├── stores/         MobX 스토어 (팝업, 메뉴)
├── database/       DynamoDB 접근
├── middleware/     API 인증, CORS
├── utilities/      공용 함수
├── constants/      색상, 스타일, 테이블 이름
├── types/          공용 타입
├── public/badge/   Shamp Project 공용 뱃지
└── server.js       로컬 HTTPS 개발 서버
```

</details>

## 시작하기

> [!NOTE]
> DynamoDB, S3, SMTP에 연결해야 모든 기능이 동작합니다. 외부에서 바로 실행할 수 있는 로컬 환경은 아직 준비 중입니다.

**준비물:** [nvm](https://github.com/nvm-sh/nvm), [mkcert](https://github.com/FiloSottile/mkcert), AWS 프로필

**1. 클론하고 패키지를 설치합니다.**

```sh
git clone https://github.com/Shamp07/shamp-blog.git
cd shamp-blog
nvm install
npm ci
```

**2. 로컬 도메인과 인증서를 준비합니다.** 개발 서버는 `https://dev.shamp.kr`로 뜹니다.

```sh
echo "127.0.0.1 dev.shamp.kr" | sudo tee -a /etc/hosts
mkcert -install
npm run cert
```

**3. `.env.local`을 만듭니다.** 공개해도 되는 값은 이미 `.env`, `.env.development`에 있습니다.

```dotenv
AWS_PROFILE=   # 로컬에서 사용할 AWS 프로필
S3_BUCKET=     # 이미지를 올릴 버킷
JWT_SECRET=    # 로그인 토큰 서명 키
SMTP_USER=     # 인증 메일을 보낼 계정
SMTP_PASS=     # 메일 계정 비밀번호
ANTHROPIC_API_KEY=  # 선택. 비워 두면 AWS 프로필로 Bedrock을 호출
```

**4. 실행합니다.**

```sh
npm run dev
```

<details>
<summary><b>명령어 모음</b></summary>

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | HTTPS 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run check` | 타입, 린트, 포맷 전체 검사 |
| `npm run lint:fix` | 린트 자동 수정 |
| `npm run format` | 코드 포맷 |
| `npm run cert` | 로컬 인증서 발급 |

</details>

## Shamp Project 뱃지

Shamp Project 제품들이 함께 쓰는 뱃지입니다. 누르면 그해의 프로젝트 목록과 블로그, GitHub 링크가 열립니다. 프레임워크와 상관없이 두 줄이면 붙습니다.

```html
<script type="module" src="https://shamp.kr/badge/shamp-badge.js"></script>
<shamp-badge project="프로젝트-id"></shamp-badge>
```

새 프로젝트는 `public/badge/projects.json`에 한 번만 추가하면 모든 제품의 목록에 나타납니다. `status`에 `live`를 적으면 "운영 중", `building`을 적으면 "작업 중" 표시가 붙습니다.

크기, 글꼴, 목록과 티켓의 모양은 모든 제품에서 같습니다. 색만 제품의 주 색상 하나를 넘기며, 마크, 연도, 목록, 티켓이 모두 이 색에서 나옵니다. 마크와 티켓 위에 흰 그림과 글자가 올라가므로 진한 색이어야 합니다.

```css
shamp-badge {
  --shamp-badge-primary: #1976d2;
}
```

마크는 해마다 같은 물결 12개 틀(열두 달, 십이지) 안에 그해의 띠 동물을 넣은 것입니다. 새해에는 `shamp-badge.js`의 `ANIMALS`에 그해 동물을 더합니다. 2027년(양) 원본은 `public/badge/2027.svg`입니다.

### 출시 알림

`launchedAt`에 출시한 날(`2026-12-30`)을 적으면 30일 동안 모든 제품의 뱃지에 빨간 숫자와 티켓이 뜹니다. 티켓에는 `icon`과 `launchMessage`가 들어갑니다. 목록을 열거나 그 프로젝트에 들어가면 확인한 것으로 보고, 티켓만 닫으면 숫자는 남습니다.

확인한 기록은 `.shamp.kr` 공용 쿠키(`shamp_badge_seen`, `shamp_badge_closed`)에 프로젝트 id로만 남깁니다. 그래서 `*.shamp.kr`에 있는 제품끼리는 같은 브라우저에서 숫자가 같고, 다른 도메인이나 다른 기기와는 이어지지 않습니다.

## 로드맵

- [x] CI/CD 구축
- [x] S3, CloudFront 이미지 배포
- [ ] 영어 지원

## 기여하기

오타 수정부터 기능 제안까지 모두 환영합니다. 제안은 [이슈](https://github.com/Shamp07/shamp-blog/issues)로 남겨 주시고, 코드를 고쳤다면 포크한 뒤 풀 리퀘스트를 보내 주세요.

- 브랜치: `feat/something`, `fix/something`
- 커밋: [Conventional Commits](https://www.conventionalcommits.org/ko/v1.0.0/) 형식
- 풀 리퀘스트를 보내기 전에 `npm run check` 실행

## 라이선스와 연락처

[MIT 라이선스](LICENSE)로 배포합니다. 문의는 [blog.shamp@gmail.com](mailto:blog.shamp@gmail.com)으로 보내 주세요.
