/**
 * 랜딩페이지 신청 → 구글 시트 저장
 * 1) 구글 시트를 새로 만들고, 메뉴 [확장 프로그램 > Apps Script]를 연다
 * 2) 이 코드를 붙여 넣고 저장
 * 3) [배포 > 새 배포 > 유형: 웹 앱], 실행 사용자: 나, 액세스: 모든 사용자
 * 4) 받은 웹 앱 URL을 .env 의 VITE_SHEET_ENDPOINT 에 넣는다
 *
 * type 'signup' → raw_signups 탭 (신청)
 * type 'extra'  → raw_extra 탭 (완료 화면의 선택 질문, submission_id로 연결)
 */
const SHEETS = {
  signup: {
    name: 'raw_signups',
    headers: [
      'submitted_at', 'submission_id', 'weddingMonth', 'weddingRegion', 'attendRange',
      'name', 'contactMethod', 'contact', 'privacyAgree', 'marketingAgree',
      'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'referrer',
    ],
  },
  extra: {
    name: 'raw_extra',
    headers: ['submitted_at', 'submission_id', 'side', 'guestNeed', 'depositIntent'],
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const conf = SHEETS[data.type] || SHEETS.signup;
    const sheet = getSheet_(conf);
    sheet.appendRow(conf.headers.map((h) => toCell_(h, data[h])));
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// 시트가 값을 멋대로 바꾸지 않게 한다
// 010-1234-5678 → 숫자, 2027-05 → 날짜로 바뀌는 것을 막기 위해 글자는 ' 를 붙여 텍스트로 저장
function toCell_(key, value) {
  if (value === undefined || value === null) return '';
  if (key === 'submitted_at') return new Date(value);
  if (typeof value === 'string' && value !== '') return "'" + value;
  return value;
}

function getSheet_(conf) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(conf.name);
  if (!sheet) {
    sheet = ss.insertSheet(conf.name);
    sheet.appendRow(conf.headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
