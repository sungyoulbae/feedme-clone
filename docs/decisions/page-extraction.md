# 웹 페이지 본문 추출

## Decisions

- 웹 페이지 본문 추출은 defuddle 라이브러리로 합니다. Node 쪽에서는 `defuddle/node`에 linkedom으로 만든 DOM을 넘기고 `markdown: true`로 Markdown을 받습니다.
- 대상 페이지의 HTML은 사용자 브라우저가 아니라 서버에서 받아 옵니다.
- 대상 사이트가 오류 상태(4xx/5xx)로 응답하거나 HTML이 아닌 응답을 주면 변환하지 않고 "가져올 수 없음"으로 처리합니다.
- 추출된 본문이 비면 "본문 없음"으로 처리하고, 빈 결과를 성공으로 내보내지 않습니다.

## Boundaries

- 서버가 받은 HTML만 변환합니다. 로그인이 필요한 페이지나 스크립트로만 내용을 그리는 페이지(SPA)를 헤드리스 브라우저로 렌더링하는 일은 이 결정에 들어 있지 않습니다.
- defuddle 호스팅 API(`defuddle.md/<url>`)는 쓰지 않습니다. 라이브러리로 충분하고, 호스팅 API는 유료 요청 블록과 API 키가 필요합니다.

## Why

defuddle은 제품을 정할 때 사용자가 필수로 지정했습니다. 브라우저에서는 다른 출처의 HTML을 CORS 때문에 읽을 수 없어서, 가져오기는 서버가 맡아야 합니다.

오류 응답을 그대로 넘기면 안 됩니다. GeekNews는 서버 요청에 403과 텍스트 본문을 돌려줬습니다. 이 응답을 linkedom에 넘기면 defuddle이 `documentElement` null 오류로 실패했고, jsdom에 넘기면 차단 안내 문구를 본문처럼 추출했습니다. 그래서 응답 상태와 content-type을 변환 전에 확인합니다.

## Reconsider when

- 로그인 페이지나 SPA 본문 추출이 제품 범위에 들어올 때
- defuddle이 오류 응답이나 HTML이 아닌 입력을 스스로 구분해 돌려주는 버전을 낼 때

## Evidence worth preserving

- 2026-12-09, defuddle 0.19.13, Node 26: stephango.com/saw 약 0.8초, react.dev/learn 약 0.4초에 제목·저자·사이트·게시일·Markdown을 정상 추출했습니다. Next.js 16.4.5 Route Handler 안에서도 `"type": "module"` 없이 `defuddle/node` import가 동작했습니다.
