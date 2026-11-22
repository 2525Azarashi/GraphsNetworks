import { h, s, math, kt } from '../lib/ui.js'
import { PAL } from '../lib/graph.js'

// Theorem dependency network (the course itself as a graph!)
const N = [
  // id, label, lec, kind, desc
  ['def-g', 'グラフの定義', 1, 'def', 'グラフ $G=(V,E)$：$V$ と、その 2 元部分集合の集合 $E$ の組。'],
  ['def-iso', '同型', 1, 'def', '隣接関係を両方向に保つ全単射 $\\varphi$ が存在すること。'],
  ['def-deg', '近傍・次数', 1, 'def', '$\\deg_G(x)=|N_G(x)|=|E_G(x)|$。'],
  ['t11', '握手補題 1.1', 1, 'thm', '$\\sum\\deg_G(x)=2|E(G)|$。'],
  ['c111', '奇点定理', 1, 'thm', '奇点は偶数個。'],
  ['c112', '系 1.1.2', 1, 'thm', '奇数 $k$ の $k$-正則グラフは位数が偶数。'],
  ['t12', '定理 1.2', 1, 'thm', '位数 $n$ の $k$-正則グラフが存在 ⟺ $n,k$ の一方が偶数。'],
  ['def-seq', '次数列', 1, 'def', '次数を並べた数列。同型 ⟹ 次数列一致（逆は偽）。'],
  ['t13', 'Havel–Hakimi 1.3', 1, 'thm', '先頭 $\\Delta$ を除き、続く $\\Delta$ 個から 1 引いてもグラフ的か。'],
  ['a11', 'アルゴリズム 1.1', 1, 'thm', 'グラフ的判定。$O(n^2\\log n)$。'],
  ['def-sub', '部分グラフ', 2, 'def', '$V(H)\\subseteq V(G),\\ E(H)\\subseteq E(G)$。全域・誘導も。'],
  ['t21', '定理 2.1', 2, 'thm', '$\\delta(H)\\ge d(G)/2$ の部分グラフ $H$ が存在。'],
  ['def-comp', '補グラフ', 2, 'def', '$\\deg_{\\overline G}(x)=n-1-\\deg_G(x)$。'],
  ['def-path', '道・閉路', 2, 'def', '$P_n$（長さ $n-1$）、$C_n$（長さ $n$）。'],
  ['t22', '定理 2.2', 2, 'thm', '長さ $\\ge\\delta(G)$ の道を含む（最長道の端点を見る）。'],
  ['t23', '定理 2.3', 2, 'thm', '$\\delta\\ge2$ なら長さ $\\ge\\delta+1$ の閉路を含む。'],
  ['def-bip', '多部グラフ', 2, 'def', '部集合内に辺がない。$K_{m,n}$、星 $K_{1,n}$。'],
  ['t24', '定理 2.4', 2, 'thm', '2 部グラフ ⟺ 奇閉路を含まない。'],
  ['def-walk', '歩道', 3, 'def', '頂点と辺の交互列。重複OK。'],
  ['p31', '命題 3.1', 3, 'thm', '最短の $x$-$y$ 歩道は $x$-$y$ 道。'],
  ['def-conn', '連結性', 3, 'def', '任意の 2 頂点を結ぶ歩道（道）がある。'],
  ['t32', '定理 3.2', 3, 'thm', '$G$ か $\\overline G$ の少なくとも一方は連結。'],
  ['def-dist', '距離・離心数', 3, 'def', '$\\mathrm{dist}$、$\\mathrm{ecc}$、$\\mathrm{rad}$、$\\mathrm{diam}$。'],
  ['t33', '定理 3.3', 3, 'thm', '$\\mathrm{rad}\\le\\mathrm{diam}\\le2\\,\\mathrm{rad}$。'],
  ['def-tree', '林・木・葉', 3, 'def', '閉路なし＝林、連結な林＝木、次数 1＝葉。'],
  ['t34', '定理 3.4', 3, 'thm', '位数 $\\ge2$ の木は葉を 2 つ以上持つ。'],
  ['p35', '命題 3.5', 3, 'thm', '木から葉を除いても木。'],
  ['t36', '定理 3.6', 3, 'thm', '$|E(T)|=|V(T)|-1$。'],
  ['t37', '定理 3.7', 3, 'thm', '木 ⟺ 道が一意 ⟺ 極小連結 ⟺ 極大無閉路。'],
  ['t38', '定理 3.8', 3, 'thm', '連結グラフは全域木を持つ。'],
  ['def-cut', '切断点・橋', 4, 'def', '$c(G-x)>c(G)$ の頂点、$c(G-e)>c(G)$ の辺。'],
  ['def-vcut', '頂点切断', 4, 'def', '$G-S$ が非連結となる $S\\subseteq V(G)$。'],
  ['def-kappa', 'k-連結・連結度', 4, 'def', '位数 $\\ge k+1$、頂点切断の大きさ $\\ge k$。最大の $k$ が $\\kappa(G)$。'],
  ['t41', '定理 4.1', 4, 'thm', '$\\kappa(G)\\le\\delta(G)$。'],
  ['def-block', 'ブロック', 4, 'def', '極大な $K_1$・$K_2$・2-連結誘導部分グラフ。'],
  ['p42', '命題 4.2', 4, 'thm', '異なるブロックの共有頂点は高々 1 個。'],
  ['p43', '命題 4.3', 4, 'thm', '各辺はちょうど 1 個のブロックに含まれる。'],
  ['t44', '定理 4.4', 4, 'thm', 'ブロック林 $B(G)$ は林。'],
  ['def-ear', '耳・耳の追加', 4, 'def', '内点の次数がすべて 2 の道。'],
  ['p45', '命題 4.5', 4, 'thm', '2-連結に耳を追加しても 2-連結。'],
  ['t46', '定理 4.6', 4, 'thm', '2-連結 ⟺ 耳分解をもつ。'],
  ['def-lk', '局所連結度', 5, 'def', '$\\kappa_G(x,y)$：$x$-$y$ 頂点切断の最小の大きさ。'],
  ['def-id', '内素な道', 5, 'def', '$x,y$ 以外に共通頂点をもたない $x$-$y$ 道。'],
  ['p51', '命題 5.1', 5, 'thm', '内素な道 $k$ 本 ⟹ $\\kappa_G(x,y)\\ge k$。'],
  ['def-con', '縮約', 5, 'def', '$G/X$：$X$ を 1 頂点にまとめる。'],
  ['t52', 'Menger 5.2', 5, 'thm', '$\\kappa_G(x,y)$＝内素な $x$-$y$ 道の最大本数。'],
  ['t53', 'Whitney 5.3', 5, 'thm', '$k$-連結 ⟺ 任意の 2 頂点間に内素な道 $k$ 本。'],
  ['def-multi', '多重グラフ', 6, 'def', '$G=(V,E,\\varphi)$：多重辺・ループを許す。ループは次数 2。'],
  ['def-trail', '小径・閉小径', 6, 'def', '辺が重複しない（閉）歩道。'],
  ['def-euler', 'オイラー周遊', 6, 'def', '全辺を使う閉小径。準オイラー周遊は端点が異なる。'],
  ['t61', '定理 6.1', 6, 'thm', '連結：オイラー周遊あり ⟺ 全頂点が偶点。'],
  ['c611', '系 6.1.1', 6, 'thm', '連結：準オイラー周遊あり ⟺ 奇点ちょうど 2 個。'],
  ['t62', '定理 6.2', 6, 'thm', '全頂点が偶点なら、延ばせるだけ延ばした小径は出発点で止まる。'],
  ['a61', 'Hierholzer 6.1', 6, 'thm', '閉小径を差し込んでオイラー周遊を構成。'],
  ['t63', '定理 6.3/6.4', 6, 'thm', 'アルゴリズム 6.1 は正しく、$O(|E|)$ 時間。'],
  ['def-ham', 'ハミルトン閉路', 7, 'def', '全頂点をちょうど 1 回ずつ通る閉路（道）。もつグラフがハミルトングラフ。'],
  ['t71', '定理 7.1', 7, 'thm', 'ハミルトングラフなら、空でない任意の $S$ で $c(G-S)\\le|S|$。'],
  ['c711', '系 7.1.1/7.1.2', 7, 'thm', 'ハミルトングラフは 2-連結で、橋をもたない。'],
  ['t72', 'Dirac 7.2', 7, 'thm', '$n\\ge3,\\ \\delta(G)\\ge n/2$ ⟹ ハミルトングラフ。'],
  ['t73', 'Ore 7.3', 7, 'thm', '非隣接な任意の $x,y$ で $\\deg x+\\deg y\\ge n$ ⟹ ハミルトングラフ。'],
  ['t74', 'Bondy–Chvátal 7.4', 7, 'thm', '$G$ がハミルトン ⟺ 閉包 $\\mathrm{cl}(G)$ がハミルトン。'],
  ['t75', '定理 7.5', 7, 'thm', '2 部グラフがハミルトングラフ ⟹ $|A|=|B|$。'],
  ['c751', '系 7.5.1/7.5.2', 7, 'thm', '$K_{m,n}$ がハミルトン ⟺ $m=n\\ge2$。位数は偶数。'],
  ['def-tsp', '巡回セールスマン問題', 7, 'def', '最短のハミルトン閉路を求める問題。'],
  ['t76', '定理 7.6', 7, 'thm', 'TSP の判定版は NP 完全（多項式時間の厳密解法は未発見）。'],
  ['def-match', 'マッチング', 9, 'def', '互いに端点を共有しない辺部分集合 $M\\subseteq E(G)$。$(V(M),M)$ は 1-正則。'],
  ['def-maxm', '極大・最大・完全', 9, 'def', '完全 ⟹ 最大（$|M|=\\alpha\'(G)$）⟹ 極大。逆は偽。'],
  ['def-aug', '交互道・増大道', 9, 'def', '$M$ と $E\\setminus M$ を交互に通る道。両端が $V(M)$ 外なら $M$-増大道。'],
  ['t91', 'Berge 9.1', 9, 'thm', '$M$ が最大マッチング ⟺ $G$ は $M$-増大道を持たない。'],
  ['t92', '結婚定理 9.2', 9, 'thm', '2 部グラフ $G(X,Y)$ が $X$ 被覆マッチングを持つ ⟺ $\\forall U\\subseteq X,\\ |N_G(U)|\\ge|U|$。'],
  ['c921', '系 9.2.1', 9, 'thm', '$G(X,Y)$ が完全マッチングを持つ ⟺ $|X|=|Y|$ かつ Hall の条件。'],
  ['def-oddc', '奇成分・偶成分', 10, 'def', '位数奇数の連結成分の個数が $\\mathrm{odd}(G)$、偶数が $\\mathrm{even}(G)$。$c(G)=\\mathrm{odd}+\\mathrm{even}$。'],
  ['def-fac', 'k-因子・Tutte集合', 10, 'def', '$k$-正則全域部分グラフが $k$-因子（1-因子＝完全マッチング）。$\\mathrm{odd}(G-U)>|U|$ なる $U$ が Tutte 集合。'],
  ['t101', '1-因子定理 10.1', 10, 'thm', 'Tutte：$G$ が完全マッチングを持つ ⟺ $\\forall U\\subseteq V(G),\\ \\mathrm{odd}(G-U)\\le|U|$。'],
  ['t102', '定理 10.2', 10, 'thm', '$|V(G)|\\equiv |U|+\\mathrm{odd}(G-U)\\pmod 2$。偶数位数の Tutte 集合は $\\mathrm{odd}(G-U)\\ge|U|+2$。'],
  ['t103', 'Petersen 10.3', 10, 'thm', '橋を持たない連結なキュービックグラフは完全マッチングを持つ。'],
  ['c1031', '系 10.3.1', 10, 'thm', '橋を持たない連結キュービックグラフは 2-因子（頂点分割する閉路族）を持つ。'],
  ['t104', 'Tutte–Berge 10.4', 10, 'thm', '$\\alpha\'(G)=(|V(G)|-\\max_U(\\mathrm{odd}(G-U)-|U|))/2$。'],
  ['def-fc', '因子臨界・奇耳', 10, 'def', '任意の $x$ で $G-x$ が完全マッチングを持つグラフ。奇数長の道・1頂点共有奇閉路が奇耳。'],
  ['t105', '定理 10.5', 10, 'thm', '$G$ が因子臨界 ⟺ 任意の $U\\ne\\emptyset$ で $\\mathrm{odd}(G-U)+1\\le|U|$。'],
  ['t106', 'Lovász 10.6', 10, 'thm', '位数 $\\ge3$ の $G$ が因子臨界 ⟺ 奇閉路から奇耳の追加を繰り返して構成できる。'],
]
const L = [
  ['def-g', 'def-iso'], ['def-g', 'def-deg'], ['def-deg', 't11'], ['t11', 'c111'], ['c111', 'c112'], ['c112', 't12'], ['def-deg', 'def-seq'], ['def-iso', 'def-seq'], ['t11', 't13'], ['def-seq', 't13'], ['t13', 'a11'],
  ['def-g', 'def-sub'], ['def-sub', 't21'], ['t11', 't21'], ['def-sub', 'def-comp'], ['def-deg', 'def-comp'], ['def-sub', 'def-path'], ['def-path', 't22'], ['def-deg', 't22'], ['t22', 't23'], ['def-path', 'def-bip'], ['def-bip', 't24'], ['def-path', 't24'],
  ['def-walk', 'p31'], ['def-path', 'p31'], ['p31', 'def-conn'], ['def-conn', 't32'], ['def-comp', 't32'], ['p31', 'def-dist'], ['def-dist', 't33'], ['def-dist', 't24'],
  ['def-conn', 'def-tree'], ['def-path', 'def-tree'], ['t22', 't34'], ['t23', 't34'], ['def-tree', 't34'], ['t34', 'p35'], ['t34', 't36'], ['p35', 't36'], ['def-tree', 't37'], ['t37', 't38'], ['def-sub', 't38'],
  ['def-conn', 'def-cut'], ['def-conn', 'def-vcut'], ['def-vcut', 'def-kappa'], ['def-kappa', 't41'], ['def-deg', 't41'], ['def-kappa', 'def-block'], ['def-sub', 'def-block'],
  ['def-block', 'p42'], ['p42', 'p43'], ['p43', 't44'], ['def-cut', 't44'], ['def-tree', 't44'], ['def-path', 'def-ear'], ['def-ear', 'p45'], ['def-kappa', 'p45'],
  ['p45', 't46'], ['t41', 't46'], ['t23', 't46'],
  ['def-vcut', 'def-lk'], ['def-kappa', 'def-lk'], ['def-path', 'def-id'], ['def-lk', 'p51'], ['def-id', 'p51'], ['def-sub', 'def-con'],
  ['p51', 't52'], ['def-con', 't52'], ['t52', 't53'], ['def-kappa', 't53'],
  ['def-g', 'def-multi'], ['def-walk', 'def-trail'], ['def-multi', 'def-trail'], ['def-trail', 'def-euler'], ['def-euler', 't61'], ['c111', 't61'], ['def-conn', 't61'],
  ['t61', 'c611'], ['c111', 'c611'], ['def-trail', 't62'], ['t62', 'a61'], ['a61', 't63'], ['t63', 't61'],
  ['def-path', 'def-ham'], ['def-ham', 't71'], ['def-vcut', 't71'], ['t71', 'c711'], ['def-kappa', 'c711'],
  ['def-deg', 't72'], ['def-ham', 't72'], ['t72', 't73'], ['def-deg', 't73'], ['t73', 't74'], ['def-ham', 't74'],
  ['def-bip', 't75'], ['def-ham', 't75'], ['t75', 'c751'], ['t24', 'c751'],
  ['def-ham', 'def-tsp'], ['def-tsp', 't76'], ['t74', 't76'],
  ['def-g', 'def-match'], ['def-sub', 'def-match'], ['def-match', 'def-maxm'], ['def-match', 'def-aug'], ['def-path', 'def-aug'],
  ['def-maxm', 't91'], ['def-aug', 't91'],
  ['def-bip', 't92'], ['def-deg', 't92'], ['t91', 't92'], ['def-aug', 't92'], ['t92', 'c921'], ['def-maxm', 'c921'],
  ['def-conn', 'def-oddc'], ['def-sub', 'def-fac'], ['def-maxm', 'def-fac'], ['def-oddc', 'def-fac'],
  ['c921', 't101'], ['def-fac', 't101'], ['def-oddc', 't101'], ['def-oddc', 't102'], ['t102', 't101'],
  ['t101', 't103'], ['c111', 't103'], ['def-cut', 't103'], ['t103', 'c1031'], ['def-fac', 'c1031'],
  ['t101', 't104'], ['def-maxm', 't104'],
  ['def-maxm', 'def-fc'], ['def-ear', 'def-fc'], ['def-fc', 't105'], ['t101', 't105'], ['def-fc', 't106'], ['t46', 't106'],
]
const COL = { 1: PAL.pink, 2: PAL.mint, 3: PAL.sky, 4: PAL.lav, 5: PAL.peach, 6: PAL.lemon, 7: PAL.aqua, 9: PAL.coral, 10: PAL.lime }
const BAND = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 9: 7, 10: 8 }

export async function render(app) {
  document.title = '定理マップ — てん と せん'
  const W = 1980, H = 860
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '定理の依存関係マップ' })
  const gL = s('g'), gN = s('g'); svg.append(gL, gN)
  const panel = h('div.map-panel')
  const wrap = h('div.map-wrap', svg,
    h('div.map-legend', h('div.eyebrow', 'Theorem Map'), h('div.ttl', kt('授業そのものが、', '', 200, 50), h('br'), kt('ひとつのグラフ。', '', 600, 50)),
      h('p', '定義（点線）→ 定理（実線）の依存関係。ノードをタップすると内容と “つながり” が光ります。ドラッグもできます。'),
      h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [1, 2, 3, 4, 5, 6, 7, 9, 10].map((n) => h('span.chip', { style: { fontFamily: 'var(--f-round)' } }, h('i', { style: { background: COL[n] } }), `第${n}回`)))),
    panel)
  app.append(wrap)
  // positions: initial by lecture band
  const nodes = N.map(([id, label, lec, kind, desc], i) => ({ id, label, lec, kind, desc, x: 220 + (BAND[lec] ?? (lec - 1)) * 200 + (Math.random() - .5) * 180, y: 200 + Math.random() * 500, vx: 0, vy: 0 }))
  const idx = Object.fromEntries(nodes.map((n, i) => [n.id, i]))
  const links = L.map(([a, b]) => ({ a: idx[a], b: idx[b], el: s('line', { class: 'ml' }) }))
  links.forEach((l) => gL.append(l.el))
  nodes.forEach((n) => {
    const g = s('g', { class: 'mn ' + n.kind, tabindex: 0 })
    const c = s('circle', { r: n.kind === 'thm' ? 13 : 11, fill: n.kind === 'thm' ? COL[n.lec] : PAL.white })
    if (n.kind === 'def') c.setAttribute('stroke', PAL.ink)
    const t = s('text', { y: 30, 'text-anchor': 'middle' }, n.label)
    g.append(c, t); gN.append(g); n.el = g
    g.addEventListener('pointerdown', (ev) => { drag = n; n.moved = false; svg.setPointerCapture(ev.pointerId) })
    g.addEventListener('keydown', (e) => e.key === 'Enter' && select(n))
    // entrance
    g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 300 + Math.random() * 700, fill: 'backwards' })
  })
  let drag = null, alive = true, sel = null, temp = 1
  const toLocal = (ev) => { const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()) }
  svg.addEventListener('pointermove', (ev) => { if (!drag) return; const p = toLocal(ev); drag.x = p.x; drag.y = p.y; drag.moved = true; temp = Math.max(temp, .3) })
  svg.addEventListener('pointerup', () => { if (drag && !drag.moved) select(drag); drag = null })
  svg.addEventListener('pointerdown', (ev) => { if (!ev.target.closest('.mn')) select(null) })
  function select(n) {
    sel = n
    const nb = new Set()
    links.forEach((l) => { const on = n && (nodes[l.a] === n || nodes[l.b] === n); l.el.classList.toggle('hi', !!on); if (on) { nb.add(l.a); nb.add(l.b) } })
    nodes.forEach((m, i) => m.el.classList.toggle('dim', !!n && !nb.has(i)))
    if (!n) { panel.classList.remove('on'); return }
    const pre = links.filter((l) => nodes[l.b] === n).map((l) => nodes[l.a].label)
    const post = links.filter((l) => nodes[l.a] === n).map((l) => nodes[l.b].label)
    panel.innerHTML = ''
    panel.append(h('div.chip', h('i', { style: { background: COL[n.lec] } }), `第${n.lec}回 ・ ${n.kind === 'thm' ? '定理・命題' : '定義'}`),
      h('h3', { style: { fontSize: '22px', fontWeight: 900, margin: '10px 0 6px' } }, n.label),
      h('p', { html: n.desc, style: { fontSize: '15px' } }),
      pre.length ? h('p', { style: { fontSize: '13px', color: 'var(--ink-2)', marginTop: '10px' } }, h('b', 'つかうもの：'), pre.join('、')) : null,
      post.length ? h('p', { style: { fontSize: '13px', color: 'var(--ink-2)', marginTop: '4px' } }, h('b', 'つながる先：'), post.join('、')) : null,
      h('a.btn.sm.pk', { href: `/lec/${n.lec}`, 'data-link': '', style: { marginTop: '14px' } }, `第${n.lec}回で学ぶ →`))
    math(panel)
    panel.classList.add('on')
    n.el.querySelector('circle').animate([{ r: 13 }, { r: 22 }, { r: 13 }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' })
  }
  function tick() {
    if (!alive) return
    // forces
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const A = nodes[i], B = nodes[j]; let dx = A.x - B.x, dy = A.y - B.y; let d2 = dx * dx + dy * dy + .01; const f = 5200 / d2
      const d = Math.sqrt(d2); dx /= d; dy /= d
      A.vx += dx * f; A.vy += dy * f; B.vx -= dx * f; B.vy -= dy * f
    }
    links.forEach(({ a, b }) => { const A = nodes[a], B = nodes[b]; const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) + .01; const f = (d - 95) * 0.02; A.vx += dx / d * f; A.vy += dy / d * f; B.vx -= dx / d * f; B.vy -= dy / d * f })
    nodes.forEach((n) => { const tx = 220 + (BAND[n.lec] ?? (n.lec - 1)) * 200; n.vx += (tx - n.x) * 0.004; n.vy += (H / 2 + 20 - n.y) * 0.003 })
    nodes.forEach((n) => { if (n === drag) { n.vx = n.vy = 0; return } n.vx *= .78; n.vy *= .78; n.x += n.vx * temp; n.y += n.vy * temp; n.x = Math.max(40, Math.min(W - 40, n.x)); n.y = Math.max(50, Math.min(H - 50, n.y)) })
    temp = Math.max(.06, temp * .995)
    links.forEach((l) => { const A = nodes[l.a], B = nodes[l.b]; l.el.setAttribute('x1', A.x); l.el.setAttribute('y1', A.y); l.el.setAttribute('x2', B.x); l.el.setAttribute('y2', B.y) })
    nodes.forEach((n) => n.el.setAttribute('transform', `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`))
    requestAnimationFrame(tick)
  }
  tick()
  app.append(h('footer.foot', { style: { marginTop: 0 } }, h('div.wrap.foot-in', h('p', `定義 ${N.filter((n) => n[3] === 'def').length} ・ 定理/命題/系 ${N.filter((n) => n[3] === 'thm').length} ・ つながり ${L.length}`), h('p', '講義が進むたびに、このネットワークは成長します。'))))
  return () => { alive = false }
}
