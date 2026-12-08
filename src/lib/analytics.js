// 모든 추적은 dataLayer 이벤트로만 보낸다.
// GA4, 메타 픽셀 연결은 GTM에서 한다 (README 참고).

const GTM_ID = import.meta.env.VITE_GTM_ID
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']
const STORAGE_KEY = 'pumasi_utm'

export function loadGtm() {
  if (!GTM_ID || typeof window === 'undefined') {
    if (import.meta.env.DEV) console.info('[analytics] VITE_GTM_ID 없음: 이벤트는 콘솔에만 찍힘')
    return
  }
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`
  document.head.appendChild(s)
}

export function track(event, params = {}) {
  const payload = { event, ...getUtm(), ...params }
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push(payload)
  if (import.meta.env.DEV) console.info('[track]', payload)
}

// 첫 방문 시 URL의 UTM을 저장해 두고, 폼 제출 때 같이 보낸다.
export function captureUtm() {
  const params = new URLSearchParams(window.location.search)
  const found = {}
  UTM_KEYS.forEach((k) => {
    const v = params.get(k)
    if (v) found[k] = v.toLowerCase()
  })
  if (Object.keys(found).length === 0) return
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(found))
  } catch {
    // 저장이 막힌 환경이면 메모리에만 둔다
  }
  memoryUtm = found
}

let memoryUtm = {}

export function getUtm() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // 무시
  }
  return memoryUtm
}

// 페이지 절반까지 스크롤하면 한 번만 scroll_50 이벤트
export function watchScroll50() {
  let fired = false
  const onScroll = () => {
    if (fired) return
    const doc = document.documentElement
    const scrollable = doc.scrollHeight - window.innerHeight
    if (scrollable <= 0) return
    if (window.scrollY / scrollable >= 0.5) {
      fired = true
      track('scroll_50')
      window.removeEventListener('scroll', onScroll)
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}
