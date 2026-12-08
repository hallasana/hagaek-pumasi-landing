# 하객 품앗이 랜딩페이지 (수요 검증용)

하객 품앗이 모임의 수요를 확인하기 위한 한 장짜리 랜딩페이지입니다.
광고(메타, 구글) → 랜딩 → 신청 퍼널의 데이터를 수집해 CPA, 전환율을 측정합니다.

## 구성

| 역할 | 도구 |
|---|---|
| 페이지 | React + Vite |
| 배포 | Vercel |
| 추적 | dataLayer → GTM → GA4 / 메타 픽셀 |
| 신청 저장 | fetch → Google Apps Script → 구글 시트(`raw_signups`) |

## 실행

```bash
npm install
cp .env.example .env   # GTM ID, Apps Script URL 입력
npm run dev
```

환경 변수가 비어 있어도 개발 모드에서는 동작하고, 이벤트와 폼 데이터가 브라우저 콘솔에 찍힙니다.

## 추적 이벤트 (dataLayer)

모든 이벤트에 저장된 UTM 값(`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`)이 같이 실립니다.

| 이벤트 | 언제 | 추가 값 |
|---|---|---|
| `scroll_50` | 페이지 절반 스크롤 (1회) | |
| `cta_click` | 첫 화면 "1기 신청하기" 클릭 | `cta_location` |
| `form_start` | 폼에 처음 포커스 (1회) | |
| `form_field_contact` | 연락처 칸에 처음 포커스 (1회) | |
| `form_error` | 검증 실패, 전송 실패 | `error_field`(처음 막힌 항목), `error_count` |
| `form_submit` | 신청 완료 | `wedding_month`, `wedding_region`, `attend_range`, `contact_method` |
| `extra_view` | 완료 화면의 추가 질문 노출 | |
| `extra_submit` | 추가 질문 답변 보내기 | `answered_count`, `side`, `guest_need`, `deposit_intent` |
| `extra_skip` | 추가 질문 건너뛰기 | |

퍼널: page_view → scroll_50 → cta_click → form_start → form_field_contact → form_submit

신청 후: form_submit → extra_view → extra_submit (추가 질문 응답률 = extra_submit ÷ form_submit)

`form_start`와 `form_field_contact`의 차이로 질문 단계 이탈을, `form_field_contact`와 `form_submit`의 차이로 연락처 단계 이탈을 봅니다.

## GTM 설정

1. **GA4 구성 태그**: Google 태그, 측정 ID 입력, 트리거: All Pages
2. **데이터 영역 변수** 만들기: `utm_content`, `cta_location`, `wedding_month`, `wedding_region`, `attend_range`, `contact_method`, `side`, `guest_need`, `deposit_intent`, `answered_count`, `error_field`, `error_count`
3. **트리거**: 맞춤 이벤트 `scroll_50`, `cta_click`, `form_start`, `form_field_contact`, `form_error`, `form_submit`, `extra_view`, `extra_submit`, `extra_skip`
4. **GA4 이벤트 태그**: 이벤트마다 같은 이름으로 전송, 위 변수를 매개변수로 연결
5. GA4 관리 > 이벤트에서 `form_submit`을 **주요 이벤트(전환)**로 표시
6. **메타 픽셀**: 기본 코드는 All Pages, `form_submit` 트리거에 `fbq('track', 'Lead')` 태그
7. 미리보기 모드로 이벤트 확인 후 게시

## UTM 규칙

| 항목 | 값 |
|---|---|
| utm_source | `meta`, `google` |
| utm_medium | `paid_social`, `paid_search` |
| utm_campaign | `pumasi_test_2612` |
| utm_content | `cost`(비용형), `face`(체면형), `vs_alba`(하객 알바 비교형) |

전부 소문자, 밑줄 사용. 예:
`https://<도메인>/?utm_source=meta&utm_medium=paid_social&utm_campaign=pumasi_test_2612&utm_content=cost`

## 배포 (Vercel)

1. GitHub에 올리고 Vercel에서 Import
2. Environment Variables에 `VITE_GTM_ID`, `VITE_SHEET_ENDPOINT` 입력
3. 배포 후 UTM 붙인 주소로 접속해 GTM 미리보기, 시트 저장 확인

## 데이터 시트 구조

| 탭 | 내용 | 채우는 방법 |
|---|---|---|
| `raw_signups` | 신청 원본 (submission_id) | Apps Script 자동 |
| `raw_extra` | 추가 질문 답변 (submission_id로 연결) | Apps Script 자동 |
| `raw_ads` | 날짜, 채널, 캠페인, 소재, 노출, 클릭, 광고비 | 광고 관리자에서 매일 |
| `raw_ga` | 날짜, source, content, 방문, scroll_50, cta_click, form_submit | GA4에서 |
| `summary` | CTR, CPC, 전환율, CPA | 수식 |
| `log` | 날짜, 바꾼 것, 이유, 결과, 해석 | 직접 |

## 지역 코드

| 코드 | 권역 |
|---|---|
| seoul_center | 서울 도심 (종로·중구·용산) |
| seoul_ne | 서울 동북 (성동·광진·동대문·중랑·성북·강북·도봉·노원) |
| seoul_nw | 서울 서북 (은평·서대문·마포) |
| seoul_sw | 서울 서남 (양천·강서·구로·금천·영등포·동작·관악) |
| seoul_se | 서울 동남 (서초·강남·송파·강동) |
| gg_south / gg_north / gg_west | 경기 남부 / 북부 / 서부 |
| incheon / etc / undecided | 인천 / 그 외 / 미정 |

## 신청 후 운영

1. 48시간 안에 확인 연락
2. 테스트 종료 후 예식 월, 예식 지역, 참석 가능 범위로 묶기
3. 한 그룹 6명 이상이면 오픈카톡으로 연결, 아니면 결과를 솔직하게 안내하고 정보 삭제
4. 동의한 3~5명과 10분 인터뷰

## 개인정보

- 수집 항목은 모임 구성에 필요한 최소한만 받습니다.
- 1기 운영이 끝나면 `raw_signups`의 이름, 연락처를 삭제합니다.
- 포트폴리오에는 집계된 숫자만 사용합니다.
