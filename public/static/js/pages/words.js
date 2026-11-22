import { h, kt, math } from '../lib/ui.js'
import { GraphView, circle, toNodes, PCYCLE } from '../lib/graph.js'
import { LECTURES } from '../content/index.js'

const C = (ids, r = 46) => circle(ids, 130, 60, r)
const ring = (n) => Array.from({ length: n }, (_, i) => 'v' + i)
// [term, en, lec, desc, art()]
const WORDS = [
  ['グラフ', 'Graph', 1, '頂点集合 $V$ と辺集合 $E\\subseteq\\binom V2$ の組 $(V,E)$。', () => ({ pos: C(['a', 'b', 'c', 'd']), E: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['b', 'd']] })],
  ['位数・サイズ', 'Order / Size', 1, '位数＝頂点の個数 $|V|$、サイズ＝辺の本数 $|E|$。', () => ({ pos: C(ring(5)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3']] })],
  ['隣接・接続', 'Adjacent / Incident', 1, '頂点–頂点・辺–辺は「隣接」、頂点–辺は「接続」。', () => ({ pos: { a: [70, 60], b: [130, 60], c: [190, 60] }, E: [['a', 'b'], ['b', 'c']], hi: [['a', 'b']] })],
  ['同型', 'Isomorphic', 1, '隣接関係を両方向に保つ全単射が存在。$G_1\\simeq G_2$。', () => ({ pos: C(ring(6)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v0'], ['v0', 'v3'], ['v1', 'v4'], ['v2', 'v5']] })],
  ['近傍', 'Neighborhood', 1, '$N_G(x)$：$x$ に隣接する頂点全体。', () => ({ pos: { x: [130, 60], ...circle(['a', 'b', 'c'], 130, 60, 46) }, E: [['x', 'a'], ['x', 'b'], ['x', 'c']], hi: [['x', 'a'], ['x', 'b'], ['x', 'c']] })],
  ['次数', 'Degree', 1, '$\\deg_G(x)$：$x$ に接続する辺の本数。$\\delta$ 最小・$\\Delta$ 最大。', () => ({ pos: { x: [130, 60], ...circle(['a', 'b', 'c', 'd'], 130, 60, 46) }, E: [['x', 'a'], ['x', 'b'], ['x', 'c'], ['x', 'd']], tag: { x: 4 } })],
  ['孤立点', 'Isolated vertex', 1, '次数 0 の頂点。', () => ({ pos: { a: [80, 40], b: [80, 85], c: [190, 60] }, E: [['a', 'b']], tag: { c: 0 } })],
  ['偶点・奇点', 'Even / Odd vertex', 1, '次数が偶数／奇数の頂点。奇点は必ず偶数個。', () => ({ pos: C(['a', 'b', 'c', 'd']), E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['a', 'c']] })],
  ['正則グラフ', 'Regular graph', 1, '全頂点の次数が $k$：$k$-正則。3-正則はキュービック。', () => ({ pos: C(ring(6)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v0'], ['v0', 'v3'], ['v1', 'v4'], ['v2', 'v5']] })],
  ['次数列・グラフ的', 'Degree sequence', 1, '次数を並べた数列。実現するグラフがあれば「グラフ的」。', () => ({ pos: C(['a', 'b', 'c', 'd']), E: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['c', 'd']] })],
  ['部分グラフ', 'Subgraph', 2, '$V(H)\\subseteq V(G)$ かつ $E(H)\\subseteq E(G)$。', () => ({ pos: C(ring(5)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v0']], hi: [['v0', 'v1'], ['v1', 'v2']] })],
  ['全域部分グラフ', 'Spanning subgraph', 2, '頂点は全部残し、辺だけ選んだ部分グラフ。', () => ({ pos: C(ring(5)), E: [['v0', 'v1'], ['v2', 'v3']] })],
  ['誘導部分グラフ', 'Induced subgraph', 2, '$G[X]$：$X$ 内の 2 頂点を結ぶ辺をすべて持つ。', () => ({ pos: C(ring(5)), E: [['v0', 'v1'], ['v1', 'v2'], ['v0', 'v2'], ['v2', 'v3'], ['v3', 'v4']], hi: [['v0', 'v1'], ['v1', 'v2'], ['v0', 'v2']] })],
  ['補グラフ', 'Complement', 2, '$\\overline G$：あった辺を消し、なかった辺を引く。', () => ({ pos: C(ring(5)), E: [['v0', 'v2'], ['v0', 'v3'], ['v1', 'v3'], ['v1', 'v4'], ['v2', 'v4']] })],
  ['完全グラフ', 'Complete graph', 2, '$K_n$：任意の 2 頂点が隣接。$\\binom n2$ 本の辺。', () => { const ids = ring(6); const E = []; ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => E.push([a, b]))); return { pos: C(ids), E } }],
  ['空グラフ', 'Empty graph', 2, '$E_n$：辺が 1 本もない。$\\overline{K_n}=E_n$。', () => ({ pos: C(ring(5)), E: [] })],
  ['道', 'Path', 2, '$P_n$：一本道。位数 $n$、長さ $n-1$。', () => ({ pos: Object.fromEntries(ring(5).map((v, i) => [v, [40 + i * 45, 60 + (i % 2 ? -18 : 18)]])), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']] })],
  ['閉路', 'Cycle', 2, '$C_n$（$n\\ge3$）：輪っか。長さ＝位数。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]) })],
  ['車輪', 'Wheel', 2, '$W_n$：閉路＋中心の頂点を全部とつなぐ。', () => ({ pos: { ...C(ring(6)), h: [130, 60] }, E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ...ring(6).map((v) => [v, 'h'])] })],
  ['多部グラフ', 'Multipartite', 2, '部集合内に辺がない。$r$ 部グラフは $r+1$ 部でもある。', () => ({ pos: { a: [70, 30], b: [70, 90], x: [190, 20], y: [190, 60], z: [190, 100] }, E: [['a', 'x'], ['a', 'y'], ['a', 'z'], ['b', 'x'], ['b', 'y'], ['b', 'z']], col: { a: 'pink', b: 'pink', x: 'mint', y: 'mint', z: 'mint' } })],
  ['星', 'Star', 2, '$K_{1,n}$：中心 1 つと葉 $n$ 枚。', () => ({ pos: { h: [130, 60], ...C(ring(6)) }, E: ring(6).map((v) => ['h', v]) })],
  ['歩道', 'Walk', 3, '頂点と辺の交互列。同じ頂点・辺を何度通ってもよい。', () => ({ pos: C(['a', 'b', 'c', 'd']), E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c']], hi: [['a', 'b'], ['b', 'c'], ['c', 'a']] })],
  ['連結', 'Connected', 3, '任意の 2 頂点を結ぶ道がある。', () => ({ pos: C(ring(5)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']] })],
  ['連結成分', 'Component', 3, '極大な連結部分グラフ。', () => ({ pos: { a: [50, 40], b: [90, 90], c: [110, 30], x: [180, 40], y: [210, 90] }, E: [['a', 'b'], ['b', 'c'], ['a', 'c'], ['x', 'y']], col: { a: 'pink', b: 'pink', c: 'pink', x: 'mint', y: 'mint' } })],
  ['距離', 'Distance', 3, '$\\mathrm{dist}_G(x,y)$：最短の $x$-$y$ 道の長さ。', () => ({ pos: Object.fromEntries(ring(5).map((v, i) => [v, [40 + i * 45, 60]])), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']], tag: { v0: 0, v1: 1, v2: 2, v3: 3, v4: 4 } })],
  ['離心数', 'Eccentricity', 3, '$\\mathrm{ecc}_G(x)$：$x$ から最も遠い頂点までの距離。', () => ({ pos: Object.fromEntries(ring(5).map((v, i) => [v, [40 + i * 45, 60]])), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']], tag: { v0: 4, v1: 3, v2: 2, v3: 3, v4: 4 } })],
  ['半径・中心', 'Radius / Center', 3, '離心数の最小値が半径、それを達成する頂点が中心。', () => ({ pos: Object.fromEntries(ring(5).map((v, i) => [v, [40 + i * 45, 60]])), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']], col: { v2: 'pink' } })],
  ['直径', 'Diameter', 3, '離心数の最大値。最も離れた 2 頂点の距離。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), col: { v0: 'pink', v3: 'pink' } })],
  ['林', 'Forest', 3, '閉路を持たないグラフ。', () => ({ pos: { a: [50, 30], b: [50, 90], c: [100, 60], x: [170, 30], y: [210, 90], z: [170, 90] }, E: [['a', 'c'], ['b', 'c'], ['x', 'z'], ['z', 'y']] })],
  ['木', 'Tree', 3, '連結な林。$|E|=|V|-1$。', () => ({ pos: { r: [130, 20], a: [80, 60], b: [180, 60], c: [50, 100], d: [110, 100], e: [180, 100] }, E: [['r', 'a'], ['r', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e']] })],
  ['葉', 'Leaf', 3, '次数 1 の頂点。位数 2 以上の木は 2 枚以上持つ。', () => ({ pos: { r: [130, 20], a: [80, 60], b: [180, 60], c: [50, 100], d: [110, 100], e: [180, 100] }, E: [['r', 'a'], ['r', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e']], col: { c: 'mint', d: 'mint', e: 'mint' } })],
  ['全域木', 'Spanning tree', 3, '木である全域部分グラフ。連結グラフには必ずある。', () => ({ pos: C(ring(6)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v0', 'v4'], ['v4', 'v5']] })],
  ['切断点', 'Cut vertex', 4, '$c(G-x)>c(G)$ を満たす頂点。抜くと成分が増える。', () => ({ pos: { a: [60, 40], b: [60, 90], x: [130, 60], c: [200, 40], d: [200, 90] }, E: [['a', 'b'], ['a', 'x'], ['b', 'x'], ['x', 'c'], ['x', 'd'], ['c', 'd']], col: { x: 'pink' } })],
  ['橋', 'Bridge', 4, '$c(G-e)>c(G)$ を満たす辺（切断辺）。抜くと必ず +1。', () => ({ pos: { a: [50, 40], b: [50, 90], c: [100, 60], d: [170, 60], e: [220, 40], f: [220, 90] }, E: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['d', 'f'], ['e', 'f']], hi: [['c', 'd']] })],
  ['頂点切断', 'Vertex cut', 4, '$G-S$ が非連結になる頂点集合 $S$。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), col: { v0: 'pink', v3: 'pink' } })],
  ['k-連結', 'k-connected', 4, '位数 $\\ge k+1$ で、どの $k-1$ 個以下の頂点を抜いても連結。', () => ({ pos: { ...circle(['a', 'b', 'c'], 130, 60, 50), ...circle(['d', 'e', 'f'], 130, 60, 22) }, E: [['a', 'b'], ['b', 'c'], ['c', 'a'], ['d', 'e'], ['e', 'f'], ['f', 'd'], ['a', 'd'], ['b', 'e'], ['c', 'f']] })],
  ['連結度', 'Connectivity', 4, '$\\kappa(G)$：$G$ が $k$-連結となる最大の $k$。$\\kappa\\le\\delta$。', () => { const ids = ring(5); const E = []; ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => E.push([a, b]))); return { pos: C(ids), E, tag: { v0: 4 } } }],
  ['ブロック', 'Block', 4, '極大な $K_1$・$K_2$・2-連結の誘導部分グラフ。', () => ({ pos: { a: [50, 30], b: [50, 90], c: [100, 60], d: [160, 60], e: [210, 30], f: [210, 90] }, E: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['d', 'f'], ['e', 'f']], col: { a: 'pink', b: 'pink', c: 'lemon', d: 'lemon', e: 'mint', f: 'mint' } })],
  ['ブロック木', 'Block tree', 4, 'ブロックと切断点を交互につないだ木 $B(G)$。葉は端ブロック。', () => ({ pos: { B1: [50, 60], c: [100, 60], B2: [150, 60], d: [200, 60], B3: [240, 60] }, E: [['B1', 'c'], ['c', 'B2'], ['B2', 'd'], ['d', 'B3']], col: { B1: 'pink', B2: 'lemon', B3: 'mint' } })],
  ['耳', 'Ear', 4, '内点の次数がすべて 2 の道。', () => ({ pos: { ...C(['a', 'b', 'c', 'd'], 34), p: [60, 20], q: [40, 70] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'p'], ['p', 'q'], ['q', 'c']], hi: [['a', 'p'], ['p', 'q'], ['q', 'c']] })],
  ['耳分解', 'Ear decomposition', 4, '閉路 $G_0$ と耳の列 $Q_1,\\dots,Q_m$。2-連結 ⟺ 耳分解をもつ。', () => ({ pos: C(ring(6)), E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ['v0', 'v3']], hi: [['v0', 'v3']] })],
  ['x-y 頂点切断', 'x-y separating set', 5, '$G-S$ で $x$ と $y$ が別の成分になる $S\\subseteq V\\setminus\\{x,y\\}$。', () => ({ pos: { x: [40, 60], a: [110, 30], b: [110, 90], c: [170, 30], d: [170, 90], y: [230, 60] }, E: [['x', 'a'], ['x', 'b'], ['a', 'c'], ['b', 'd'], ['a', 'b'], ['c', 'y'], ['d', 'y']], col: { x: 'pink', y: 'mint', a: 'lemon', b: 'lemon' } })],
  ['局所連結度', 'Local connectivity', 5, '$\\kappa_G(x,y)$：$x$-$y$ 頂点切断の大きさの最小値（$x,y$ は隣接しない）。', () => ({ pos: { x: [40, 60], a: [110, 30], b: [110, 90], c: [170, 30], d: [170, 90], y: [230, 60] }, E: [['x', 'a'], ['x', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'y'], ['d', 'y']], tag: { x: 2 }, col: { x: 'pink', y: 'mint' } })],
  ['内素な道', 'Internally disjoint paths', 5, '$x, y$ 以外に共通の頂点をもたない $x$-$y$ 道たち。', () => ({ pos: { x: [40, 60], a: [110, 25], b: [110, 60], c: [110, 95], y: [220, 60] }, E: [['x', 'a'], ['x', 'b'], ['x', 'c'], ['a', 'y'], ['b', 'y'], ['c', 'y']], hi: [['x', 'a'], ['a', 'y']], col: { x: 'pink', y: 'mint', a: 'pink', b: 'mint', c: 'sky' } })],
  ['縮約', 'Contraction', 5, '$G/X$：$X$ を 1 頂点 $v_X$ にまとめる。中の辺は消え、重複は 1 本に。', () => ({ pos: { v: [130, 60], ...C(['a', 'b', 'c', 'd', 'e'], 46) }, E: [['v', 'a'], ['v', 'b'], ['v', 'c'], ['v', 'd'], ['a', 'b']], col: { v: 'mint' } })],
  ['Menger の定理', "Menger's theorem", 5, '$\\kappa_G(x,y)$＝内素な $x$-$y$ 道の最大本数。', () => ({ pos: { x: [40, 60], a: [110, 25], b: [110, 95], y: [220, 60] }, E: [['x', 'a'], ['x', 'b'], ['a', 'y'], ['b', 'y']], col: { x: 'pink', y: 'mint', a: 'lemon', b: 'lemon' } })],
  ['Whitney の定理', "Whitney's theorem", 5, '$k$-連結 ⟺ 任意の 2 頂点間に内素な道が $k$ 本。', () => ({ pos: { ...C(ring(4)), h: [130, 60] }, E: [...ring(4).map((v, i, a) => [v, a[(i + 1) % 4]]), ...ring(4).map((v) => [v, 'h'])] })],
  ['多重グラフ', 'Multigraph', 6, '$G=(V,E,\\varphi)$。多重辺・ループを許す。$\\varphi$ は接続関数。', () => ({ pos: { a: [80, 30], b: [80, 95], c: [190, 60] }, E: [['a', 'b'], ['a', 'c'], ['b', 'c']], col: { a: 'lemon', b: 'lemon' } })],
  ['ループ', 'Loop', 6, '両端が同じ頂点の辺。次数に 2 を寄与する。', () => ({ pos: { a: [130, 70] }, E: [], tag: { a: 2 } })],
  ['小径・閉小径', 'Trail / Closed trail', 6, '辺が重複しない歩道（頂点の重複は OK）。閉じたものが閉小径。', () => ({ pos: C(['a', 'b', 'c', 'd']), E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'a'], ['a', 'c']], hi: [['a', 'b'], ['b', 'c'], ['c', 'a']] })],
  ['オイラー周遊', 'Euler tour', 6, '全辺をちょうど 1 回ずつ通る閉小径。連結なら ⟺ 全頂点が偶点。', () => ({ pos: { ...C(ring(4)), h: [130, 60] }, E: [...ring(4).map((v, i, a) => [v, a[(i + 1) % 4]]), ['v0', 'h'], ['v2', 'h']], hi: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'h'], ['h', 'v0']] })],
  ['準オイラー周遊', 'Euler trail', 6, '全辺を通り端点が異なる小径。連結なら ⟺ 奇点ちょうど 2 個。', () => ({ pos: { a: [60, 60], b: [130, 25], c: [130, 95], d: [200, 60] }, E: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['b', 'd'], ['c', 'd']], col: { b: 'pink', c: 'pink' } })],
  ['Hierholzer のアルゴリズム', "Hierholzer's algorithm", 6, '閉小径を作り、未使用辺に触れる点で別の閉小径を差し込む。$O(|E|)$。', () => ({ pos: { a: [60, 30], b: [60, 95], c: [130, 60], d: [200, 30], e: [200, 95] }, E: [['a', 'b'], ['a', 'c'], ['b', 'c'], ['c', 'd'], ['c', 'e'], ['d', 'e']], hi: [['c', 'd'], ['d', 'e'], ['e', 'c']] })],
  ['ハミルトン道', 'Hamilton path', 7, 'すべての頂点をちょうど 1 回ずつ通る道。長さは $n-1$。', () => ({ pos: Object.fromEntries(ring(5).map((v, i) => [v, [40 + i * 45, 60 + (i % 2 ? -16 : 16)]])), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']], hi: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4']] })],
  ['ハミルトン閉路', 'Hamilton cycle', 7, 'すべての頂点をちょうど 1 回ずつ通る閉路。長さは $n$。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), hi: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]) })],
  ['ハミルトングラフ', 'Hamiltonian graph', 7, 'ハミルトン閉路をもつグラフ。$C_n$ を部分グラフにもつことと同じ。', () => ({ pos: C(ring(6)), E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ['v0', 'v3']], hi: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]) })],
  ['安定集合・α(G)', 'Independent / Stable set', 7, 'どの 2 頂点も隣接しない部分集合 $S\\subseteq V(G)$。最大サイズが安定数 $\\alpha(G)$。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), col: { v0: 'mint', v2: 'mint', v4: 'mint' } })],
  ['必要条件（切り口）', 'Necessary condition', 7, 'ハミルトングラフなら、空でない任意の $S$ で $c(G-S)\\le|S|$（定理 7.1）。対偶で「無い」を示す。', () => ({ pos: { s1: [130, 20], s2: [130, 100], l1: [50, 20], l2: [50, 60], l3: [50, 100], r1: [210, 20], r2: [210, 60], r3: [210, 100] }, E: [['s1', 's2'], ['l1', 's1'], ['l2', 's1'], ['l3', 's2'], ['r1', 's1'], ['r2', 's2'], ['r3', 's2']], col: { s1: 'pink', s2: 'pink' } })],
  ['Dirac の定理', "Dirac's theorem", 7, '$n\\ge3$ の単純グラフで $\\delta(G)\\ge n/2$ ならハミルトングラフ。', () => { const ids = ring(6); const E = []; ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => E.push([a, b]))); return { pos: C(ids), E, tag: { v0: 5 }, col: { v0: 'pink' } } }],
  ['Ore の定理', "Ore's theorem", 7, '隣接しない任意の $x,y$ で $\\deg x+\\deg y\\ge n$ ならハミルトングラフ。Dirac を含む。', () => ({ pos: { x: [60, 60], y: [190, 60], a: [125, 8], b: [125, 42], c: [125, 78], d: [125, 112] }, E: [['x', 'a'], ['x', 'b'], ['x', 'c'], ['x', 'd'], ['y', 'a'], ['y', 'b'], ['y', 'c'], ['y', 'd']], col: { x: 'pink', y: 'mint' }, tag: { x: 4, y: 4 } })],
  ['閉包', 'Closure cl(G)', 7, '非隣接で次数和 $\\ge n$ の 2 頂点に辺を足し続けた極大グラフ。$\\mathrm{cl}(G)=K_n$ ならハミルトン。', () => { const ids = ring(6); const E = []; ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => { if (![['v0', 'v3'], ['v1', 'v4'], ['v2', 'v5']].some(([u, w]) => (u === a && w === b) || (u === b && w === a))) E.push([a, b]) })); return { pos: C(ids), E, col: { v0: 'pink', v3: 'pink' }, tag: { v0: 4, v3: 4 } } }],
  ['巡回セールスマン問題', 'Traveling salesman problem', 7, '最短のハミルトン閉路を求める問題。判定版は NP 完全（定理 7.6）。', () => ({ pos: { ...C(ring(6)), h: [130, 60] }, E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), hi: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), col: { v0: 'lemon' } })],
  ['マッチング', 'Matching', 9, 'どの 2 辺も端点を共有しない辺部分集合 $M\\subseteq E(G)$。$(V(M),M)$ は 1-正則。', () => ({ pos: C(ring(6)), E: [['v0', 'v1'], ['v1', 'v2'], ['v2', 'v3'], ['v3', 'v4'], ['v4', 'v5'], ['v5', 'v0'], ['v0', 'v3']], hi: [['v0', 'v1'], ['v3', 'v4']], col: { v0: 'pink', v1: 'pink', v3: 'pink', v4: 'pink' } })],
  ['被覆（飽和）', 'Cover / Saturate', 9, '$X\\subseteq V(M)$ のとき、マッチング $M$ は頂点集合 $X$ を被覆するという。', () => ({ pos: { x1: [65, 92], x2: [130, 92], x3: [195, 92], y1: [65, 28], y2: [130, 28], y3: [195, 28] }, E: [['x1', 'y1'], ['x2', 'y2'], ['x2', 'y3'], ['x3', 'y3']], hi: [['x1', 'y1'], ['x2', 'y2'], ['x3', 'y3']], col: { x1: 'pink', x2: 'pink', x3: 'pink' } })],
  ['極大マッチング', 'Maximal matching', 9, '他のどんな辺もそのまま追加できないマッチング。最大とは限らない（例 9.3）。', () => ({ pos: { a: [45, 60], b: [102, 60], c: [158, 60], d: [215, 60] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd']], hi: [['b', 'c']], col: { b: 'lemon', c: 'lemon' } })],
  ['最大マッチング・α′(G)', 'Maximum matching', 9, '辺の本数が最大のマッチング。その大きさ $|M|$ がマッチング数 $\\alpha\'(G)$。', () => ({ pos: { a: [45, 60], b: [102, 60], c: [158, 60], d: [215, 60] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd']], hi: [['a', 'b'], ['c', 'd']], col: { a: 'pink', b: 'pink', c: 'pink', d: 'pink' } })],
  ['完全マッチング', 'Perfect matching', 9, '$V(G)$ 全体を被覆するマッチング。$|V(G)|=2|M|$ となり位数は偶数。', () => ({ pos: C(ring(6)), E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ['v0', 'v3'], ['v1', 'v4']], hi: [['v0', 'v1'], ['v2', 'v3'], ['v4', 'v5']], col: Object.fromEntries(ring(6).map((v) => [v, 'mint'])) })],
  ['M-交互道', 'M-alternating path', 9, '$M$ の辺と $E(G)\\setminus M$ の辺を交互に通る道。', () => ({ pos: { a: [38, 75], b: [84, 40], c: [130, 75], d: [176, 40], e: [222, 75] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e']], hi: [['b', 'c'], ['d', 'e']] })],
  ['M-増大道', 'M-augmenting path', 9, '両端が $V(M)$ に属さない奇数長の $M$-交互道。対称差 $M\\triangle E(P)$ で $+1$ 本。', () => ({ pos: { a: [45, 75], b: [102, 38], c: [158, 75], d: [215, 38] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd']], hi: [['b', 'c']], col: { a: 'mint', d: 'mint', b: 'pink', c: 'pink' } })],
  ['対称差 A △ B', 'Symmetric difference', 9, '$(A\\setminus B)\\cup(B\\setminus A)$。ちょうど片方にだけ属す要素の集合。', () => ({ pos: { a: [55, 32], b: [130, 32], c: [205, 32], d: [55, 88], e: [130, 88], f: [205, 88] }, E: [['a', 'b'], ['b', 'e'], ['e', 'd'], ['d', 'a'], ['c', 'f']], hi: [['a', 'b'], ['e', 'd']] })],
  ['Berge の定理', "Berge's theorem", 9, '定理 9.1：$M$ が最大マッチング ⟺ $G$ は $M$-増大道を持たない。', () => ({ pos: C(ring(6)), E: ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), hi: [['v0', 'v1'], ['v2', 'v3'], ['v4', 'v5']], col: Object.fromEntries(ring(6).map((v) => [v, 'coral'])) })],
  ['結婚定理（Hall）', "Hall's marriage theorem", 9, '定理 9.2：2 部グラフ $G(X,Y)$ が $X$ を被覆 ⟺ $\\forall U\\subseteq X,\\ |N_G(U)|\\ge|U|$。', () => ({ pos: { x1: [65, 92], x2: [130, 92], x3: [195, 92], y1: [95, 28], y2: [165, 28] }, E: [['x1', 'y1'], ['x1', 'y2'], ['x2', 'y1'], ['x3', 'y2']], col: { x1: 'pink', x2: 'pink', x3: 'pink', y1: 'sky', y2: 'sky' } })],
  ['奇成分・偶成分', 'Odd / Even component', 10, '位数が奇数／偶数の連結成分。個数を $\\mathrm{odd}(G),\\ \\mathrm{even}(G)$ と書く。', () => ({ pos: { a: [45, 42], b: [80, 42], c: [62, 82], d: [130, 62], e: [192, 36], f: [218, 84] }, E: [['a', 'b'], ['b', 'c'], ['c', 'a'], ['e', 'f']], col: { a: 'sky', b: 'sky', c: 'sky', d: 'sky', e: 'pink', f: 'pink' } })],
  ['因子・k-因子', 'Factor / k-factor', 10, '全域部分グラフを因子、$k$-正則な因子を $k$-因子という。完全マッチングは $1$-因子に対応。', () => ({ pos: C(ring(6)), E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ['v0', 'v3'], ['v1', 'v4'], ['v2', 'v5']], hi: [['v0', 'v3'], ['v1', 'v4'], ['v2', 'v5']], col: Object.fromEntries(ring(6).map((v) => [v, 'lime'])) })],
  ['Tutte 集合', 'Tutte set', 10, '$\\mathrm{odd}(G-U) > |U|$ を満たす $U\\subseteq V(G)$。偶数位数なら $\\mathrm{odd}(G-U)\\ge|U|+2$。', () => ({ pos: { u: [130, 94], a1: [50, 28], a2: [85, 28], a3: [68, 56], b1: [115, 24], b2: [145, 24], b3: [130, 52], c1: [200, 40] }, E: [['a1', 'a2'], ['a2', 'a3'], ['a3', 'a1'], ['b1', 'b2'], ['b2', 'b3'], ['b3', 'b1'], ['u', 'a3'], ['u', 'b3'], ['u', 'c1']], col: { u: 'lemon', a1: 'sky', a2: 'sky', a3: 'sky', b1: 'sky', b2: 'sky', b3: 'sky', c1: 'sky' } })],
  ['Tutte の 1-因子定理', "Tutte's 1-factor theorem", 10, '定理 10.1：$G$ が完全マッチングを持つ ⟺ 任意の $U\\subseteq V(G)$ で $\\mathrm{odd}(G-U)\\le|U|$。', () => ({ pos: C(ring(6)), E: [...ring(6).map((v, i, a) => [v, a[(i + 1) % 6]]), ['v0', 'v3']], hi: [['v0', 'v1'], ['v2', 'v3'], ['v4', 'v5']], col: Object.fromEntries(ring(6).map((v) => [v, 'lime'])) })],
  ['Petersen の定理', "Petersen's theorem", 10, '定理 10.3：橋を持たない連結キュービックグラフは完全マッチング（と 2-因子：系 10.3.1）を持つ。', () => ({ pos: { ...circle(['a', 'b', 'c'], 130, 60, 48), ...circle(['d', 'e', 'f'], 130, 60, 20) }, E: [['a', 'b'], ['b', 'c'], ['c', 'a'], ['d', 'e'], ['e', 'f'], ['f', 'd'], ['a', 'd'], ['b', 'e'], ['c', 'f']], hi: [['a', 'd'], ['b', 'e'], ['c', 'f']], col: { a: 'peach', b: 'peach', c: 'peach', d: 'mint', e: 'mint', f: 'mint' } })],
  ['Tutte–Berge の定理', 'Tutte–Berge formula', 10, '定理 10.4：$\\alpha\'(G) = \\bigl(|V(G)|-\\max_U(\\mathrm{odd}(G-U)-|U|)\\bigr)/2$。', () => ({ pos: { u: [130, 60], a: [60, 26], b: [60, 94], c: [200, 26], d: [200, 94] }, E: [['u', 'a'], ['u', 'b'], ['u', 'c'], ['u', 'd']], hi: [['u', 'a']], col: { u: 'lemon', a: 'pink', b: 'sky', c: 'sky', d: 'sky' } })],
  ['因子臨界グラフ', 'Factor-critical graph', 10, '任意の $x\\in V(G)$ で $G-x$ が完全マッチングを持つ奇数位数グラフ（定理 10.5：$\\mathrm{odd}(G-U)+1\\le|U|$）。', () => ({ pos: C(ring(5)), E: ring(5).map((v, i, a) => [v, a[(i + 1) % 5]]), hi: [['v1', 'v2'], ['v3', 'v4']], col: { v0: 'lemon', v1: 'pink', v2: 'pink', v3: 'pink', v4: 'pink' } })],
  ['奇耳・奇耳分解', 'Odd ear decomposition', 10, '定理 10.6（Lovász）：位数 $\\ge3$ の因子臨界グラフ ⟺ 奇閉路に奇数長の道・1頂点共有奇閉路を順に追加。', () => ({ pos: { a: [110, 32], b: [155, 60], c: [140, 98], d: [95, 98], e: [80, 60], p1: [205, 32], p2: [205, 98] }, E: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'a'], ['a', 'p1'], ['p1', 'p2'], ['p2', 'c']], hi: [['a', 'p1'], ['p1', 'p2'], ['p2', 'c']], col: { p1: 'sky', p2: 'sky', a: 'lime', b: 'lime', c: 'lime', d: 'lime', e: 'lime' } })],
]

export async function render(app) {
  document.title = 'ことば図鑑 — てん と せん'
  let filt = 0, q = ''
  const grid = h('div.gl-grid')
  const lecMap = Object.fromEntries(LECTURES.map((l) => [l.no, l]))
  const cards = WORDS.map(([t, en, lec, d, art]) => {
    const L = lecMap[lec] || LECTURES[0]
    const ga = h('div.ga', { style: { background: `color-mix(in srgb, ${L.hex} 20%, #FFFDF8)` } })
    const c = h('article.gl-card.reveal', ga, h('div.gb', h('h4', t, h('small', en)), h('p', { html: d }), h('span.chip', { style: { marginTop: '8px', fontSize: '11px' } }, h('i', { style: { background: L.hex } }), `第${lec}回`)))
    c._lec = lec; c._txt = (t + en + d).toLowerCase()
    let built = false
    c._onin = () => {
      if (built) return; built = true
      const A = art(); const ids = Object.keys(A.pos)
      const g = new GraphView(ga, { w: 260, h: 120, r: 10, faces: false, labels: false })
      g.load({ nodes: toNodes(A.pos, Object.fromEntries(ids.map((id) => [id, { color: A.col?.[id] || 'white' }]))), edges: A.E })
      A.hi?.forEach(([a, b]) => g.edgeClass(a, b, 'hi'))
      if (A.tag) Object.entries(A.tag).forEach(([id, v]) => g.tag(id, v, 'lemon'))
      c.addEventListener('mouseenter', () => g.ids().forEach((id, k) => setTimeout(() => g.bounce(id), k * 40)))
    }
    c.setAttribute('data-onin', '')
    return c
  })
  grid.append(...cards)
  const apply = () => cards.forEach((c) => { const ok = (!filt || c._lec === filt) && (!q || c._txt.includes(q)); c.style.display = ok ? '' : 'none'; if (ok) { c.classList.add('in'); c._onin() } })
  const tabNos = [0, ...LECTURES.map((l) => l.no)]
  const tabs = h('div.seg', tabNos.map((no, i) => { const b = h('button', { onclick: () => { filt = no; [...tabs.children].forEach((x, j) => x.classList.toggle('on', i === j)); apply() } }, no ? `第${no}回` : 'すべて'); if (!i) b.classList.add('on'); return b }))
  const search = h('input.inp', { placeholder: '🔍 ことばを検索（例：次数、tree）', 'aria-label': '検索', style: { maxWidth: '360px' }, oninput: (e) => { q = e.target.value.trim().toLowerCase(); apply() } })
  app.append(h('section.section.wrap', { style: { paddingTop: '140px' } },
    h('div.sec-head', h('h2', kt('Word Garden.', '', 0, 40), h('span.jp.reveal', 'ことば図鑑 ・ ' + WORDS.length + ' 語')), h('p.reveal', '定義は試験で一番の武器。ミニ図とセットで覚えよう。カードにカーソルを乗せると頂点がはねます。')),
    h('div.gl-tools.reveal', tabs, search), grid))
  app.append(h('footer.foot', h('div.wrap.foot-in', h('p', 'ことば図鑑'), h('p', '講義が進むごとに語が増えていきます。'))))
  math(app)
}
