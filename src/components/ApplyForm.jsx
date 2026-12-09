import { useEffect, useRef, useState } from 'react'
import { getUtm, track } from '../lib/analytics.js'

const ENDPOINT = import.meta.env.VITE_SHEET_ENDPOINT

function newId() {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID()
  } catch {
    // 무시
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// Apps Script는 CORS 응답을 주지 않아서 no-cors + text/plain으로 보낸다
async function send(payload) {
  if (ENDPOINT) {
    await fetch(ENDPOINT, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    })
  } else if (import.meta.env.DEV) {
    console.info('[send] VITE_SHEET_ENDPOINT 없음, 전송 생략', payload)
  } else {
    throw new Error('no endpoint')
  }
}

// 다음 달부터 18개월 (예: 2027-01)
function buildMonths(count = 18) {
  const now = new Date()
  const list = []
  for (let i = 1; i <= count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    list.push({ value, label: `${d.getFullYear()}년 ${d.getMonth() + 1}월` })
  }
  return list
}
const MONTHS = buildMonths()

// 서울시 5개 생활권 + 경기·인천
const REGIONS = [
  { group: '서울', value: 'seoul_center', label: '서울 도심', areas: '종로·중구·용산' },
  { group: '서울', value: 'seoul_ne', label: '서울 동북', areas: '성동·광진·동대문·중랑·성북·강북·도봉·노원' },
  { group: '서울', value: 'seoul_nw', label: '서울 서북', areas: '은평·서대문·마포' },
  { group: '서울', value: 'seoul_sw', label: '서울 서남', areas: '양천·강서·구로·금천·영등포·동작·관악' },
  { group: '서울', value: 'seoul_se', label: '서울 동남', areas: '서초·강남·송파·강동' },
  { group: '경기', value: 'gg_south', label: '경기 남부', areas: '수원·성남·용인·안양·화성 등' },
  { group: '경기', value: 'gg_north', label: '경기 북부', areas: '고양·의정부·파주·남양주 등' },
  { group: '경기', value: 'gg_west', label: '경기 서부', areas: '부천·광명·시흥·안산·김포 등' },
  { group: '인천', value: 'incheon', label: '인천', areas: '' },
  { group: '그 외', value: 'etc', label: '그 외 지역', areas: '' },
]

const GUEST_NEEDS = ['5명 이하', '6~10명', '11~20명', '20명 이상', '잘 모르겠어요']
const ATTEND_RANGE = ['우리 예식 지역 근처', '서울 어디든', '서울·경기·인천 어디든', '참석은 어려워요']
const CONTACT_METHODS = {
  휴대폰: { placeholder: '010-0000-0000', inputMode: 'tel' },
  '카카오톡 ID': { placeholder: '카카오톡 ID', inputMode: 'text' },
  이메일: { placeholder: 'name@example.com', inputMode: 'email' },
}
const DEPOSIT = ['낼 수 있어요', '금액에 따라 달라요', '어려워요']

const initial = {
  name: '',
  contact: '',
  weddingMonth: '',
  weddingRegion: '',
  attendRange: '',
  contactMethod: '휴대폰',
  privacyAgree: false,
  marketingAgree: false,
}

function Chips({ name, options, value, onChange }) {
  return (
    <div className="chips">
      {options.map((s) => (
        <label key={s} className={`chip ${value === s ? 'on' : ''}`}>
          <input type="radio" name={name} value={s} checked={value === s} onChange={onChange} />
          {s}
        </label>
      ))}
    </div>
  )
}

// 연도 → 월 2단계 선택
function MonthPicker({ value, onChange }) {
  const years = [...new Set(MONTHS.map((m) => m.value.slice(0, 4)))]
  const [year, setYear] = useState(() => (value && value !== 'undecided' ? value.slice(0, 4) : years[0]))
  const available = new Set(MONTHS.map((m) => m.value))
  return (
    <div className="picker">
      <div className="chips">
        {years.map((y) => (
          <button type="button" key={y} className={`chip ${value !== 'undecided' && year === y ? 'on' : ''}`} onClick={() => {
              setYear(y)
              if (value === 'undecided') onChange('')
            }}>
            {y}년
          </button>
        ))}
        <button type="button" className={`chip ${value === 'undecided' ? 'on' : ''}`} onClick={() => onChange('undecided')}>
          아직 미정
        </button>
      </div>
      {value !== 'undecided' && (
        <div className="month-grid">
          {Array.from({ length: 12 }, (_, i) => {
            const v = `${year}-${String(i + 1).padStart(2, '0')}`
            const disabled = !available.has(v)
            return (
              <button
                type="button"
                key={v}
                disabled={disabled}
                className={`cell ${value === v ? 'on' : ''}`}
                aria-pressed={value === v}
                onClick={() => onChange(v)}
              >
                {i + 1}월
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// 서울·경기·인천 → 세부 권역 2단계 선택
const GROUPS = ['서울', '경기', '인천', '그 외', '미정']
function RegionPicker({ value, onChange }) {
  const current = REGIONS.find((r) => r.value === value)
  const [group, setGroup] = useState(value === 'undecided' ? '미정' : current?.group || '')
  const pickGroup = (g) => {
    setGroup(g)
    if (g === '인천') onChange('incheon')
    else if (g === '그 외') onChange('etc')
    else if (g === '미정') onChange('undecided')
    else if (current?.group !== g) onChange('')
  }
  const subs = REGIONS.filter((r) => r.group === group && (group === '서울' || group === '경기'))
  return (
    <div className="picker">
      <div className="chips">
        {GROUPS.map((g) => (
          <button type="button" key={g} className={`chip ${group === g ? 'on' : ''}`} onClick={() => pickGroup(g)}>
            {g}
          </button>
        ))}
      </div>
      {subs.length > 0 && (
        <div className="zone-list">
          {subs.map((r) => (
            <button
              type="button"
              key={r.value}
              className={`zone ${value === r.value ? 'on' : ''}`}
              aria-pressed={value === r.value}
              onClick={() => onChange(r.value)}
            >
              <span className="zone-name">{r.label.replace(/^(서울|경기) /, '')}</span>
              <span className="zone-areas">{r.areas}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// 신청 완료 후 선택 질문 3개
function ExtraQuestions({ submissionId }) {
  const [ans, setAns] = useState({ side: '', guestNeed: '', depositIntent: '' })
  const [state, setState] = useState('asking') // asking | sending | thanks
  useEffect(() => {
    track('extra_view')
  }, [])
  const pick = (key) => (e) => setAns((a) => ({ ...a, [key]: e.target.value }))
  const answered = Object.values(ans).filter(Boolean).length

  const submit = async () => {
    setState('sending')
    try {
      await send({ type: 'extra', submission_id: submissionId, submitted_at: new Date().toISOString(), ...ans })
    } catch {
      // 추가 질문은 실패해도 신청은 이미 완료됨
    }
    track('extra_submit', {
      answered_count: answered,
      side: ans.side,
      guest_need: ans.guestNeed,
      deposit_intent: ans.depositIntent,
    })
    setState('thanks')
  }
  const skip = () => {
    track('extra_skip')
    setState('thanks')
  }

  if (state === 'thanks') {
    return (
      <div className="done">
        <strong>감사해요!</strong>
        <p>2일 안에 확인 연락을 드리고, 비슷한 시기·지역의 분들이 모이면 모임 안내를 드릴게요.</p>
      </div>
    )
  }

  return (
    <div className="extra">
      <div className="done slim">
        <strong>신청이 완료됐어요!</strong>
        <p>2일 안에 확인 연락을 드릴게요.</p>
      </div>
      <div className="form extra-form">
        <p className="contact-title">매칭에 도움이 되는 질문 3개만 더 답해 주실래요?</p>
        <fieldset>
          <legend>하객이 더 필요한 쪽</legend>
          <Chips name="side" options={['신랑 측', '신부 측', '양쪽 다']} value={ans.side} onChange={pick('side')} />
        </fieldset>
        <fieldset>
          <legend>필요한 하객 수</legend>
          <Chips name="guestNeed" options={GUEST_NEEDS} value={ans.guestNeed} onChange={pick('guestNeed')} />
        </fieldset>
        <fieldset>
          <legend>노쇼 방지를 위해 모임 시작 때 보증금(1~2만 원, 참석 후 돌려받음)을 받는다면?</legend>
          <p className="hint">지금 내는 돈은 없어요. 운영 방식을 정하는 데 참고할게요.</p>
          <Chips name="depositIntent" options={DEPOSIT} value={ans.depositIntent} onChange={pick('depositIntent')} />
        </fieldset>
        <button type="button" className="cta wide" disabled={answered === 0 || state === 'sending'} onClick={submit}>
          {state === 'sending' ? '보내는 중…' : '답변 보내기'}
        </button>
        <button type="button" className="text-btn" onClick={skip}>
          괜찮아요, 건너뛸게요
        </button>
      </div>
    </div>
  )
}

export default function ApplyForm() {
  const [form, setForm] = useState(initial)
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [errors, setErrors] = useState({})
  const [submissionId, setSubmissionId] = useState('')
  const started = useRef(false)
  const contactTouched = useRef(false)
  const submitting = useRef(false) // 신청이 두 번 나가는 것 방지

  const onContactFocus = () => {
    if (contactTouched.current) return
    contactTouched.current = true
    track('form_field_contact')
  }

  const onFocus = () => {
    if (started.current) return
    started.current = true
    track('form_start')
  }

  const update = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setField(key, value)
  }

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((er) => (er[key] ? { ...er, [key]: '' } : er))
  }

  // 필수: 예식 월, 예식 지역, 참석 범위, 닉네임, 연락처, 개인정보 동의
  const validate = () => {
    const er = {}
    if (!form.weddingMonth) er.weddingMonth = '예식 예정 월을 골라 주세요. 아직 정하지 않았다면 "아직 미정"을 눌러 주세요.'
    if (!form.weddingRegion) er.weddingRegion = '예식 지역을 골라 주세요.'
    if (!form.attendRange) er.attendRange = '다른 분 예식에 갈 수 있는 범위를 골라 주세요.'
    if (!form.name.trim()) er.name = '닉네임을 적어 주세요.'
    if (!form.contact.trim()) er.contact = '안내받을 연락처를 적어 주세요.'
    if (!form.privacyAgree) er.privacyAgree = '개인정보 수집·이용에 동의해 주세요.'
    return er
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (submitting.current) return
    const er = validate()
    const first = Object.keys(er)[0]
    if (first) {
      setErrors(er)
      track('form_error', { error_field: first, error_count: Object.keys(er).length })
      document.getElementById(`f-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setErrors({})
    submitting.current = true
    setStatus('sending')

    const id = newId()
    const utm = getUtm()
    const payload = {
      type: 'signup',
      submission_id: id,
      submitted_at: new Date().toISOString(),
      ...form,
      utm_source: utm.utm_source || '(direct)',
      utm_medium: utm.utm_medium || '',
      utm_campaign: utm.utm_campaign || '',
      utm_content: utm.utm_content || '',
      referrer: document.referrer || '',
    }

    try {
      await send(payload)
      track('form_submit', {
        wedding_month: form.weddingMonth,
        wedding_region: form.weddingRegion,
        attend_range: form.attendRange,
        contact_method: form.contactMethod,
      })
      setSubmissionId(id)
      setStatus('done')
    } catch {
      submitting.current = false
      setStatus('error')
      track('form_error', { error_field: 'send_failed' })
    }
  }

  if (status === 'done') return <ExtraQuestions submissionId={submissionId} />

  return (
    <form className="form" onSubmit={onSubmit} onFocus={onFocus} noValidate>
      <fieldset id="f-weddingMonth" className={errors.weddingMonth ? 'invalid' : ''}>
        <legend>예식 예정 월</legend>
        <MonthPicker value={form.weddingMonth} onChange={(v) => setField('weddingMonth', v)} />
        {errors.weddingMonth && <p className="field-error">{errors.weddingMonth}</p>}
      </fieldset>

      <fieldset id="f-weddingRegion" className={errors.weddingRegion ? 'invalid' : ''}>
        <legend>예식 지역</legend>
        <RegionPicker value={form.weddingRegion} onChange={(v) => setField('weddingRegion', v)} />
        {errors.weddingRegion && <p className="field-error">{errors.weddingRegion}</p>}
      </fieldset>

      <fieldset id="f-attendRange" className={errors.attendRange ? 'invalid' : ''}>
        <legend>다른 분 예식, 어디까지 갈 수 있나요?</legend>
        <Chips name="attendRange" options={ATTEND_RANGE} value={form.attendRange} onChange={update('attendRange')} />
        {errors.attendRange && <p className="field-error">{errors.attendRange}</p>}
      </fieldset>

      <div className="contact-box">
        <p className="contact-title">마지막으로, 안내받을 곳만 알려 주세요</p>
        <label id="f-name" className={errors.name ? 'invalid' : ''}>
          닉네임
          <input value={form.name} onChange={update('name')} placeholder="실명 아니어도 돼요" maxLength={30} />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </label>
        <fieldset id="f-contact" className={errors.contact ? 'invalid' : ''}>
          <legend>연락 방법</legend>
          <Chips
            name="contactMethod"
            options={Object.keys(CONTACT_METHODS)}
            value={form.contactMethod}
            onChange={(e) => setForm((f) => ({ ...f, contactMethod: e.target.value, contact: '' }))}
          />
          <input
            value={form.contact}
            onChange={update('contact')}
            onFocus={onContactFocus}
            placeholder={CONTACT_METHODS[form.contactMethod].placeholder}
            inputMode={CONTACT_METHODS[form.contactMethod].inputMode}
            aria-label={form.contactMethod}
            maxLength={60}
          />
          {errors.contact && <p className="field-error">{errors.contact}</p>}
          <p className="hint">모임 안내에만 써요. 광고 연락은 하지 않아요.</p>
        </fieldset>
      </div>

      <div className={`agree ${errors.privacyAgree ? 'invalid' : ''}`} id="f-privacyAgree">
        <label className="check">
          <input type="checkbox" checked={form.privacyAgree} onChange={update('privacyAgree')} />
          <span>[필수] 개인정보 수집·이용 동의</span>
        </label>
        {errors.privacyAgree && <p className="field-error">{errors.privacyAgree}</p>}
        <p className="fine">
          수집 항목: 닉네임, 연락처, 예식 월·지역, 참석 가능 범위 (추가 질문에 답한 경우 하객 쪽·하객 수·보증금 의향) · 목적: 품앗이 모임 구성과 안내 ·
          보관 기간: 1기 운영 종료 후 즉시 삭제 (다음 기수 소식 받기에 동의한 경우 연락처만 보관)
        </p>
        <label className="check">
          <input type="checkbox" checked={form.marketingAgree} onChange={update('marketingAgree')} />
          <span>[선택] 다음 기수 모집 소식 받기</span>
        </label>
      </div>

      {Object.values(errors).some(Boolean) && <p className="error">위에 빠진 항목이 있어요.</p>}
      {status === 'error' && <p className="error">전송에 실패했어요. 잠시 후 다시 시도해 주세요.</p>}

      <button className="cta wide" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? '보내는 중…' : '신청하기'}
      </button>
    </form>
  )
}
