import { useEffect } from 'react'
import { track, watchScroll50 } from './lib/analytics.js'
import ApplyForm from './components/ApplyForm.jsx'

function goToForm(location) {
  track('cta_click', { cta_location: location })
  document.getElementById('apply')?.scrollIntoView({ behavior: 'smooth' })
}

export default function App() {
  useEffect(() => watchScroll50(), [])

  return (
    <main>
      {/* ① 첫 화면 */}
      <section className="hero">
        <div className="hero-photo">
          <img
            src="/images/hero-garden-party.webp"
            alt="꽃 아치 앞에서 신랑신부와 하객들이 손을 맞잡고 서 있는 뒷모습"
            width="1080"
            height="1350"
            fetchpriority="high"
          />
        </div>
        <div className="hero-body">
          <p className="badge">2027년 예식 예정자 · 1기 모집</p>
          <h1>
            하객 걱정,
            <br />
            서로 채워요
          </h1>
          <p className="lead">
            비슷한 시기에 결혼하는 예비부부끼리
            <br />
            서로의 하객이 되어주는 품앗이 모임
          </p>
          <button className="cta" onClick={() => goToForm('hero')}>
            1기 신청하기
          </button>
          <p className="note">신청비 없음 · 1분이면 끝나요</p>
        </div>
      </section>

      {/* ② 공감 */}
      <section className="section">
        <h2>혹시 이런 고민 있으세요?</h2>
        <ul className="pain">
          <li>
            <strong>보증인원은 200명인데</strong>
            <span>부를 사람이 모자라 빈자리 식대가 걱정돼요</span>
          </li>
          <li>
            <strong>이직, 이사로 연락이 끊긴 친구들</strong>
            <span>막상 청첩장 줄 사람을 세어 보니 생각보다 적어요</span>
          </li>
          <li>
            <strong>하객 알바는 비싸고 어색해요</strong>
            <span>돈을 주고 사람을 부르는 건 마음이 편하지 않아요</span>
          </li>
        </ul>
        <figure className="photo-banner">
          <img src="/images/full-hall.webp" alt="하객으로 가득 찬 예식장" width="900" height="900" loading="lazy" />
          <figcaption>빈자리 대신, 서로 채운 하객석</figcaption>
        </figure>
      </section>

      {/* ③ 해결 */}
      <section className="section alt">
        <h2>이렇게 진행해요</h2>
        <ol className="steps">
          <li>
            <span className="num">1</span>
            <div>
              <strong>10명 내외 소모임</strong>
              <p>예식 시기와 지역이 비슷한 분들끼리 모임을 만들어요.</p>
            </div>
          </li>
          <li>
            <span className="num">2</span>
            <div>
              <strong>예식 전에 먼저 만나요</strong>
              <p>결혼 준비 정보를 나누면서 자연스럽게 친해져요.</p>
              <img className="step-photo" src="/images/hands-coffee.webp" alt="테이블 위에서 여러 사람이 손을 모은 모습" width="800" height="800" loading="lazy" />
            </div>
          </li>
          <li>
            <span className="num">3</span>
            <div>
              <strong>서로의 결혼식에 참석해요</strong>
              <p>내가 받은 만큼, 다른 분 예식에도 하객으로 함께해요.</p>
              <img className="step-photo tall" src="/images/procession.webp" alt="신랑신부가 꽃 아치로 걸어가고 하객들이 박수 치는 뒷모습" width="800" height="1000" loading="lazy" />
            </div>
          </li>
        </ol>
      </section>

      {/* ④ 안심 장치 */}
      <section className="section">
        <h2>모두가 공평하게</h2>
        <div className="cards">
          <div className="card">
            <strong>먼저 가고, 나중에 받기</strong>
            <p>다른 분 예식에 참석한 기록이 있어야 내 예식 하객을 요청할 수 있어요. 예식이 가까운 분은 예식 후 참석을 약속해요.</p>
          </div>
          <div className="card">
            <strong>참석 기록 공개</strong>
            <p>누가 몇 번 함께했는지 모임 안에서 공유해요.</p>
          </div>
          <div className="card">
            <strong>개인정보는 최소한만</strong>
            <p>신청 정보는 모임 구성 목적으로만 쓰고, 1기 운영이 끝나면 삭제해요.</p>
          </div>
        </div>
      </section>

      {/* ⑤ 신청 */}
      <section className="section alt apply" id="apply">
        <div className="apply-photo" aria-hidden="true" />
        <h2>1기 신청</h2>
        <p className="sub">
          예식 시기와 지역이 비슷한 분들이 모이는 대로 모임을 열고 연락드려요.
        </p>
        <ApplyForm />
      </section>

      <footer className="footer">
        <p>하객 품앗이</p>
        <p className="credit">페이지의 사진은 AI로 만든 이미지예요.</p>
      </footer>
    </main>
  )
}
