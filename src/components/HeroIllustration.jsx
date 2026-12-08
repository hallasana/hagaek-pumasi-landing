// 꽃 아치 아래에서 얼굴 없는 사람들이 손을 맞잡은 일러스트 (순수 SVG)

const SKIN = '#f1d9c8'
const GROUND_Y = 226
const HAND_Y = 184

// 가운데 신랑신부, 양옆 하객
const people = [
  { x: 52, color: '#d8a7a0', kind: 'guest' },
  { x: 104, color: '#a9b8a2', kind: 'guest' },
  { x: 156, color: '#ffffff', kind: 'bride' },
  { x: 204, color: '#5f6f63', kind: 'groom' },
  { x: 256, color: '#c9b79c', kind: 'guest' },
  { x: 308, color: '#d8a7a0', kind: 'guest' },
]

function Person({ x, color, kind }) {
  const stroke = kind === 'bride' ? '#e6ddd2' : 'none'
  const body =
    kind === 'groom'
      ? `M ${x - 14} 150 Q ${x - 15} 144 ${x - 9} 143 L ${x + 9} 143 Q ${x + 15} 144 ${x + 14} 150 L ${x + 14} ${GROUND_Y} L ${x - 14} ${GROUND_Y} Z`
      : `M ${x - 13} 150 Q ${x - 15} 144 ${x - 9} 143 L ${x + 9} 143 Q ${x + 15} 144 ${x + 13} 150 L ${x + 21} ${GROUND_Y} L ${x - 21} ${GROUND_Y} Z`
  return (
    <g>
      {kind === 'bride' && (
        // 베일
        <path
          d={`M ${x - 9} 118 Q ${x - 30} 160 ${x - 26} 214 L ${x - 6} 214 Q ${x - 4} 160 ${x} 124 Z`}
          fill="#ffffff"
          opacity="0.75"
          stroke="#ece4da"
          strokeWidth="1"
        />
      )}
      <path d={body} fill={color} stroke={stroke} strokeWidth="1.5" />
      {kind === 'groom' && <path d={`M ${x - 3} 145 L ${x} 156 L ${x + 3} 145 Z`} fill="#ffffff" />}
      <circle cx={x} cy={128} r={13} fill={SKIN} />
      {kind === 'bride' && (
        <g>
          <circle cx={x - 7} cy={117} r={3} fill="#d8a7a0" />
          <circle cx={x} cy={115} r={3} fill="#ffffff" stroke="#ece4da" />
          <circle cx={x + 7} cy={117} r={3} fill="#a9b8a2" />
        </g>
      )}
    </g>
  )
}

// 이웃끼리 맞잡은 팔
function Arms() {
  return people.slice(0, -1).map((p, i) => {
    const q = people[i + 1]
    const mid = (p.x + q.x) / 2
    const left = p.kind === 'bride' ? '#ffffff' : p.color
    const right = q.kind === 'bride' ? '#ffffff' : q.color
    return (
      <g key={i} strokeLinecap="round" fill="none" strokeWidth="6">
        <path d={`M ${p.x + 10} 152 Q ${p.x + 16} 172 ${mid - 2} ${HAND_Y}`} stroke={left} />
        <path d={`M ${q.x - 10} 152 Q ${q.x - 16} 172 ${mid + 2} ${HAND_Y}`} stroke={right} />
        {(p.kind === 'bride' || q.kind === 'bride') && (
          <path
            d={`M ${p.x + 10} 152 Q ${p.x + 16} 172 ${mid - 2} ${HAND_Y}`}
            stroke="#ece4da"
            strokeWidth="1"
            opacity={p.kind === 'bride' ? 1 : 0}
          />
        )}
        <circle cx={mid} cy={HAND_Y} r={4.5} fill={SKIN} stroke="none" />
      </g>
    )
  })
}

// 반원 아치를 따라 잎과 꽃
function Arch() {
  const cx = 180
  const cy = 226
  const r = 168
  const items = []
  for (let i = 0; i <= 26; i++) {
    const t = Math.PI - (Math.PI * i) / 26
    const x = cx + r * Math.cos(t)
    const y = cy - r * Math.sin(t)
    const deg = (-t * 180) / Math.PI + 90
    items.push(
      <ellipse key={`l${i}`} cx={x} cy={y} rx={9} ry={4} fill={i % 2 ? '#a9b8a2' : '#8fa289'} transform={`rotate(${deg + 35} ${x} ${y})`} />,
    )
    if (i % 3 === 1) {
      const fill = i % 2 ? '#e9c6bf' : '#ffffff'
      items.push(
        <g key={`f${i}`}>
          <circle cx={x} cy={y} r={7} fill={fill} stroke="#e6ddd2" strokeWidth="1" />
          <circle cx={x} cy={y} r={2.5} fill="#d8a7a0" />
        </g>,
      )
    }
  }
  return (
    <g>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="#c7d1c1" strokeWidth="2" />
      {items}
    </g>
  )
}

function Petals() {
  const petals = [
    [40, 70, 20], [300, 60, -30], [90, 40, 45], [250, 100, 10], [330, 130, 60], [25, 150, -20],
  ]
  return petals.map(([x, y, rot], i) => (
    <ellipse key={i} cx={x} cy={y} rx={4} ry={2.2} fill={i % 2 ? '#e9c6bf' : '#c7d1c1'} transform={`rotate(${rot} ${x} ${y})`} />
  ))
}

export default function HeroIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 360 250" role="img" aria-label="꽃 아치 아래에서 신랑신부와 하객들이 손을 맞잡고 있는 일러스트">
      <ellipse cx="180" cy="230" rx="170" ry="10" fill="#e9e6dc" />
      <Arch />
      <Petals />
      <Arms />
      {people.map((p) => (
        <Person key={p.x} {...p} />
      ))}
    </svg>
  )
}
