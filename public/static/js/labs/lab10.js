// Labs for Lecture 10 : Tutte's 1-factor theorem, Petersen's theorem, Tutte-Berge formula, Factor-critical graphs & odd ear decomposition
import { h, s, sleep, toast, confetti } from '../lib/ui.js'
import { GraphView, PAL, circle, toNodes, ek, adjOf, components } from '../lib/graph.js'
import { labFrame, readout, verdict, seg, sub } from '../lib/lab.js'
import { maxMatching } from './lab9.js'

const W = 600, H = 380

function endsOf(k) { return k.split('|') }
function vOfM(M) { const st = new Set(); for (const k of M) { const [a, b] = endsOf(k); st.add(a); st.add(b) } return st }
function fmtEdge(k) { const [a, b] = endsOf(k); return sub(a) + sub(b) }
function fmtM(M) {
  if (!M.size) return '∅（0 本）'
  return `{ ${[...M].map(fmtEdge).join(', ')} }（${M.size} 本）`
}

// Induced components of G - U
function gMinusU(ids, edges, Uset) {
  const rem = ids.filter((v) => !Uset.has(v))
  const remSet = new Set(rem)
  const remE = edges.filter(([a, b]) => remSet.has(a) && remSet.has(b))
  const adj = adjOf(rem, remE)
  const cs = components(adj)
  const odds = cs.filter((c) => c.length % 2 === 1)
  const evens = cs.filter((c) => c.length % 2 === 0)
  return { rem, remE, cs, odds, evens, odd: odds.length, even: evens.length }
}

// Exact search over all subsets U (n <= 13) for Tutte sets and max(odd(G-U) - |U|)
function analyzeTutte(ids, edges, nonEmptyOnly = false) {
  const n = ids.length
  let maxDef = -Infinity, bestU = [], tutteSets = []
  const startMask = nonEmptyOnly ? 1 : 0
  for (let mask = startMask; mask < (1 << n); mask++) {
    const U = []
    for (let i = 0; i < n; i++) if ((mask >> i) & 1) U.push(ids[i])
    const Uset = new Set(U)
    const { odd } = gMinusU(ids, edges, Uset)
    const def = odd - U.length
    if (def > maxDef || (def === maxDef && U.length < bestU.length)) {
      maxDef = def
      bestU = U
    }
    if (odd > U.length) tutteSets.push({ U, odd, def })
  }
  tutteSets.sort((a, b) => a.U.length - b.U.length || b.def - a.def)
  return { maxDef, bestU, tutteSets }
}

// =========================================================
// LAB 10-1 : 奇成分・偶成分と Tutte 集合チェッカー（例 10.1・定理 10.1・定理 10.2）
// =========================================================
const P101 = {
  ex101: {
    name: '例 10.1（odd=3, even=2）',
    ids: ['a1', 'a2', 'a3', 'b1', 'b2', 'b3', 'b4', 'b5', 'c1', 'd1', 'd2', 'e1', 'e2', 'e3', 'e4'],
    pos: {
      a1: [115, 165], a2: [78, 232], a3: [152, 224],
      b1: [255, 58], b2: [198, 108], b3: [315, 98], b4: [298, 174], b5: [228, 180],
      c1: [195, 315],
      d1: [338, 240], d2: [368, 312],
      e1: [465, 132], e2: [418, 198], e3: [512, 202], e4: [465, 268],
    },
    E: [
      ['a1', 'a2'], ['a2', 'a3'], ['a3', 'a1'],
      ['b1', 'b2'], ['b1', 'b3'], ['b3', 'b4'], ['b4', 'b5'], ['b2', 'b4'],
      ['d1', 'd2'],
      ['e1', 'e2'], ['e1', 'e3'], ['e2', 'e3'], ['e2', 'e4'], ['e3', 'e4'],
    ],
    initU: [],
  },
  starOdd: {
    name: 'スライド p.3（x で繋いだ偶数位数グラフ）',
    ids: ['x', 'p1', 'p2', 'p3', 'q1', 'q2', 'q3', 'r1'],
    pos: {
      x: [300, 316],
      p1: [105, 108], p2: [185, 108], p3: [145, 168],
      q1: [262, 100], q2: [338, 100], q3: [300, 164],
      r1: [455, 132],
    },
    E: [
      ['p1', 'p3'], ['p2', 'p3'],
      ['q1', 'q2'], ['q2', 'q3'], ['q3', 'q1'],
      ['x', 'p2'], ['x', 'p3'], ['x', 'q3'], ['x', 'r1'],
    ],
    initU: ['x'],
  },
  ok8: {
    name: '完全マッチングあり（Tutte 集合なし）',
    ids: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'],
    pos: circle(['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8'], 300, 190, 138, -Math.PI / 2 - Math.PI / 8),
    E: [
      ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v6'], ['v6', 'v7'], ['v7', 'v8'], ['v8', 'v1'],
      ['v1', 'v5'], ['v3', 'v7'],
    ],
    initU: ['v1', 'v5'],
  },
}

export function labTutteBasic() {
  const f = labFrame({
    title: '奇成分・偶成分 & Tutte 集合ハンター（定理 10.1 / 定理 10.2）',
    hint: '<b>頂点をタップ</b>して集合 $U\\subseteq V(G)$ に入れたり外したりすると、残りの $G-U$ が<b>奇成分（水色）</b>と<b>偶成分（ピンク）</b>に色分けされます。$\\mathrm{odd}(G-U) > |U|$ となる $U$（＝<b>Tutte 集合</b>）が 1 つでもあれば完全マッチングは存在しません！',
    color: 'sky', no: '10-1',
  })
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 16 })
  const ru = readout('選んだ集合 U ⊆ V(G)'), rc = readout('G − U の連結成分（奇成分 / 偶成分）'), rp = readout('定理 10.1・10.2 のチェック'), vd = verdict('', 'mid')
  f.side.append(ru, rc, rp, vd)

  let cur = 'starOdd', U = new Set(), showPM = null

  function load(k) {
    cur = k; showPM = null
    const D = P101[k]
    gv.load({ nodes: toNodes(D.pos, Object.fromEntries(D.ids.map((id) => [id, { label: sub(id) }]))), edges: D.E })
    U = new Set(D.initU)
    paint()
  }

  function paint() {
    gv.reset()
    const D = P101[cur], n = D.ids.length
    if (showPM) {
      for (const [k, e] of gv.edges) gv.edgeClass(e.a, e.b, showPM.has(k) ? 'hi' : 'dim')
      const vm = vOfM(showPM)
      D.ids.forEach((id) => { gv.color(id, vm.has(id) ? 'pink' : 'lemon'); gv.tag(id, vm.has(id) ? 'M' : '余', vm.has(id) ? 'pink' : 'lemon') })
      ru.set(`最大マッチング |M| = ${showPM.size}（全 ${n} 頂点中 ${vm.size} 頂点を被覆）`)
      rc.set(fmtM(showPM))
      const perf = vm.size === n
      rp.set(perf ? '全頂点を 1 対 1 に被覆 → 1-因子（完全マッチング）！' : `${n - vm.size} 頂点が余る → 完全マッチングは存在しない`)
      vd.set(perf ? '🎉 <b>完全マッチング（1-因子）が存在！</b> どの $U$ を選んでも $\\mathrm{odd}(G-U)\\le|U|$ が成り立っています' : '🚨 最大マッチングでも全員は組めない！「Tutte 集合を探す」で原因の $U$ を見てみよう', perf ? 'ok' : 'ng')
      return
    }

    const { odds, evens, odd, even } = gMinusU(D.ids, D.E, U)
    odds.forEach((c) => gv.blob(c, 'rgba(142,201,255,.38)', 22))
    evens.forEach((c) => gv.blob(c, 'rgba(255,143,177,.28)', 22))

    for (const [, e] of gv.edges) {
      if (U.has(e.a) || U.has(e.b)) gv.edgeClass(e.a, e.b, 'ghost')
    }
    D.ids.forEach((id) => {
      if (U.has(id)) {
        gv.color(id, 'lemon'); gv.nodeClass(id, 'dim', true); gv.tag(id, 'U', 'lemon')
      }
    })
    odds.forEach((c) => c.forEach((id) => { gv.color(id, 'sky'); gv.tag(id, `奇(${c.length})`, 'sky') }))
    evens.forEach((c) => c.forEach((id) => { gv.color(id, 'pink'); gv.tag(id, `偶(${c.length})`, 'pink') }))

    const uStr = U.size ? `{ ${D.ids.filter((x) => U.has(x)).map(sub).join(', ')} }（|U| = ${U.size}）` : '∅（|U| = 0）'
    ru.set(uStr)
    rc.set(`odd(G−U) = ${odd}（水色） ／ even(G−U) = ${even}（ピンク） ／ c(G−U) = ${odd + even}`)
    const parityNote = n % 2 === 0
      ? `|V|=${n}（偶数）⇒ odd(G−U) ≡ |U| (mod 2)（差は ${odd - U.size >= 0 ? '+' : ''}${odd - U.size} で偶数！）`
      : `|V|=${n}（奇数）⇒ odd(G−U) ≢ |U| (mod 2)（差は ${odd - U.size >= 0 ? '+' : ''}${odd - U.size} で奇数）`
    rp.set(`odd(G−U) = ${odd} ${odd <= U.size ? '≤' : '＞'} ${U.size} = |U|　｜　${parityNote}`)

    const isTutte = odd > U.size
    if (isTutte) {
      vd.set(`🚨 <b>Tutte 集合を発見！</b> $\\mathrm{odd}(G-U)=${odd} > ${U.size}=|U|$（${n % 2 === 0 ? `偶数位数なので $+${odd - U.size}\\ge 2$ オーバー！` : '奇数位数'}）。鳩ノ巣原理より完全マッチングは絶対に存在しない！`, 'ng')
    } else if (cur === 'ex101' && U.size === 0) {
      vd.set(`例 10.1：$\\mathrm{odd}(G)=3,\\ \\mathrm{even}(G)=2$。そもそも $U=\\emptyset$ で $\\mathrm{odd}(G)=3 > 0=|\\emptyset|$ なので $U=\\emptyset$ 自身が Tutte 集合！`, 'mid')
    } else {
      const { tutteSets } = n <= 12 ? analyzeTutte(D.ids, D.E) : { tutteSets: [{ U: [] }] }
      if (tutteSets.length === 0) {
        vd.set(`✨ この $U$ も OK（$\\mathrm{odd}(G-U)\\le|U|$）。実は全 ${1 << n} 通りの $U$ すべてで成立するため、定理 10.1 より<b>完全マッチングを持つ！</b>`, 'ok')
      } else {
        vd.set(`この $U$ では $\\mathrm{odd}(G-U)\\le|U|$ だけど、<b>別の選び方に Tutte 集合が隠れている</b>よ！ 頂点をタップして探してみよう`, 'mid')
      }
    }
  }

  gv.on('nodeclick', (id) => {
    showPM = null
    U.has(id) ? U.delete(id) : U.add(id)
    paint()
  })

  const sg = seg(['p.3 偶数位数の反例', '例 10.1（奇3・偶2）', '完全マッチングあり'], (i) => load(['starOdd', 'ex101', 'ok8'][i]))
  f.ctrl.append(
    sg,
    h('button.btn.sm.lm', {
      onclick: () => {
        showPM = null
        const D = P101[cur]
        if (D.ids.length > 12) { U.clear(); paint(); toast('U = ∅ で odd(G) = 3 > 0 となり Tutte 集合です！'); return }
        const { tutteSets } = analyzeTutte(D.ids, D.E)
        if (tutteSets.length) {
          U = new Set(tutteSets[0].U); paint()
          tutteSets[0].U.forEach((x) => gv.pulse(x, PAL.lemon))
        } else {
          toast('Tutte 集合は 1 つも存在しません！（完全マッチングあり）'); paint()
        }
      },
    }, '🔍 Tutte 集合を自動発見'),
    h('button.btn.sm.pk', {
      onclick: () => {
        const D = P101[cur]
        showPM = maxMatching(D.ids, D.E); paint()
      },
    }, '💑 最大マッチングを見る'),
    h('button.btn.sm', { onclick: () => { showPM = null; U.clear(); paint() } }, 'U = ∅ に戻す')
  )
  load('starOdd')
  return f.el
}

// =========================================================
// LAB 10-2 : Petersen の定理 & 系 10.3.1（橋なしキュービック ⇒ 1-因子 + 2-因子）と例 10.2
// =========================================================
const P102 = {
  cor1031: {
    name: '系 10.3.1 のキュービックグラフ（橋なし）',
    ids: ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10'],
    pos: {
      u1: [275, 48], u2: [392, 92], u3: [446, 182], u4: [416, 296], u5: [330, 336],
      u6: [262, 272], u7: [188, 224], u8: [176, 118], u9: [298, 184], u10: [380, 222],
    },
    E: [
      ['u1', 'u8'], ['u1', 'u2'], ['u1', 'u6'],
      ['u8', 'u7'], ['u8', 'u9'],
      ['u7', 'u6'], ['u7', 'u9'],
      ['u9', 'u3'],
      ['u2', 'u3'], ['u2', 'u10'],
      ['u3', 'u4'],
      ['u10', 'u5'], ['u10', 'u4'],
      ['u6', 'u5'], ['u5', 'u4'],
    ],
    M: [['u1', 'u8'], ['u7', 'u6'], ['u9', 'u3'], ['u2', 'u10'], ['u5', 'u4']],
    hasBridge: false,
  },
  petersen: {
    name: 'Petersen グラフ（橋なしキュービック）',
    ids: ['o1', 'o2', 'o3', 'o4', 'o5', 'i1', 'i2', 'i3', 'i4', 'i5'],
    pos: {
      ...circle(['o1', 'o2', 'o3', 'o4', 'o5'], 300, 190, 146),
      ...circle(['i1', 'i2', 'i3', 'i4', 'i5'], 300, 190, 68),
    },
    E: [
      ['o1', 'o2'], ['o2', 'o3'], ['o3', 'o4'], ['o4', 'o5'], ['o5', 'o1'],
      ['i1', 'i3'], ['i3', 'i5'], ['i5', 'i2'], ['i2', 'i4'], ['i4', 'i1'],
      ['o1', 'i1'], ['o2', 'i2'], ['o3', 'i3'], ['o4', 'i4'], ['o5', 'i5'],
    ],
    M: [['o1', 'i1'], ['o2', 'i2'], ['o3', 'i3'], ['o4', 'i4'], ['o5', 'i5']],
    hasBridge: false,
  },
  ex102: {
    name: '例 10.2（橋 3 本を持つキュービック反例・16頂点）',
    ids: ['c', 'a0', 'a1', 'a2', 'a3', 'a4', 'b0', 'b1', 'b2', 'b3', 'b4', 'd0', 'd1', 'd2', 'd3', 'd4'],
    pos: {
      c: [300, 205],
      a0: [300, 145], a1: [262, 102], a2: [338, 102], a3: [262, 48], a4: [338, 48],
      b0: [242, 240], b1: [182, 232], b2: [212, 294], b3: [135, 272], b4: [162, 332],
      d0: [358, 240], d1: [418, 232], d2: [388, 294], d3: [465, 272], d4: [438, 332],
    },
    E: [
      ['c', 'a0'], ['c', 'b0'], ['c', 'd0'],
      ['a0', 'a1'], ['a0', 'a2'], ['a1', 'a3'], ['a1', 'a4'], ['a2', 'a3'], ['a2', 'a4'], ['a3', 'a4'],
      ['b0', 'b1'], ['b0', 'b2'], ['b1', 'b3'], ['b1', 'b4'], ['b2', 'b3'], ['b2', 'b4'], ['b3', 'b4'],
      ['d0', 'd1'], ['d0', 'd2'], ['d1', 'd3'], ['d1', 'd4'], ['d2', 'd3'], ['d2', 'd4'], ['d3', 'd4'],
    ],
    bridges: [['c', 'a0'], ['c', 'b0'], ['c', 'd0']],
    hasBridge: true,
  },
}

export function labPetersenCubic() {
  const f = labFrame({
    title: 'Petersen の定理 & 系 10.3.1：キュービックグラフを 1-因子と 2-因子に分解！',
    hint: '橋を持たない連結キュービック（$3$-正則）グラフは必ず<b>完全マッチング $M$（1-因子・赤）</b>を持ち、それを取り除いた残り $G-M$（青）は全頂点の次数が $2$ になるため<b>互いに素な閉路の集まり（2-因子）</b>になります。例 10.2 の「橋があると破綻する理由」も比較しよう！',
    color: 'peach', no: '10-2',
  })
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 15 })
  const r1 = readout('グラフの性質'), r2 = readout('分解の内訳（1-因子 M ／ 2-因子 G − M）'), vd = verdict('', 'mid')
  f.side.append(r1, r2, vd)

  let cur = 'cor1031', viewMode = 'both' // '1f', '2f', 'both'

  function load(k) {
    cur = k; viewMode = 'both'
    const D = P102[k]
    gv.load({ nodes: toNodes(D.pos, Object.fromEntries(D.ids.map((id) => [id, { label: sub(id) }]))), edges: D.E })
    paint()
  }

  function paint() {
    gv.reset()
    const D = P102[cur]
    if (D.hasBridge) {
      const bSet = new Set(D.bridges.map(([a, b]) => ek(a, b)))
      const U = new Set(['c'])
      const { odds } = gMinusU(D.ids, D.E, U)
      odds.forEach((comp) => gv.blob(comp, 'rgba(142,201,255,.35)', 20))
      for (const [k, e] of gv.edges) {
        if (bSet.has(k)) gv.edgeClass(e.a, e.b, 'hi')
      }
      D.ids.forEach((id) => {
        if (id === 'c') { gv.color(id, 'lemon'); gv.tag(id, 'U', 'lemon') }
        else gv.color(id, 'sky')
      })
      r1.set(`全 16 頂点が次数 3（キュービック）だが、中央 c に接続する 3 本が「橋」！`)
      r2.set(`U = {c}（|U| = 1）をとると、G − U は位数 5 の奇成分 3 個に分裂（ℓ_C = 1 本ずつ）`)
      vd.set(`🚨 $\\mathrm{odd}(G-\\{c\\})=3 > 1=|\\{c\\}|$ より $\\{c\\}$ が <b>Tutte 集合</b>！ 定理 10.3 の「橋を持たない」は絶対に外せない条件です`, 'ng')
      return
    }

    const mSet = new Set(D.M.map(([a, b]) => ek(a, b)))
    const remE = D.E.filter(([a, b]) => !mSet.has(ek(a, b)))
    const cycComps = components(adjOf(D.ids, remE))

    for (const [k, e] of gv.edges) {
      const inM = mSet.has(k)
      if (viewMode === '1f') gv.edgeClass(e.a, e.b, inM ? 'hi' : 'dim')
      else if (viewMode === '2f') gv.edgeClass(e.a, e.b, inM ? 'ghost' : 'hi3')
      else gv.edgeClass(e.a, e.b, inM ? 'hi' : 'hi3')
    }
    const cycCols = ['mint', 'sky', 'lav']
    cycComps.forEach((comp, idx) => {
      comp.forEach((id) => {
        gv.color(id, viewMode === '1f' ? 'pink' : cycCols[idx % cycCols.length])
        gv.tag(id, viewMode === '1f' ? '1' : viewMode === '2f' ? '2' : '1+2', viewMode === '1f' ? 'pink' : 'sky')
      })
    })
    r1.set(`位数 ${D.ids.length}・サイズ ${D.E.length}・全頂点次数 3（橋なし連結キュービック）`)
    const cycDesc = cycComps.map((c, i) => `H${i + 1}（C_${c.length}）`).join(' ＋ ')
    r2.set(`赤 1-因子 M：${D.M.length} 本　｜　青 2-因子 G−M：${cycDesc}`)
    vd.set(`✨ 次数 $3 - 1 = 2$！ 完全マッチング $M$（赤）を除いた $G-M$（青）は<b>頂点集合を分割する ${cycComps.length} 個の閉路（2-因子）</b>になります！`, 'ok')
  }

  f.ctrl.append(
    seg(['系 10.3.1 のグラフ', 'Petersen グラフ', '例 10.2（橋あり反例）'], (i) => load(['cor1031', 'petersen', 'ex102'][i])),
    h('button.btn.sm.pk', { onclick: () => { if (P102[cur].hasBridge) { toast('例 10.2 は橋を持つため 1-因子も 2-因子も持ちません'); return } viewMode = '1f'; paint() } }, '赤：1-因子 M のみ'),
    h('button.btn.sm.sk', { onclick: () => { if (P102[cur].hasBridge) { toast('例 10.2 は橋を持つため 2-因子を持ちません'); return } viewMode = '2f'; paint() } }, '青：2-因子 G−M のみ'),
    h('button.btn.sm.mt', { onclick: () => { viewMode = 'both'; paint() } }, '両方重ねる（3 = 1 + 2）')
  )
  load('cor1031')
  return f.el
}

// =========================================================
// LAB 10-3 : Tutte-Berge の定理（定理 10.4・例 10.3）上界と下界のサンドイッチ
// =========================================================
const EX103 = {
  ids: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10'],
  E: [
    ['v1', 'v2'], ['v1', 'v5'], ['v1', 'v8'],
    ['v2', 'v3'], ['v2', 'v9'],
    ['v3', 'v4'],
    ['v4', 'v5'], ['v4', 'v6'], ['v4', 'v10'],
    ['v5', 'v7'],
    ['v6', 'v7'],
    ['v7', 'v8'], ['v7', 'v9'], ['v7', 'v10'],
  ],
  M: [['v1', 'v5'], ['v2', 'v3'], ['v4', 'v6'], ['v7', 'v9']],
  X: ['v2', 'v4', 'v7'],
}

export function labTutteBerge() {
  const f = labFrame({
    title: 'Tutte–Berge の公式ラボ：増大道を探さずに「最大マッチング」を証明！（例 10.3）',
    hint: '<b>頂点をタップ</b>して $U\\subseteq V(G)$ を変えると、定理 10.4 の上界 $\\lfloor(|V(G)|-(\\mathrm{odd}(G-U)-|U|))/2\\rfloor$ が計算されます。例 10.3 の $X=\\{v_2,v_4,v_7\\}$ を選ぶと $\\mathrm{odd}(G-X)-|X|=5-3=2$ となり、$|M|=4$ と上界 $4$ が一致して<b>一瞬で最大性 $\\alpha\'(G)=4$ が確定</b>します！',
    color: 'lemon', no: '10-3',
  })
  const pos = circle(EX103.ids, 300, 190, 145, -Math.PI / 2 - Math.PI / 10)
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 17 })
  const rm = readout('与えられたマッチング M（赤）'), ru = readout('選んだ U と odd(G − U) − |U|'), rb = readout('定理 10.4 による α′(G) の挟み撃ち'), vd = verdict('', 'mid')
  f.side.append(rm, ru, rb, vd)

  let U = new Set(EX103.X), showM = true
  const mSet = new Set(EX103.M.map(([a, b]) => ek(a, b)))

  function paint() {
    gv.reset()
    const { odds, evens, odd } = gMinusU(EX103.ids, EX103.E, U)
    odds.forEach((c) => gv.blob(c, 'rgba(142,201,255,.36)', 21))
    evens.forEach((c) => gv.blob(c, 'rgba(255,143,177,.24)', 21))

    for (const [k, e] of gv.edges) {
      const inM = mSet.has(k)
      const cut = U.has(e.a) || U.has(e.b)
      if (showM && inM) gv.edgeClass(e.a, e.b, 'hi')
      else if (cut) gv.edgeClass(e.a, e.b, 'ghost')
    }
    EX103.ids.forEach((id) => {
      if (U.has(id)) {
        gv.color(id, 'lemon'); gv.tag(id, 'U', 'lemon')
      }
    })
    odds.forEach((c) => c.forEach((id) => { gv.color(id, 'sky'); gv.tag(id, `奇(${c.length})`, 'sky') }))
    evens.forEach((c) => c.forEach((id) => { gv.color(id, 'pink'); gv.tag(id, `偶(${c.length})`, 'pink') }))

    const def = odd - U.size
    const upper = Math.floor((10 - def) / 2)
    rm.set(`M = { v₁v₅, v₂v₃, v₄v₆, v₇v₉ }　⇒　下界 |M| = 4 ≤ α′(G)`)
    const uLbl = U.size ? `{ ${EX103.ids.filter((v) => U.has(v)).map(sub).join(', ')} }` : '∅'
    ru.set(`U = ${uLbl}（|U|=${U.size}）, odd(G−U) = ${odd}　⇒　odd(G−U) − |U| = ${def}`)
    rb.set(`4 = |M| ≤ α′(G) ≤ (10 − (${def})) / 2 = ${(10 - def) / 2}`)
    if (upper === 4) {
      vd.set(`🎉 <b>4 ≤ α′(G) ≤ 4 でサンドイッチ成立！</b> すべての等号が成り立つため $\\alpha'(G)=4$、よって $M$ は間違いなく<b>最大マッチング</b>！`, 'ok')
    } else {
      vd.set(`いまの $U$ だと上界は ${upper}（$4 \\le \\alpha'(G) \\le ${upper}$）。もっと $\\mathrm{odd}(G-U)-|U|$ が大きくなる $U$ を選ぶと上界が引き締まるよ！`, 'mid')
    }
  }

  gv.on('nodeclick', (id) => {
    U.has(id) ? U.delete(id) : U.add(id)
    paint()
  })

  f.ctrl.append(
    h('button.btn.sm.sk', { onclick: () => { U = new Set(EX103.X); paint() } }, '例 10.3 の X = {v₂, v₄, v₇}'),
    h('button.btn.sm.lm', { onclick: () => { U = new Set(['v1', 'v4', 'v7']); paint() } }, '別解 U = {v₁, v₄, v₇}'),
    h('button.btn.sm.lv', { onclick: () => { U = new Set(['v1', 'v2', 'v4', 'v7']); paint() } }, '別解 U = {v₁, v₂, v₄, v₇}（6−4=2）'),
    h('button.btn.sm', { onclick: () => { showM = !showM; paint() } }, '赤の M 表示 ON/OFF'),
    h('button.btn.sm', { onclick: () => { U.clear(); paint() } }, 'U = ∅')
  )
  gv.load({ nodes: toNodes(pos, Object.fromEntries(EX103.ids.map((id) => [id, { label: sub(id) }]))), edges: EX103.E })
  paint()
  return f.el
}

// =========================================================
// LAB 10-4 : 因子臨界グラフ判定（例 10.4・定理 10.5）どの 1 頂点を抜いても完全マッチング！
// =========================================================
const P104 = {
  C5: {
    name: 'C₅（因子臨界 ✓）',
    ids: ['v1', 'v2', 'v3', 'v4', 'v5'],
    pos: circle(['v1', 'v2', 'v3', 'v4', 'v5'], 300, 190, 130),
    E: [['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v1']],
    initX: 'v1',
  },
  K5: {
    name: 'K₅（因子臨界 ✓）',
    ids: ['v1', 'v2', 'v3', 'v4', 'v5'],
    pos: circle(['v1', 'v2', 'v3', 'v4', 'v5'], 300, 190, 130),
    E: [['v1', 'v2'], ['v1', 'v3'], ['v1', 'v4'], ['v1', 'v5'], ['v2', 'v3'], ['v2', 'v4'], ['v2', 'v5'], ['v3', 'v4'], ['v3', 'v5'], ['v4', 'v5']],
    initX: 'v1',
  },
  G1: {
    name: '例 10.4 の G₁ = K₂ ∪ K₃（非因子臨界 ✗）',
    ids: ['x1', 'u2', 't1', 't2', 't3'],
    pos: { x1: [165, 118], u2: [165, 268], t1: [330, 110], t2: [330, 276], t3: [445, 193] },
    E: [['x1', 'u2'], ['t1', 't2'], ['t2', 't3'], ['t3', 't1']],
    initX: 'x1',
  },
  G2: {
    name: '例 10.4 の G₂ = K₄ + 葉（非因子臨界 ✗）',
    ids: ['a1', 'x2', 'a3', 'a4', 'leaf'],
    pos: { a1: [195, 115], x2: [335, 115], a3: [195, 268], a4: [335, 268], leaf: [455, 115] },
    E: [['a1', 'x2'], ['a1', 'a3'], ['a1', 'a4'], ['x2', 'a3'], ['x2', 'a4'], ['a3', 'a4'], ['x2', 'leaf']],
    initX: 'x2',
  },
}

export function labFactorCritical() {
  const f = labFrame({
    title: '因子臨界グラフ実験室：どの 1 頂点 x を抜いても完全マッチングが作れる？（例 10.4・定理 10.5）',
    hint: '<b>取り除く頂点 $x$ をタップ</b>してみてね！ 残った $G-x$ に完全マッチングがあれば赤で表示されます。<b>すべての $x\\in V(G)$ で成功する</b>ときだけ $G$ は<b>因子臨界グラフ</b>（定理 10.5：任意の $U\\ne\\emptyset$ で $\\mathrm{odd}(G-U)+1\\le |U|$）です。',
    color: 'lav', no: '10-4',
  })
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 18 })
  const rx = readout('取り除いた頂点 x と G − x'), rm = readout('G − x の最大マッチング'), rt = readout('定理 10.5 の条件チェック（U ≠ ∅）'), vd = verdict('', 'mid')
  f.side.append(rx, rm, rt, vd)

  let cur = 'C5', remX = 'v1'

  function load(k) {
    cur = k
    const D = P104[k]
    remX = D.initX
    gv.load({ nodes: toNodes(D.pos, Object.fromEntries(D.ids.map((id) => [id, { label: sub(id) }]))), edges: D.E })
    paint()
  }

  function checkAllVertices(D) {
    const failed = []
    for (const x of D.ids) {
      const rem = D.ids.filter((v) => v !== x)
      const remE = D.E.filter(([a, b]) => a !== x && b !== x)
      if (maxMatching(rem, remE).size * 2 !== rem.length) failed.push(x)
    }
    return failed
  }

  function findViolatingU105(D) {
    const n = D.ids.length
    for (let mask = 1; mask < (1 << n); mask++) {
      const U = D.ids.filter((_, i) => (mask >> i) & 1)
      const { odd } = gMinusU(D.ids, D.E, new Set(U))
      if (odd + 1 > U.length) return { U, odd }
    }
    return null
  }

  function paint() {
    gv.reset()
    const D = P104[cur]
    const rem = D.ids.filter((v) => v !== remX)
    const remE = D.E.filter(([a, b]) => a !== remX && b !== remX)
    const M = maxMatching(rem, remE)
    const vm = vOfM(M)
    const okX = rem.length % 2 === 0 && M.size * 2 === rem.length

    for (const [k, e] of gv.edges) {
      if (e.a === remX || e.b === remX) gv.edgeClass(e.a, e.b, 'ghost')
      else if (M.has(k)) gv.edgeClass(e.a, e.b, 'hi')
      else gv.edgeClass(e.a, e.b, 'dim')
    }
    D.ids.forEach((id) => {
      if (id === remX) {
        gv.color(id, 'gray'); gv.nodeClass(id, 'dim', true); gv.tag(id, '×除外', 'lemon')
      } else {
        gv.color(id, vm.has(id) ? 'pink' : 'lemon')
        gv.tag(id, vm.has(id) ? 'M' : '余り!', vm.has(id) ? 'pink' : 'lemon')
      }
    })

    const failed = checkAllVertices(D)
    const badU = findViolatingU105(D)
    rx.set(`x = ${sub(remX)} を除外　⇒　|V(G − ${sub(remX)})| = ${rem.length}`)
    rm.set(`${fmtM(M)}　⇒　${okX ? 'G − x は完全マッチングを持つ ✓' : 'G − x は完全マッチングを持たない ✗'}`)
    if (!badU) {
      rt.set('すべての U ≠ ∅ で odd(G−U) + 1 ≤ |U| が成立 ✓')
    } else {
      rt.set(`違反例：U = {${badU.U.map(sub).join(', ')}} で odd(G−U)+1 = ${badU.odd}+1 = ${badU.odd + 1} ＞ ${badU.U.length} = |U| ✗`)
    }

    if (failed.length === 0) {
      vd.set(`🎉 <b>因子臨界グラフ！</b> 5 個どの頂点 $x$ を抜いても残りの 4 頂点が完全マッチングを持ちます`, 'ok')
    } else if (okX) {
      vd.set(`⚠️ $x=${sub(remX)}$ を抜いたときはたまたま組めたけれど、<b>${failed.map(sub).join(', ')} を抜くと失敗する</b>ため因子臨界グラフではない！（タップして確かめよう）`, 'mid')
    } else {
      vd.set(`🚨 $G - ${sub(remX)}$ が完全マッチングを持たない（孤立点や奇成分が残る）ため、<b>$G$ は因子臨界グラフではない！</b>`, 'ng')
    }
  }

  gv.on('nodeclick', (id) => {
    remX = id; paint()
  })

  f.ctrl.append(
    seg(['C₅（因子臨界）', 'K₅（因子臨界）', 'G₁（例 10.4 NG）', 'G₂（例 10.4 NG）'], (i) => load(['C5', 'K5', 'G1', 'G2'][i])),
    h('button.btn.sm.lm', {
      onclick: async () => {
        const D = P104[cur]
        for (const x of D.ids) {
          remX = x; paint(); gv.pulse(x, PAL.lav)
          await sleep(420)
        }
        if (checkAllVertices(D).length === 0) confetti()
      },
    }, '▶ 全頂点 x を順番にテスト！')
  )
  load('C5')
  return f.el
}

// =========================================================
// LAB 10-5 : 奇耳分解アニメーター（定理 10.6 Lovász・例 10.5）G₀ → G₁ → G₂ → G₃ → G₄
// =========================================================
const EX105 = {
  pos: {
    c1: [270, 128], c2: [358, 185], c3: [326, 292], c4: [214, 292], c5: [182, 185],
    b1: [446, 128], b2: [446, 183], b3: [446, 238], b4: [446, 292],
    d1: [110, 118], d2: [182, 118],
    f1: [175, 58], f2: [270, 58],
  },
  steps: [
    {
      name: 'G₀（奇閉路 C₅）',
      V: ['c1', 'c2', 'c3', 'c4', 'c5'],
      E: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1']],
      earE: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1']],
      desc: '出発点 G₀：位数 5（奇数）の閉路 C₅',
    },
    {
      name: 'G₁（+ 長さ 5 の奇耳道）',
      V: ['c1', 'c2', 'c3', 'c4', 'c5', 'b1', 'b2', 'b3', 'b4'],
      E: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1'], ['c1', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'c3']],
      earE: [['c1', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'c3']],
      desc: '奇耳 P₁（長さ 5 の道 c₁-b₁-b₂-b₃-b₄-c₃、両端のみ G₀ に属す）を追加',
    },
    {
      name: 'G₂（+ 長さ 3 の閉奇耳）',
      V: ['c1', 'c2', 'c3', 'c4', 'c5', 'b1', 'b2', 'b3', 'b4', 'd1', 'd2'],
      E: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1'], ['c1', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'c3'], ['c5', 'd1'], ['d1', 'd2'], ['d2', 'c5']],
      earE: [['c5', 'd1'], ['d1', 'd2'], ['d2', 'c5']],
      desc: '奇耳 P₂（長さ 3 の閉路 c₅-d₁-d₂-c₅、1 頂点 c₅ のみ G₁ と共有！）を追加',
    },
    {
      name: 'G₃（+ 長さ 1 の奇耳＝辺）',
      V: ['c1', 'c2', 'c3', 'c4', 'c5', 'b1', 'b2', 'b3', 'b4', 'd1', 'd2'],
      E: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1'], ['c1', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'c3'], ['c5', 'd1'], ['d1', 'd2'], ['d2', 'c5'], ['c4', 'b3']],
      earE: [['c4', 'b3']],
      desc: '奇耳 P₃（長さ 1 の道＝単一辺 c₄b₃、内点 0 個も立派な奇数長！）を追加',
    },
    {
      name: 'G₄ = G（+ 長さ 3 の奇耳道）',
      V: ['c1', 'c2', 'c3', 'c4', 'c5', 'b1', 'b2', 'b3', 'b4', 'd1', 'd2', 'f1', 'f2'],
      E: [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c4', 'c5'], ['c5', 'c1'], ['c1', 'b1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b4'], ['b4', 'c3'], ['c5', 'd1'], ['d1', 'd2'], ['d2', 'c5'], ['c4', 'b3'], ['d1', 'f1'], ['f1', 'f2'], ['f2', 'c1']],
      earE: [['d1', 'f1'], ['f1', 'f2'], ['f2', 'c1']],
      desc: '奇耳 P₄（長さ 3 の道 d₁-f₁-f₂-c₁）を追加して G = G₄（位数 13）が完成！',
    },
  ],
}

export function labOddEar() {
  const f = labFrame({
    title: '奇耳分解ビルダー：奇閉路 + 奇耳で因子臨界グラフを育てよう！（定理 10.6・例 10.5）',
    hint: 'ステップボタンで例 10.5 の $G_0\\to G_1\\to G_2\\to G_3\\to G_4$ を進められます。さらに<b>どの段階でも任意の頂点 $x$ をタップ</b>すると、$G_i - x$ の完全マッチングが即座に構成されます（奇耳の内点は偶数個だから、耳の中だけでペアにするか両端へ逃がすかを選べる！）。',
    color: 'mint', no: '10-5',
  })
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 15 })
  const rs = readout('現在の構成ステップ'), rm = readout('頂点 x を抜いた Gᵢ − x の完全マッチング'), vd = verdict('', 'mid')
  f.side.append(rs, rm, vd)

  let stIdx = 4, remX = null

  function loadStep(idx, keepX = false) {
    stIdx = idx
    const S = EX105.steps[idx]
    if (!keepX || !S.V.includes(remX)) remX = null
    gv.load({ nodes: toNodes(Object.fromEntries(S.V.map((id) => [id, EX105.pos[id]])), Object.fromEntries(S.V.map((id) => [id, { label: sub(id) }]))), edges: S.E })
    paint()
  }

  function paint() {
    gv.reset()
    const S = EX105.steps[stIdx]
    const earSet = new Set(S.earE.map(([a, b]) => ek(a, b)))
    rs.set(`${S.name}（位数 ${S.V.length}・サイズ ${S.E.length}）<br>${S.desc}`)

    if (!remX) {
      for (const [k, e] of gv.edges) if (earSet.has(k)) gv.edgeClass(e.a, e.b, 'hi3')
      S.V.forEach((id) => {
        const inEar = S.earE.some(([a, b]) => a === id || b === id)
        gv.color(id, inEar ? 'sky' : 'white')
      })
      rm.set('（上のグラフの好きな頂点 x をタップすると Gᵢ − x の完全マッチングを表示！）')
      vd.set(`✨ 青い辺がいま追加した<b>奇耳</b>（長さ ${S.earE.length}・奇数）。定理 10.6（Lovász）より $G_${stIdx}$ は確実に<b>因子臨界グラフ</b>！`, 'ok')
      return
    }

    const rem = S.V.filter((v) => v !== remX)
    const remE = S.E.filter(([a, b]) => a !== remX && b !== remX)
    const M = maxMatching(rem, remE)
    for (const [k, e] of gv.edges) {
      if (e.a === remX || e.b === remX) gv.edgeClass(e.a, e.b, 'ghost')
      else if (M.has(k)) gv.edgeClass(e.a, e.b, 'hi')
      else gv.edgeClass(e.a, e.b, 'dim')
    }
    S.V.forEach((id) => {
      if (id === remX) { gv.color(id, 'lemon'); gv.nodeClass(id, 'dim', true); gv.tag(id, '×x', 'lemon') }
      else { gv.color(id, 'pink'); gv.tag(id, 'M', 'pink') }
    })
    rm.set(`x = ${sub(remX)} を除外 ⇒ 完全マッチング ${fmtM(M)}`)
    vd.set(`🎉 $G_${stIdx} - ${sub(remX)}$（残り ${rem.length} 頂点）にぴったり ${M.size} 組の完全マッチングが存在！ 他の頂点もタップして試してみよう`, 'ok')
  }

  gv.on('nodeclick', (id) => {
    remX = remX === id ? null : id
    paint()
  })

  const sg = seg(['G₀ (C₅)', 'G₁ (+道5)', 'G₂ (+閉3)', 'G₃ (+辺1)', 'G₄ (完成)'], (i) => loadStep(i), 4)
  f.ctrl.append(
    sg,
    h('button.btn.sm.pk', {
      onclick: () => {
        const S = EX105.steps[stIdx]
        const curIdx = remX ? S.V.indexOf(remX) : -1
        remX = S.V[(curIdx + 1) % S.V.length]
        paint()
      },
    }, '🎯 抜く頂点 x を次々テスト'),
    h('button.btn.sm', { onclick: () => { remX = null; paint() } }, '奇耳ハイライトに戻す')
  )
  loadStep(4)
  return f.el
}

// =========================================================
// 解答 LAB : 10.1 やってみよう（スライド p.9：左グラフの完全マッチング & 右グラフの Tutte 集合）
// =========================================================
export const EX101_TRY = {
  ids: ['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7', 'v8', 'v9', 'v10'],
  L: {
    name: '左のグラフ G_L（完全マッチングあり）',
    E: [
      ['v1', 'v5'], ['v1', 'v6'], ['v1', 'v8'],
      ['v2', 'v3'], ['v2', 'v7'], ['v2', 'v9'],
      ['v4', 'v5'], ['v4', 'v6'], ['v4', 'v10'],
      ['v5', 'v8'],
      ['v6', 'v7'],
      ['v7', 'v8'], ['v7', 'v9'], ['v7', 'v10'],
    ],
    PM: [['v1', 'v6'], ['v2', 'v3'], ['v4', 'v10'], ['v5', 'v8'], ['v7', 'v9']],
  },
  R: {
    name: '右のグラフ G_R（Tutte 集合あり・完全マッチングなし）',
    E: [
      ['v1', 'v4'], ['v1', 'v5'], ['v1', 'v6'], ['v1', 'v8'], ['v1', 'v10'],
      ['v2', 'v3'], ['v2', 'v7'], ['v2', 'v9'],
      ['v3', 'v9'],
      ['v4', 'v5'], ['v4', 'v6'], ['v4', 'v7'], ['v4', 'v9'], ['v4', 'v10'],
      ['v5', 'v7'],
      ['v7', 'v8'], ['v7', 'v9'], ['v7', 'v10'],
    ],
    TutteU: ['v1', 'v4', 'v7'],
  },
}

export function labTutteAnswer() {
  const f = labFrame({
    title: '解答ラボ：10.1 やってみよう（左＝一意な完全マッチング ／ 右＝一意な Tutte 集合）',
    hint: '頂点は上段左から時計回りに $v_1, v_2, \\dots, v_{10}$。左のグラフ $G_L$ では<b>完全マッチング $M$</b> を自分でタップして作るかワンタップ表示でき、右のグラフ $G_R$ では<b>Tutte 集合 $U=\\{v_1,v_4,v_7\\}$</b> を抜くと 5 個の奇成分に砕ける様子を直接確認できます！',
    color: 'mint', no: 'A10',
  })
  const pos = circle(EX101_TRY.ids, 300, 190, 145, -Math.PI / 2 - Math.PI / 10)
  const gv = new GraphView(f.canvas, { w: W, h: H, r: 17 })
  const r1 = readout('対象グラフと操作モード'), r2 = readout('現在の状態（マッチング M または G − U）'), vd = verdict('', 'mid')
  f.side.append(r1, r2, vd)

  let side = 'L' // 'L' or 'R'
  let M = new Set(), U = new Set()

  function loadSide(sKey, showAns = true) {
    side = sKey
    const D = EX101_TRY[sKey]
    gv.load({ nodes: toNodes(pos, Object.fromEntries(EX101_TRY.ids.map((id) => [id, { label: sub(id) }]))), edges: D.E })
    if (sKey === 'L') {
      M = showAns ? new Set(D.PM.map(([a, b]) => ek(a, b))) : new Set()
      U.clear()
    } else {
      U = showAns ? new Set(D.TutteU) : new Set()
      M.clear()
    }
    paint()
  }

  function paint() {
    gv.reset()
    if (side === 'L') {
      const vm = vOfM(M)
      for (const [k, e] of gv.edges) {
        if (M.has(k)) gv.edgeClass(e.a, e.b, 'hi')
        else if (M.size === 5) gv.edgeClass(e.a, e.b, 'dim')
      }
      EX101_TRY.ids.forEach((id) => {
        const sat = vm.has(id)
        gv.color(id, sat ? 'pink' : 'white')
        if (id === 'v3') gv.tag(id, sat ? 'M(葉)' : '次数1!', sat ? 'pink' : 'lemon')
        else if (sat) gv.tag(id, 'M', 'pink')
      })
      r1.set('【左のグラフ G_L】（位数 10・サイズ 14）｜ 辺タップで M を編集')
      r2.set(`M = ${fmtM(M)}（被覆：${vm.size} / 10 頂点）`)
      if (M.size === 5) {
        vd.set(`🎉 <b>完全マッチングが存在！</b> $M = \\{v_1v_6,\\ v_2v_3,\\ v_4v_{10},\\ v_5v_8,\\ v_7v_9\\}$（実はこのグラフの完全マッチングはこの 1 通りだけ！）`, 'ok')
      } else {
        vd.set(`ヒント：次数 1 の $v_3$ は $v_2v_3$ が確定！ 続けて次数が小さい $v_9, v_{10}$ の順に決めると芋づる式に見つかります`, 'mid')
      }
    } else {
      const { odds, evens, odd } = gMinusU(EX101_TRY.ids, EX101_TRY.R.E, U)
      odds.forEach((c) => gv.blob(c, 'rgba(142,201,255,.38)', 21))
      evens.forEach((c) => gv.blob(c, 'rgba(255,143,177,.25)', 21))
      for (const [, e] of gv.edges) if (U.has(e.a) || U.has(e.b)) gv.edgeClass(e.a, e.b, 'ghost')
      EX101_TRY.ids.forEach((id) => {
        if (U.has(id)) { gv.color(id, 'lemon'); gv.nodeClass(id, 'dim', true); gv.tag(id, 'U', 'lemon') }
      })
      odds.forEach((c) => c.forEach((id) => { gv.color(id, 'sky'); gv.tag(id, `奇(${c.length})`, 'sky') }))
      evens.forEach((c) => c.forEach((id) => { gv.color(id, 'pink'); gv.tag(id, `偶(${c.length})`, 'pink') }))

      r1.set('【右のグラフ G_R】（位数 10・サイズ 18）｜ 頂点タップで U を編集')
      const uStr = U.size ? `{ ${EX101_TRY.ids.filter((v) => U.has(v)).map(sub).join(', ')} }` : '∅'
      const compStr = odds.map((c) => `{${c.map(sub).join(',')}}`).join(', ')
      r2.set(`U = ${uStr}（|U| = ${U.size}） ／ odd(G_R − U) = ${odd}${odds.length ? `：${compStr}` : ''}`)
      if (odd > U.size) {
        vd.set(`🚨 <b>完全マッチングを持たない！</b> $U=${uStr}$ に対して $\\mathrm{odd}(G_R-U)=${odd} > ${U.size}=|U|$ なので $U$ は <b>Tutte 集合</b>（定理 10.1）！`, 'ok')
      } else {
        vd.set(`頂点をタップして $\\mathrm{odd}(G_R-U) > |U|$ となる Tutte 集合 $U$ を作ろう（ヒント：たくさんの辺が集まるハブ頂点 $v_1, v_4, v_7$ に注目！）`, 'mid')
      }
    }
  }

  gv.on('edgeclick', (e) => {
    if (side !== 'L') return
    if (M.has(e.key)) { M.delete(e.key); paint(); return }
    const vm = vOfM(M)
    if (vm.has(e.a) || vm.has(e.b)) { toast('すでに別の辺でマッチしている頂点です！'); return }
    M.add(e.key); paint()
    if (M.size === 5) confetti()
  })

  gv.on('nodeclick', (id) => {
    if (side !== 'R') { toast('左グラフでは「辺」をタップしてマッチングを選んでね！'); return }
    U.has(id) ? U.delete(id) : U.add(id)
    paint()
  })

  const sg = seg(['① 左のグラフ G_L（完全マッチング）', '② 右のグラフ G_R（Tutte 集合）'], (i) => loadSide(i === 0 ? 'L' : 'R', true))
  f.ctrl.append(
    sg,
    h('button.btn.sm.pk', {
      onclick: () => {
        if (side === 'L') { M = new Set(EX101_TRY.L.PM.map(([a, b]) => ek(a, b))); paint(); confetti() }
        else { U = new Set(EX101_TRY.R.TutteU); paint() }
      },
    }, '✨ 模範解答を表示'),
    h('button.btn.sm', {
      onclick: () => { M.clear(); U.clear(); paint() },
    }, '白紙から自分で試す')
  )
  loadSide('L', true)
  return f.el
}
