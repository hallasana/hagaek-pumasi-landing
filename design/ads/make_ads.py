from playwright.sync_api import sync_playwright
import html

COPIES = {
    'cost': ('보증인원 200명,', '빈자리 식대,', '그냥 내실 건가요?'),
    'face': ('하객 걱정,', '혼자 하지 마세요'),
    'vs_alba': ('하객 알바 말고,', '서로 가주는 품앗이'),
}
SIZES = {'1x1': (1080, 1080), '4x5': (1080, 1350), '9x16': (1080, 1920)}
LAYOUT = {
    '1x1': dict(photo=0.58, pos='center 34%', h1=76, sub=30, pad=70, up=0.09, bm=24, bs=30, em=18, es=38, tp=40, rw=78, wf=50, ws=28),
    '4x5': dict(photo=0.62, pos='center 32%', h1=90, sub=36, pad=80, up=0.10, bm=34, bs=34, em=24, es=44, tp=60, rw=96, wf=60, ws=32),
    '9x16': dict(photo=0.60, pos='center 40%', h1=104, sub=40, pad=80, up=0.07, bm=40, bs=36, em=28, es=48, tp=300, rw=110, wf=70, ws=36),
}

TPL = """<!doctype html><html><head><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}
body{width:%(w)dpx;height:%(h)dpx;background:#fbf9f4;overflow:hidden;font-family:'Noto Sans CJK KR',sans-serif;color:#2f2c28;position:relative}
.photo{position:absolute;left:0;top:0;width:100%%;height:%(ph)dpx;background:url('photo.png') %(pos)s/cover no-repeat}
.photo:before{content:'';position:absolute;left:0;right:0;top:0;height:38%%;background:linear-gradient(to bottom,rgba(40,34,28,0.45),rgba(40,34,28,0))}
.top{position:absolute;left:0;right:0;top:%(tp)dpx;text-align:center;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,0.25)}
.rings{display:block;margin:0 auto 10px;width:%(rw)dpx;height:auto}
.wed{font-family:'Liberation Serif',serif;font-style:italic;font-size:%(wf)dpx;letter-spacing:0.08em;display:flex;align-items:center;justify-content:center;gap:22px}
.wed:before,.wed:after{content:'';width:70px;height:2px;background:rgba(255,255,255,0.85)}
.wsub{margin-top:8px;font-size:%(ws)dpx;font-weight:700;letter-spacing:0.02em}
.photo:after{content:'';position:absolute;left:0;right:0;bottom:0;height:45%%;background:linear-gradient(to bottom,rgba(251,249,244,0),#fbf9f4 92%%)}
.text{position:absolute;left:0;right:0;top:%(tt)dpx;padding:0 %(pad)dpx;text-align:center}
.eyebrow{display:inline-block;margin:0 auto %(em)dpx;padding:10px 24px;border-radius:999px;background:#f6e6e2;color:#a1615a;font-size:%(es)dpx;font-weight:700;letter-spacing:-0.01em}
h1{font-family:'Noto Serif CJK KR','Noto Serif CJK JP',serif;font-weight:700;font-size:%(h1)dpx;line-height:1.28;letter-spacing:-0.02em}
.l{white-space:nowrap}
.sub{white-space:nowrap;margin-top:30px;font-size:%(sub)dpx;font-weight:500;color:#5f7a5b}
.badge{display:inline-block;margin-top:%(bm)dpx;padding:12px 26px;border-radius:999px;background:#5f7a5b;color:#fff;font-size:%(bs)dpx;font-weight:700}
</style></head><body>
<div class="photo"></div>
<div class="top"><svg class="rings" viewBox="0 0 120 70" fill="none" stroke="#fff" stroke-width="5"><circle cx="45" cy="38" r="24"/><circle cx="75" cy="38" r="24"/><path d="M68 10 l7 -8 l7 8 l-7 6 z" fill="#fff" stroke="none"/></svg>
<div class="wed">Wedding 2027</div><div class="wsub">예비부부 하객 품앗이</div></div>
<div class="text"><div class="eyebrow">2027년 결혼 준비 중이라면</div><h1>%(lines)s</h1>
<div class="sub">비슷한 시기 예비부부끼리 서로의 하객이 되어줘요</div>
<div class="badge">하객 품앗이 1기 모집 중</div></div>
<script>
const h=document.querySelector('h1');const max=%(w)d-2*%(pad)d;let f=%(h1)d;
while([...document.querySelectorAll('.l')].some(e=>e.getBoundingClientRect().width>max)&&f>40){f-=2;h.style.fontSize=f+'px'}
</script></body></html>"""

with sync_playwright() as p:
    b = p.chromium.launch()
    for ck, lines in COPIES.items():
        for sk, (w, h) in SIZES.items():
            L = LAYOUT[sk]
            ph = int(h * L['photo'])
            tt = ph - int(h * L['up'])
            if len(lines) == 3:  # 세 줄이면 한 줄만큼 위로
                tt -= int(L['h1'] * 1.28)
            doc = TPL % dict(
                w=w, h=h, ph=ph, pos=L['pos'], tt=tt, pad=L['pad'], h1=L['h1'], sub=L['sub'],
                bm=L['bm'], bs=L['bs'], em=L['em'], es=L['es'], tp=L['tp'], rw=L['rw'], wf=L['wf'], ws=L['ws'],
                lines='<br>'.join('<span class="l">%s</span>' % html.escape(x) for x in lines),
            )
            path = f'/home/claude/ads/{ck}_{sk}.html'
            open(path, 'w').write(doc)
            pg = b.new_page(viewport={'width': w, 'height': h})
            pg.goto(f'file://{path}')
            pg.wait_for_timeout(200)
            pg.screenshot(path=f'/mnt/user-data/outputs/ads/ad_{ck}_{sk}.png')
            pg.close()
    b.close()
