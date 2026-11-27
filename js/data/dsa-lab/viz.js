/* ------------------------------------------------------------------ */
/* Drawing one snapshot: call stack, variables, containers, heap graph */
/* ------------------------------------------------------------------ */
const VZ = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MARK_COLORS = 6;

  /* Which variables index which arrays, read from the code: a[i], g[r][c] */
  function collectHints(prog) {
    const hints = new Map(), hints2 = new Map();
    const add = (m, k, names) => { if (!m.has(k)) m.set(k, new Set()); names.forEach(x => m.get(k).add(x)); };
    const idsIn = (n, out = []) => {
      if (!n || typeof n !== 'object') return out;
      if (n.k === 'id') { out.push(n.name); return out; }
      if (n.k === 'call' || n.k === 'index') return out;
      for (const k in n) if (k !== 'line' && n[k] && typeof n[k] === 'object') idsIn(n[k], out);
      return out;
    };
    const baseName = n => n.k === 'id' ? n.name : n.k === 'member' || n.k === 'arrow' ? n.name : null;
    const walk = n => {
      if (!n || typeof n !== 'object') return;
      if (Array.isArray(n)) { n.forEach(walk); return; }
      if (n.k === 'index') {
        if (n.a.k === 'index') { const b = baseName(n.a.a); if (b) add(hints2, b, idsIn(n.i)); }
        const b = baseName(n.a); if (b) add(hints, b, idsIn(n.i));
      }
      for (const k in n) if (k !== 'line' && n[k] && typeof n[k] === 'object') walk(n[k]);
    };
    if (prog) { for (const list of prog.funcs.values()) list.forEach(f => walk(f.body)); for (const s of prog.structs.values()) { s.ctors.forEach(c => walk(c.body)); for (const l of s.methods.values()) l.forEach(f => walk(f.body)); } walk(prog.globals); }
    return { rows: hints, cols: hints2 };
  }

  /* Text of a value for chips and cells */
  function txt(v, heap, short) {
    if (!v) return '';
    switch (v.t) {
      case 'n': return v.f ? fmtNum(v.v) : String(v.v);
      case 'b': return v.v ? 'true' : 'false';
      case 'c': return v.v === 0 ? "'\\0'" : v.v === 32 ? "' '" : "'" + String.fromCharCode(v.v) + "'";
      case 's': return '"' + (short && v.v.length > 24 ? v.v.slice(0, 22) + '…' : v.v) + '"';
      case 'p': return v.to == null ? 'nullptr' : '→ ' + ptrLabel(v, heap);
      case 'o': if (isPt(v)) return '(' + ['x', 'y', 'z'].filter(k => v.f[k]).map(k => fmtNum(v.f[k].v)).join(', ') + ')';
        return v.name === 'pair' ? '(' + txt(v.f.first, heap, true) + ', ' + txt(v.f.second, heap, true) + ')' : v.name + '{' + Object.entries(v.f).map(([k, x]) => k + ': ' + txt(x, heap, true)).join(', ') + '}';
      case 'v': return '[' + v.items.map(x => txt(x, heap, true)).join(', ') + ']';
      case 'it': return 'iterator @ ' + v.i;
      case 'fn': return 'function';
      case 'none': return '';
    }
    return '…';
  }
  function fmtNum(x) { if (Number.isInteger(x)) return String(x); const s = x.toPrecision(6); return s.includes('e') ? s : s.replace(/0+$/, '').replace(/\.$/, ''); }
  function ptrLabel(v, heap) {
    const h = heap && heap[v.to];
    if (!h) return 'node';
    if (h.t === 'cell') return h.name ? '&' + h.name : 'int ' + txt(h.v, heap, true);
    if (h.t === 'v') return v.idx != null ? `array[${v.idx}]` : 'array';
    if (h.t === 'o') { const pv = primaryField(h); return (h.freed ? 'deleted ' : '') + h.name + (pv ? ' ' + txt(pv[1], heap, true) : ''); }
    return 'object';
  }
  const isPt = v => v && v.t === 'o' && v.f && v.f.x && v.f.y && v.f.x.t === 'n' && v.f.y.t === 'n' && (!v.f.z || v.f.z.t === 'n') && Object.keys(v.f).length <= 4;
  const primaryField = o => Object.entries(o.f).find(([, x]) => x.t !== 'p' && x.t !== 'v' && x.t !== 'o');
  const isScalar = v => v && ['n', 'b', 'c', 's', 'none', 'fn', 'it'].includes(v.t);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* ---------- containers ---------- */
  function arrayHtml(name, v, ctx, frameVars, prev, opts = {}) {
    const items = v.items;
    const marks = markersFor(name, ctx.hints.rows, frameVars, items.length);
    const numeric = items.length && items.every(x => x.t === 'n');
    const bars = numeric && ctx.bars && items.length >= 3 && items.length <= 60;
    const max = bars ? Math.max(1, ...items.map(x => Math.abs(x.v))) : 1;
    let h = `<div class="arr${bars ? ' bars' : ''}" role="list">`;
    if (!items.length) h += '<span class="emptyc">empty</span>';
    const shown = items.length > 80 ? 80 : items.length;
    for (let i = 0; i < shown; i++) {
      const x = items[i];
      const changed = prev && prev.items && (i >= prev.items.length || !same(prev.items[i], x));
      const m = marks.filter(k => k.i === i);
      const inner = x.t === 'p' ? `<span class="pv">${esc(x.to == null ? '∅' : '→' + ptrShort(x, ctx.heap))}</span>` : esc(txt(x, ctx.heap, true));
      const bar = bars ? `<span class="bar${x.v < 0 ? ' neg' : ''}" style="height:${Math.round(Math.abs(x.v) / max * 100)}%"></span>` : '';
      h += `<div class="cell${changed ? ' chg' : ''}${m.length ? ' hit' : ''}" role="listitem" style="${m.length ? '--mk:var(--m' + m[0].c + ')' : ''}">${bar}<span class="cv">${inner}</span><span class="ci">${i}</span>${m.length ? `<span class="mks">${m.map(k => `<b style="--mk:var(--m${k.c})">${esc(k.name)}</b>`).join('')}</span>` : ''}</div>`;
    }
    if (items.length > shown) h += `<span class="emptyc">+${items.length - shown} more</span>`;
    const endM = marks.filter(k => k.i === items.length);
    if (endM.length) h += `<div class="cell ghost"><span class="cv">&nbsp;</span><span class="ci">${items.length}</span><span class="mks">${endM.map(k => `<b style="--mk:var(--m${k.c})">${esc(k.name)}</b>`).join('')}</span></div>`;
    h += '</div>';
    void opts;
    return h;
  }
  function ptrShort(p, heap) { const h = heap[p.to]; if (!h || h.t !== 'o') return '•'; const pv = primaryField(h); return pv ? txt(pv[1], heap, true) : '•'; }
  const INDEX_NAMES = ['i', 'j', 'k', 'l', 'r', 'lo', 'hi', 'low', 'high', 'left', 'right', 'mid', 'start', 'end', 'slow', 'fast', 'idx', 'pos', 'minIdx', 'maxIdx', 'minIndex', 'maxIndex', 'front', 'rear', 'row', 'col'];
  function markersFor(arrName, hintMap, vars, len) {
    const names = new Set(hintMap.get(arrName) || []);
    // Common index names in the same call count too, so lo and hi show up even if only a[mid] is written
    if (names.size) INDEX_NAMES.forEach(n => { if (vars.some(v => v.name === n)) names.add(n); });
    const out = [];
    let c = 0;
    for (const nm of names) {
      const v = vars.find(x => x.name === nm);
      c++;
      if (!v || v.v.t !== 'n' || !Number.isInteger(v.v.v)) continue;
      if (v.v.v >= 0 && v.v.v <= len) out.push({ name: nm, i: v.v.v, c: ((c - 1) % MARK_COLORS) + 1 });
    }
    return out;
  }
  function gridHtml(name, v, ctx, frameVars, prev) {
    const rows = ctx.hints.rows.get(name) || new Set(), cols = ctx.hints.cols.get(name) || new Set();
    // Map-like grids get colored cells: 1 wall or queen, 2 path, 3 visited, 4 frontier
    const paint = /^(grid|maze|board|world|map|cells|field)$/i.test(name) && v.items.every(rw => rw.items.every(x => x.t === 'n' && Number.isInteger(x.v) && x.v >= -1 && x.v <= 9));
    const pick = set => { for (const nm of set) { const x = frameVars.find(y => y.name === nm); if (x && x.v.t === 'n') return x.v.v; } return null; };
    const r = pick(rows), c = pick(cols);
    const ncols = Math.max(...v.items.map(rw => rw.items.length));
    let h = '<div class="gridwrap"><table class="grid"><tr><th></th>' + Array.from({ length: ncols }, (_, j) => `<th class="${j === c ? 'on' : ''}">${j}</th>`).join('') + '</tr>';
    v.items.forEach((row, i) => {
      h += `<tr><th class="${i === r ? 'on' : ''}">${i}</th>`;
      for (let j = 0; j < ncols; j++) {
        const x = row.items[j];
        const pr = prev && prev.items && prev.items[i] && prev.items[i].items ? prev.items[i].items[j] : undefined;
        const changed = prev && x && !same(pr, x);
        const cur = i === r && j === c;
        const zero = x && x.t === 'n' && x.v === 0;
        const tone = paint && x && x.t === 'n' && Number.isInteger(x.v) && x.v >= 1 && x.v <= 4 ? ' v' + x.v : '';
        h += `<td class="${changed ? 'chg' : ''}${cur ? ' cur' : ''}${(i === r || j === c) && !cur ? ' line' : ''}${zero ? ' zero' : ''}${tone}">${x ? esc(txt(x, ctx.heap, true)) : ''}</td>`;
      }
      h += '</tr>';
    });
    return h + '</table></div>';
  }
  function adjHtml(name, v, ctx, frameVars, allVars) {
    const n = v.items.length;
    if (!n || n > 30) return '';
    const W = 320, H = n <= 6 ? 210 : 260, R = Math.min(W, H) / 2 - 30, cx = W / 2, cy = H / 2;
    const pos = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
    const vis = allVars.find(x => /^(visited|vis|seen|used|done)$/i.test(x.name) && x.v.t === 'v' && x.v.items.length === n);
    const dist = allVars.find(x => /^(dist|d|level|depth|color|colour|parent)$/i.test(x.name) && x.v.t === 'v' && x.v.items.length === n);
    const curNames = ['u', 'node', 'cur', 'curr', 'current', 'x'];
    const cur = frameVars.find(x => curNames.includes(x.name) && x.v.t === 'n');
    const nb = frameVars.find(x => ['v', 'next', 'nei', 'neighbor', 'neighbour', 'w', 'to'].includes(x.name) && x.v.t === 'n');
    // neighbours are ints, or pairs {neighbour, weight}
    const E = [];
    v.items.forEach((row, a) => (row.items || []).forEach(b => {
      const to = b.t === 'n' ? b.v : b.t === 'o' && b.f.first && b.f.first.t === 'n' ? b.f.first.v : null;
      const w = b.t === 'o' && b.f.second ? txt(b.f.second, ctx.heap, true) : null;
      if (to == null || to < 0 || to >= n || to === a) return;
      E.push({ a, b: to, w });
    }));
    const key = (a, b) => a + '-' + b;
    const dirSet = new Set(E.map(e => key(e.a, e.b)));
    const directed = E.some(e => !dirSet.has(key(e.b, e.a)));
    const edges = new Set(); let lines = '';
    E.forEach(({ a, b, w }) => {
      const k = directed ? key(a, b) : key(Math.min(a, b), Math.max(a, b));
      if (edges.has(k)) return; edges.add(k);
      const hot = cur && nb && ((cur.v.v === a && nb.v.v === b) || (!directed && cur.v.v === b && nb.v.v === a));
      const [x1, y1] = pos[a], [x2, y2] = pos[b];
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      lines += `<line x1="${(x1 + ux * 15).toFixed(1)}" y1="${(y1 + uy * 15).toFixed(1)}" x2="${(x2 - ux * (directed ? 18 : 15)).toFixed(1)}" y2="${(y2 - uy * (directed ? 18 : 15)).toFixed(1)}" class="ge${hot ? ' hot' : ''}"${directed ? ' marker-end="url(#gdh)"' : ''}/>`;
      if (w != null) lines += `<text class="gw" x="${((x1 + x2) / 2 - uy * 9).toFixed(1)}" y="${((y1 + y2) / 2 + ux * 9 + 4).toFixed(1)}">${esc(w)}</text>`;
    });
    lines = `<defs><marker id="gdh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="gdhp"/></marker></defs>` + lines;
    let nodes = '';
    pos.forEach(([x, y], i) => {
      const seen = vis && (vis.v.items[i].v === true || (vis.v.items[i].t === 'n' && vis.v.items[i].v > 0));
      const dv = dist ? dist.v.items[i] : null;
      const reached = dist && dv && dv.t === 'n' && dv.v >= 0 && dist.name.toLowerCase() !== 'parent';
      const isCur = cur && cur.v.v === i;
      nodes += `<g class="gn${seen || reached ? ' seen' : ''}${isCur ? ' cur' : ''}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 4}">${i}</text>${dist && dv ? `<text class="gl" x="${x}" y="${y + 29}">${esc(dist.name)}=${esc(txt(dv, ctx.heap, true))}</text>` : ''}</g>`;
    });
    const legend = [vis ? `<span><i class="lg seen"></i>${esc(vis.name)}</span>` : '', dist ? `<span><i class="lg seen"></i>reached (${esc(dist.name)} ≥ 0)</span>` : '', cur ? `<span><i class="lg cur"></i>${esc(cur.name)} = ${cur.v.v}</span>` : ''].join('');
    return `<div class="graphbox"><svg viewBox="0 0 ${W} ${H + 12}" width="${W}" role="img" aria-label="Graph drawn from ${esc(name)}">${lines}${nodes}</svg>${legend ? `<div class="legend">${legend}</div>` : ''}</div>`;
  }
  function stackHtml(v, prev) {
    if (!v.items.length) return '<div class="stk"><span class="emptyc">empty</span></div>';
    const grew = prev && prev.items && v.items.length > prev.items.length;
    return '<div class="stk">' + v.items.slice().reverse().map((x, k) => `<div class="si${k === 0 ? ' top' : ''}${k === 0 && grew ? ' chg' : ''}">${k === 0 ? '<em>top</em>' : ''}${esc(txt(x, null, true))}</div>`).join('') + '</div>';
  }
  function queueHtml(v, prev, heap) {
    if (!v.items.length) return '<div class="que"><span class="emptyc">empty</span></div>';
    const grew = prev && prev.items && v.items.length > prev.items.length;
    return '<div class="que"><span class="qend">front</span>' + v.items.map((x, k) => `<div class="qi${k === 0 ? ' front' : ''}${k === v.items.length - 1 && grew ? ' chg' : ''}">${esc(x.t === 'p' ? (x.to == null ? '∅' : '→' + ptrShort(x, heap)) : txt(x, heap, true))}</div>`).join('') + '<span class="qend">back</span></div>';
  }
  function pqHtml(v, heap) {
    if (!v.items.length) return '<div class="que"><span class="emptyc">empty</span></div>';
    return `<div class="que"><span class="qend">top</span>${v.items.map((x, k) => `<div class="qi${k === 0 ? ' front' : ''}">${esc(txt(x, heap, true))}</div>`).join('')}</div><div class="hint">Stored as a binary heap (${v.min ? 'smallest' : 'largest'} on top). Children of index i sit at 2i+1 and 2i+2.</div>`;
  }
  function mapHtml(v, prev, heap) {
    if (!v.entries.length) return '<div class="kv"><span class="emptyc">empty</span></div>';
    const pk = prev && prev.entries ? new Map(prev.entries.map(([k, x]) => [JSON.stringify(k), JSON.stringify(x)])) : null;
    return '<table class="kv"><tr><th>key</th><th>value</th></tr>' + v.entries.map(([k, x]) => {
      const ch = pk && pk.get(JSON.stringify(k)) !== JSON.stringify(x);
      return `<tr class="${ch ? 'chg' : ''}"><td>${esc(txt(k, heap, true))}</td><td>${esc(txt(x, heap, true))}</td></tr>`;
    }).join('') + '</table>' + (v.ordered ? '' : '<div class="hint">unordered_map: real programs may list keys in a different order.</div>');
  }
  function setHtml(v, prev, heap) {
    if (!v.items.length) return '<div class="chips"><span class="emptyc">empty</span></div>';
    const old = prev && prev.items ? new Set(prev.items.map(x => JSON.stringify(x))) : null;
    return '<div class="chips">' + v.items.map(x => `<span class="sc${old && !old.has(JSON.stringify(x)) ? ' chg' : ''}">${esc(txt(x, heap, true))}</span>`).join('') + '</div>';
  }
  function structHtml(v, heap, prev) {
    return '<table class="kv obj">' + Object.entries(v.f).map(([k, x]) => `<tr class="${prev && prev.f && !same(prev.f[k], x) ? 'chg' : ''}"><th>${esc(k)}</th><td>${esc(txt(x, heap, true))}</td></tr>`).join('') + '</table>';
  }

  /* One variable, drawn by its kind */
  function varHtml(x, ctx, frameVars, allVars, prevVar) {
    const v = x.v, pv = prevVar ? prevVar.v : null;
    const changed = prevVar ? !same(pv, v) : ctx.hasPrev;
    const head = `<span class="vn">${esc(x.name)}</span><span class="vt">${esc(x.ty)}${x.ref ? ' (reference)' : ''}</span>`;
    if (isScalar(v) || v.t === 'p') {
      const cls = v.t === 'p' ? (v.to == null ? ' null' : ' ptr') : '';
      const color = v.t === 'p' && v.to != null ? ` style="--pc:var(--m${ctx.ptrColor(v.to)})"` : '';
      const bits = ctx.bits && v.t === 'n' && !v.f && Number.isInteger(v.v) && !['i', 'j', 'k', 'n', 'count', 'steps'].includes(x.name) ? bitsHtml(v.v, pv && pv.t === 'n' ? pv.v : null) : '';
      return `<div class="var scal${changed && !bits ? ' chg' : ''}${bits ? ' bitv' : ''}"><div class="vh">${head}${bits ? `<span class="vs">hex ${v.v < 0 ? (v.v >>> 0).toString(16) : v.v.toString(16)}</span>` : ''}</div><div class="vv${cls}"${color}>${esc(txt(v, ctx.heap))}</div>${bits}</div>`;
    }
    let body = '';
    if (v.t === 'v') {
      const nested = v.items.length && v.items.every(r => r.t === 'v');
      if (nested) {
        const isAdj = /^(adj|graph|g|neighbors|neighbours|adjList|adj_list)$/i.test(x.name) && v.items.every(r => r.items.every(y => y.t === 'n' || (y.t === 'o' && y.f.first && y.f.first.t === 'n')));
        const ragged = new Set(v.items.map(r => r.items.length)).size > 1;
        if (isAdj || ragged) {
          body = (isAdj ? adjHtml(x.name, v, ctx, frameVars, allVars) : '') + '<div class="adjl">' + v.items.map((r, i) => `<div><b>${i}</b>${r.items.length ? r.items.map(y => `<span>${esc(txt(y, ctx.heap, true))}</span>`).join('') : '<em>none</em>'}</div>`).join('') + '</div>';
        } else body = gridHtml(x.name, v, ctx, frameVars, pv);
      } else body = arrayHtml(x.name, v, ctx, frameVars, pv && pv.t === 'v' ? pv : null);
    } else if (v.t === 'stack') body = stackHtml(v, pv);
    else if (v.t === 'queue' || v.t === 'deque') body = queueHtml(v, pv, ctx.heap);
    else if (v.t === 'pq') body = pqHtml(v, ctx.heap);
    else if (v.t === 'map') body = mapHtml(v, pv, ctx.heap);
    else if (v.t === 'set') body = setHtml(v, pv, ctx.heap);
    else if (v.t === 'o') body = v.name === 'pair' ? `<div class="vv">${esc(txt(v, ctx.heap))}</div>` : structHtml(v, ctx.heap, pv);
    return `<div class="var wide${changed && !pv ? ' chg' : ''}"><div class="vh">${head}<span class="vs">${sizeNote(v)}</span></div>${body}</div>`;
  }
  /* An integer as a row of bits, most significant first; changed bits are marked */
  function bitsHtml(val, prevVal) {
    const u = val < 0 ? val >>> 0 : val;
    const pu = prevVal == null ? null : prevVal < 0 ? prevVal >>> 0 : prevVal;
    const top = Math.max(u, pu || 0);
    const w = top < 256 ? 8 : top < 65536 ? 16 : 32;
    let h = '<div class="bits" aria-label="binary">';
    for (let b = w - 1; b >= 0; b--) {
      const on = Math.floor(u / 2 ** b) % 2 === 1;
      const was = pu == null ? on : Math.floor(pu / 2 ** b) % 2 === 1;
      h += `<span class="bit${on ? ' on' : ''}${on !== was ? ' flip' : ''}${b % 4 === 0 && b ? ' nib' : ''}" title="bit ${b}">${on ? 1 : 0}</span>`;
    }
    return h + '</div>';
  }
  function sizeNote(v) {
    if (v.items) return 'size ' + v.items.length;
    if (v.entries) return 'size ' + v.entries.length;
    return '';
  }

  /* ---------- geometry: points, shapes and boxes in 2D or 3D ---------- */
  const state = { yaw: 35, pitch: 24 };
  const P3 = v => ({ x: v.f.x.v, y: v.f.y.v, z: v.f.z ? v.f.z.v : 0 });
  const numField = (o, names) => { for (const n of names) if (o.f[n] && o.f[n].t === 'n') return o.f[n].v; return null; };
  /* A box from an object's fields: center + half size, min/max points, or minX..maxZ */
  function boxOf(o) {
    if (!o || o.t !== 'o') return null;
    const f = o.f;
    const half = numField(o, ['half', 'halfSize', 'h', 'hs', 'extent']);
    const size = numField(o, ['size', 'width', 'w', 'side']);
    const cx = numField(o, ['cx', 'x']), cy = numField(o, ['cy', 'y']), cz = numField(o, ['cz', 'z']);
    if (cx != null && cy != null && (half != null || size != null)) {
      const h = half != null ? half : size / 2;
      return { min: { x: cx - h, y: cy - h, z: cz != null ? cz - h : 0 }, max: { x: cx + h, y: cy + h, z: cz != null ? cz + h : 0 }, is3: cz != null };
    }
    for (const [a, b] of [['min', 'max'], ['lo', 'hi'], ['bmin', 'bmax'], ['minP', 'maxP']]) if (isPt(f[a]) && isPt(f[b])) return { min: P3(f[a]), max: P3(f[b]), is3: !!f[a].f.z };
    if (f.box) return boxOf(f.box);
    const mx = numField(o, ['minX']), Mx = numField(o, ['maxX']), my = numField(o, ['minY']), My = numField(o, ['maxY']);
    if (mx != null && Mx != null && my != null && My != null) { const mz = numField(o, ['minZ']), Mz = numField(o, ['maxZ']); return { min: { x: mx, y: my, z: mz || 0 }, max: { x: Mx, y: My, z: Mz || 0 }, is3: mz != null }; }
    return null;
  }
  function geoHtml(snap, ctx) {
    const top = snap.frames[0];
    // newest call first, so a helper's a, b, o show beside main's point set
    const vars = []; const seenN = new Set();
    snap.frames.flatMap(fr => fr.vars).concat(snap.globals).forEach(x => {
      const key = x.v.id != null ? '#' + x.v.id : null; // a reference to an object already listed
      if (seenN.has(x.name) || (key && seenN.has(key))) return;
      seenN.add(x.name); if (key) seenN.add(key); vars.push(x);
    });
    const scal = new Map(vars.filter(x => x.v.t === 'n').map(x => [x.name, x.v.v]));
    const sets = vars.filter(x => x.v.t === 'v' && x.v.items.length && x.v.items.every(isPt));
    const singles = vars.filter(x => isPt(x.v));
    const boxes = [];
    vars.forEach(x => { const b = boxOf(x.v); if (b && !isPt(x.v)) boxes.push({ b, name: x.name, cls: 'vb' }); if (x.v.t === 'v') x.v.items.forEach(it => { const bb = boxOf(it); if (bb) boxes.push({ b: bb, cls: 'vb' }); }); });
    const heapObjs = Object.values(snap.heap).filter(o => o.t === 'o' && !o.freed);
    heapObjs.forEach(o => { const b = boxOf(o); if (b) boxes.push({ b, cls: hasKids(o) ? 'inner' : 'leaf', id: o.id }); });
    const S = new Map(singles.map(x => [x.name, P3(x.v)]));
    for (const [a, b] of [['boxMin', 'boxMax'], ['bmin', 'bmax'], ['minP', 'maxP'], ['lo', 'hi'], ['minB', 'maxB'], ['minCorner', 'maxCorner']]) if (S.has(a) && S.has(b)) boxes.push({ b: { min: S.get(a), max: S.get(b), is3: true }, cls: 'vb' });
    const kd = heapObjs.filter(o => ['p', 'pt', 'point'].some(k => isPt(o.f[k])) && o.f.axis && o.f.axis.t === 'n');
    const nodePts = heapObjs.some(o => Object.values(o.f).some(x => x.t === 'v' && x.items.length && x.items.every(isPt)));
    if (!sets.length && !singles.length && !boxes.length && !kd.length && !nodePts) return '';
    const is3 = sets.some(s => s.v.items.some(p => p.f.z)) || singles.some(x => x.v.f.z) || boxes.some(b => b.b.is3) ||
      heapObjs.some(o => Object.values(o.f).some(x => x.t === 'v' && x.items.some(p => isPt(p) && p.f.z)));
    // world-space shapes
    const pts = [], shapes = [];
    const setPts = sets.map(s => s.v.items.map(P3));
    sets.forEach((s, si) => {
      const name = s.name;
      const closed = /hull|poly|polygon|shape/i.test(name);
      const open = /^(path|route|trail|line)$/i.test(name);
      // a hull is drawn open while it is still being built inside a loop
      const building = top && top.vars.some(v => v.name === 'i');
      if ((closed || open) && s.v.items.length > 1) shapes.push({ k: 'poly', pts: setPts[si], closed: closed && !building && s.v.items.length > 2, cls: 'hullp', label: name });
      else setPts[si].forEach((p, i) => pts.push({ p, i, set: name, si }));
    });
    // points kept inside tree nodes (quadtree, octree buckets)
    heapObjs.forEach(o => Object.values(o.f).forEach(x => { if (x.t === 'v' && x.items.length && x.items.every(isPt)) x.items.forEach(p => pts.push({ p: P3(p), i: '', set: 'node', si: 1 })); }));
    // index lists (hull of indexes into the first point set)
    const mainSet = sets.find(s => !/hull|poly|path/i.test(s.name));
    vars.forEach(x => {
      if (!mainSet || x.v.t !== 'v' || !/^(hull|hullIdx|stack|st|path|order|route)$/i.test(x.name) || !x.v.items.every(y => y.t === 'n')) return;
      const ps = x.v.items.map(y => mainSet.v.items[y.v]).filter(Boolean).map(P3);
      if (ps.length > 1) shapes.push({ k: 'poly', pts: ps, closed: /hull/i.test(x.name) && ps.length > 2 && !(top && top.vars.some(v => v.name === 'i')), cls: 'hullp', label: x.name });
    });
    // triangle and segments from named points
    const has = n => S.has(n);
    const tri = [['a', 'b', 'c'], ['v0', 'v1', 'v2'], ['A', 'B', 'C'], ['p0', 'p1', 'p2']].find(t => t.every(has) && !(t[0] === 'a' && has('d')) && !(t[0] === 'p0' && has('p3')));
    if (tri) shapes.push({ k: 'poly', pts: tri.map(n => S.get(n)), closed: true, cls: 'trip' });
    [[['p1', 'p2'], ['p3', 'p4']], [['a', 'b'], ['c', 'd']], [['s1', 'e1'], ['s2', 'e2']]].forEach(pair => { if (pair.flat().every(has)) pair.forEach(([u, v]) => shapes.push({ k: 'poly', pts: [S.get(u), S.get(v)], closed: false, cls: 'segp' })); });
    // ray
    const on = ['origin', 'orig', 'ro', 'rayOrigin', 'o'].find(has), dn = ['dir', 'rd', 'rayDir', 'd'].find(has);
    if (on && dn) { const o = S.get(on), d = S.get(dn); const t = scal.has('t') && scal.get('t') > 0 ? scal.get('t') : null; shapes.push({ k: 'ray', o, d, t }); }
    // circle or sphere around a named center
    const rn = ['radius', 'r', 'rad'].find(n => scal.has(n));
    const cn = rn ? ['center', 'centre', 'c', 'query', 'q', 'target'].find(n => has(n) && !(n === 'c' && tri)) : null;
    if (cn && rn) shapes.push({ k: 'circle', c: S.get(cn), r: scal.get(rn) });
    // with a triangle or a ray, show only the points that play a role; helper vectors (e1, h, s...) would clutter
    if (tri || (on && dn)) {
      const ROLE = new Set([...(tri || []), on, dn, cn, 'hit', 'hitPoint', 'p']);
      for (let k = singles.length - 1; k >= 0; k--) if (!ROLE.has(singles[k].name)) singles.splice(k, 1);
    }
    // markers on the main point set: i, j, best... used as pts[i]
    const marks = [];
    sets.forEach(s => { markersFor(s.name, ctx.hints.rows, vars, s.v.items.length - 1).forEach(m => marks.push({ p: P3(s.v.items[m.i]), name: m.name, c: m.c })); });
    // bounds
    const all = [];
    pts.forEach(q => all.push(q.p)); shapes.forEach(s => { if (s.pts) all.push(...s.pts); if (s.c) { all.push({ x: s.c.x - s.r, y: s.c.y - s.r, z: s.c.z - s.r }, { x: s.c.x + s.r, y: s.c.y + s.r, z: s.c.z + s.r }); } if (s.o) all.push(s.o); });
    boxes.forEach(({ b }) => { for (let i = 0; i < 8; i++) all.push({ x: i & 1 ? b.max.x : b.min.x, y: i & 2 ? b.max.y : b.min.y, z: i & 4 ? b.max.z : b.min.z }); }); singles.forEach(x => { if (!(on && dn && x.name === dn)) all.push(P3(x.v)); });
    kd.forEach(o => all.push(P3(o.f.p || o.f.pt || o.f.point)));
    if (!all.length) return '';
    const W = 460, H = is3 ? 340 : 320, PAD = 28;
    let proj;
    if (is3) {
      const ya = state.yaw * Math.PI / 180, pa = state.pitch * Math.PI / 180;
      const rot = p => { const x = p.x * Math.cos(ya) - p.z * Math.sin(ya), z = p.x * Math.sin(ya) + p.z * Math.cos(ya); return { sx: x, sy: p.y * Math.cos(pa) - z * Math.sin(pa) }; };
      const cs = all.map(rot);
      const [x0, x1, y0, y1] = [Math.min(...cs.map(c => c.sx)), Math.max(...cs.map(c => c.sx)), Math.min(...cs.map(c => c.sy)), Math.max(...cs.map(c => c.sy))];
      const sc = Math.min((W - 2 * PAD) / Math.max(1e-9, x1 - x0), (H - 2 * PAD) / Math.max(1e-9, y1 - y0));
      proj = p => { const c = rot(p); return [PAD + (c.sx - x0) * sc + ((W - 2 * PAD) - (x1 - x0) * sc) / 2, H - PAD - (c.sy - y0) * sc - ((H - 2 * PAD) - (y1 - y0) * sc) / 2]; };
      proj.scale = sc;
    } else {
      let [x0, x1, y0, y1] = [Math.min(...all.map(p => p.x)), Math.max(...all.map(p => p.x)), Math.min(...all.map(p => p.y)), Math.max(...all.map(p => p.y))];
      if (x1 - x0 < 1e-9) { x0 -= 1; x1 += 1; } if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
      const sc = Math.min((W - 2 * PAD) / (x1 - x0), (H - 2 * PAD) / (y1 - y0));
      const ox = PAD + ((W - 2 * PAD) - (x1 - x0) * sc) / 2, oy = H - PAD - ((H - 2 * PAD) - (y1 - y0) * sc) / 2;
      proj = p => [ox + (p.x - x0) * sc, oy - (p.y - y0) * sc];
      proj.scale = sc; proj.b = { x0, x1, y0, y1 };
    }
    const f = n => n.toFixed(1);
    const line = (a, b, cls, extra = '') => { const [ax, ay] = proj(a), [bx, by] = proj(b); return `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}" class="${cls}"${extra}/>`; };
    let svg = '';
    // background: axes (3D) or cell grid (2D spatial hash)
    if (is3) {
      const mn = { x: Math.min(...all.map(p => p.x)), y: Math.min(...all.map(p => p.y)), z: Math.min(...all.map(p => p.z)) };
      const span = Math.max(...all.map(p => p.x)) - mn.x || 1;
      const L = span * 0.25;
      [['x', 'ax-x'], ['y', 'ax-y'], ['z', 'ax-z']].forEach(([k, cls]) => { const e = Object.assign({}, mn); e[k] += L; svg += line(mn, e, 'axis ' + cls); const [tx, ty] = proj(e); svg += `<text class="axl ${cls}" x="${f(tx + 4)}" y="${f(ty - 3)}">${k}</text>`; });
    } else {
      const cs = ['cellSize', 'cell_size', 'cell', 'cs', 'gridSize'].find(n => scal.has(n) && scal.get(n) > 0);
      if (cs) {
        const c = scal.get(cs), b = proj.b;
        for (let x = Math.floor(b.x0 / c) * c; x <= b.x1 + c; x += c) svg += line({ x, y: Math.floor(b.y0 / c) * c }, { x, y: Math.ceil(b.y1 / c) * c }, 'cellg');
        for (let y = Math.floor(b.y0 / c) * c; y <= b.y1 + c; y += c) svg += line({ x: Math.floor(b.x0 / c) * c, y }, { x: Math.ceil(b.x1 / c) * c, y }, 'cellg');
      }
    }
    // boxes
    boxes.forEach(({ b, cls }) => {
      if (is3) {
        const c = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ x: i & 1 ? b.max.x : b.min.x, y: i & 2 ? b.max.y : b.min.y, z: i & 4 ? b.max.z : b.min.z }));
        [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([u, v]) => { svg += line(c[u], c[v], 'box ' + cls); });
      } else {
        const [ax, ay] = proj(b.min), [bx, by] = proj(b.max);
        svg += `<rect x="${f(Math.min(ax, bx))}" y="${f(Math.min(ay, by))}" width="${f(Math.abs(bx - ax))}" height="${f(Math.abs(by - ay))}" class="box ${cls}"/>`;
      }
    });
    // k-d tree split lines, clipped to each node's region
    if (kd.length && !is3) {
      const ids = new Set(kd.map(o => o.id));
      const kids = new Set(); kd.forEach(o => ['left', 'right'].forEach(k => { const x = o.f[k]; if (x && x.t === 'p' && x.to != null) kids.add(x.to); }));
      const B = proj.b;
      const walk = (o, x0, x1, y0, y1, d) => {
        if (!o || d > 20) return;
        const p = P3(o.f.p || o.f.pt || o.f.point);
        const ax = o.f.axis.v % 2;
        if (ax === 0) svg += line({ x: p.x, y: y0 }, { x: p.x, y: y1 }, 'split');
        else svg += line({ x: x0, y: p.y }, { x: x1, y: p.y }, 'split');
        const L = o.f.left && o.f.left.to != null ? snap.heap[o.f.left.to] : null, R = o.f.right && o.f.right.to != null ? snap.heap[o.f.right.to] : null;
        if (ax === 0) { walk(L, x0, p.x, y0, y1, d + 1); walk(R, p.x, x1, y0, y1, d + 1); }
        else { walk(L, x0, x1, y0, p.y, d + 1); walk(R, x0, x1, p.y, y1, d + 1); }
      };
      kd.filter(o => !kids.has(o.id) && ids.has(o.id)).forEach(r => walk(r, B.x0, B.x1, B.y0, B.y1, 0));
    }
    // shapes
    shapes.forEach(s => {
      if (s.k === 'poly') { const d = s.pts.map((p, i) => (i ? 'L' : 'M') + proj(p).map(f).join(',')).join(' ') + (s.closed ? ' Z' : ''); svg += `<path d="${d}" class="${s.cls}"/>`; s.pts.forEach(p => { const [x, y] = proj(p); svg += `<circle cx="${f(x)}" cy="${f(y)}" r="3.5" class="hullv"/>`; }); }
      else if (s.k === 'circle') { const [x, y] = proj(s.c); svg += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s.r * proj.scale)}" class="circ"/>`; }
      else if (s.k === 'ray') {
        const len = s.t != null ? s.t : 1e3;
        const dl = Math.hypot(s.d.x, s.d.y, s.d.z) || 1;
        const far = s.t != null ? { x: s.o.x + s.d.x * len, y: s.o.y + s.d.y * len, z: s.o.z + s.d.z * len } : null;
        // without a hit, draw the ray to the edge of the drawing
        const end = far || (() => { const k = 3 * Math.max(...all.map(p => Math.hypot(p.x - s.o.x, p.y - s.o.y, p.z - s.o.z))) / dl; return { x: s.o.x + s.d.x * k, y: s.o.y + s.d.y * k, z: s.o.z + s.d.z * k }; })();
        svg += line(s.o, end, 'ray', ' marker-end="url(#gah)"');
      }
    });
    // points
    const vecMode = !sets.length && !tri && !boxes.length && singles.length && !(on && dn);
    pts.forEach(q => { const [x, y] = proj(q.p); svg += `<circle cx="${f(x)}" cy="${f(y)}" r="4" class="pt s${q.si % 3}"/><text class="pti" x="${f(x + 6)}" y="${f(y - 5)}">${q.i}</text>`; });
    kd.forEach(o => { const [x, y] = proj(P3(o.f.p || o.f.pt || o.f.point)); svg += `<circle cx="${f(x)}" cy="${f(y)}" r="4" class="pt s0"/>`; });
    singles.forEach(x => {
      if (on && dn && x.name === dn) return; // a direction is drawn as the ray, not as a place
      const p = P3(x.v), [sx, sy] = proj(p);
      if (vecMode) svg += line({ x: 0, y: 0, z: 0 }, p, 'vec', ' marker-end="url(#gvh)"');
      svg += `<rect x="${f(sx - 4)}" y="${f(sy - 4)}" width="8" height="8" transform="rotate(45 ${f(sx)} ${f(sy)})" class="sp"/><text class="spl" x="${f(sx + 7)}" y="${f(sy + 13)}">${esc(x.name)}</text>`;
    });
    marks.forEach(m => { const [x, y] = proj(m.p); svg += `<circle cx="${f(x)}" cy="${f(y)}" r="9" class="mk" style="stroke:var(--m${m.c})"/><text class="mkl" x="${f(x)}" y="${f(y + 21)}" style="fill:var(--m${m.c})">${esc(m.name)}</text>`; });
    const ctl = is3 ? `<span class="rot"><button class="btn" data-yaw="-20" aria-label="Turn left">⟲</button><button class="btn" data-yaw="20" aria-label="Turn right">⟳</button><button class="btn" data-pitch="10" aria-label="Tilt up">Tilt</button></span>` : '';
    const what = [sets.length ? sets.map(s => `${esc(s.name)} (${s.v.items.length} points)`).join(', ') : '', boxes.length ? `${boxes.length} box${boxes.length === 1 ? '' : 'es'}` : '', kd.length ? 'k-d splits' : ''].filter(Boolean).join(' · ');
    return `<section class="geobox"><div class="sh"><h3>${is3 ? '3D view' : 'Plane'}</h3><span>${what}${is3 ? ' · drag to turn' : ''}</span>${ctl}</div><svg class="geo${is3 ? ' g3' : ''}" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Geometry drawn from the program's points"><defs><marker id="gah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="rayh"/></marker><marker id="gvh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="vech"/></marker></defs>${svg}</svg></section>`;
  }
  function hasKids(o) { return Object.values(o.f).some(x => (x.t === 'p' && x.to != null) || (x.t === 'v' && x.items.some(y => y.t === 'p' && y.to != null)) || (x.t === 'map' && x.entries.some(([, y]) => y.t === 'p' && y.to != null))); }

  /* ---------- heap graph ---------- */
  function heapGraph(snap, prevSnap, ctx) {
    const heap = snap.heap;
    const objs = Object.values(heap).filter(o => o.t === 'o' || o.t === 'cell');
    if (!objs.length) return '';
    // who points where (from variables), for the name tags above nodes
    const tags = new Map();
    const addTag = (id, label, cls) => { if (!tags.has(id)) tags.set(id, []); if (!tags.get(id).some(t => t.label === label)) tags.get(id).push({ label, cls }); };
    const reach = new Set();
    const follow = (v, depth) => {
      if (!v || depth > 60) return;
      if (v.t === 'p' && v.to != null) { if (reach.has(v.to)) return; reach.add(v.to); const h = heap[v.to]; if (h && h.f) Object.values(h.f).forEach(x => follow(x, depth + 1)); if (h && h.items) h.items.forEach(x => follow(x, depth + 1)); }
      else if (v.items) v.items.forEach(x => follow(x, depth + 1));
      else if (v.entries) v.entries.forEach(([a, b]) => { follow(a, depth + 1); follow(b, depth + 1); });
      else if (v.t === 'o') Object.values(v.f).forEach(x => follow(x, depth + 1));
    };
    snap.frames.forEach((f, fi) => f.vars.forEach(x => { if (x.v.t === 'p' && x.v.to != null) addTag(x.v.to, x.name, fi === 0 ? 'cur' : 'old'); follow(x.v, 0); }));
    snap.globals.forEach(x => { if (x.v.t === 'p' && x.v.to != null) addTag(x.v.to, x.name, 'cur'); follow(x.v, 0); });
    snap.frames.forEach((f, fi) => { if (f.thisId != null && heap[f.thisId]) addTag(f.thisId, 'this', fi === 0 ? 'cur' : 'old'); });
    const ptrFields = o => o.t === 'o' ? Object.entries(o.f).filter(([, x]) => x.t === 'p') : [];
    // pointers held in a vector or map field: octree child[8], trie next['a'], graph neighbors
    const links = o => {
      const out = [];
      if (o.t !== 'o') return out;
      for (const [k, x] of Object.entries(o.f)) {
        if (x.t === 'v') x.items.forEach((y, i) => { if (y.t === 'p' && y.to != null && heap[y.to]) out.push([String(i), y, k]); });
        if (x.t === 'map') x.entries.forEach(([kk, y]) => { if (y.t === 'p' && y.to != null && heap[y.to]) out.push([txt(kk, heap, true), y, k]); });
      }
      return out;
    };
    const binary = objs.some(o => o.f && ('left' in o.f || 'right' in o.f));
    const nary = !binary && objs.some(o => links(o).length);
    const isTree = binary || nary;
    const ids = objs.map(o => o.id);
    const incoming = new Map(ids.map(i => [i, 0]));
    objs.forEach(o => ptrFields(o).concat(links(o)).forEach(([k, x]) => { if (x.to != null && incoming.has(x.to) && !(k === 'prev' || k === 'parent')) incoming.set(x.to, incoming.get(x.to) + 1); }));
    const NW = objs.some(o => ptrFields(o).length >= 2) ? 86 : 74, NH = 46, GX = 30, GY = 56;
    const pos = new Map();
    if (nary) {
      // leaves take the next free column; a parent sits above the middle of its children
      const kidsOf = o => ptrFields(o).filter(([k]) => k !== 'prev' && k !== 'parent').concat(links(o)).map(([, x]) => heap[x.to]).filter(Boolean);
      const roots = objs.filter(o => incoming.get(o.id) === 0);
      if (!roots.length && objs.length) roots.push(objs[0]);
      let col = 0; const placed = new Set();
      const place = (o, d) => {
        if (!o || placed.has(o.id) || d > 30) return null;
        placed.add(o.id);
        const xs = kidsOf(o).map(k => place(k, d + 1)).filter(v => v != null);
        const cx = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : col++;
        pos.set(o.id, [cx * (NW + 12), d * (NH + GY)]);
        return cx;
      };
      roots.forEach(r => { place(r, 0); col++; });
      objs.forEach(o => { if (!placed.has(o.id)) { pos.set(o.id, [col++ * (NW + 12), 0]); placed.add(o.id); } });
    } else if (isTree) {
      const kids = o => ['left', 'right'].map(k => o.f[k]).map(x => x && x.t === 'p' && x.to != null && heap[x.to] ? heap[x.to] : null);
      const roots = objs.filter(o => incoming.get(o.id) === 0);
      if (!roots.length && objs.length) roots.push(objs[0]);
      let col = 0; const placed = new Set();
      const place = (o, d) => {
        if (!o || placed.has(o.id) || d > 30) return;
        placed.add(o.id);
        const [l, r] = o.t === 'o' ? kids(o) : [null, null];
        place(l, d + 1);
        pos.set(o.id, [col++ * (NW * 0.62 + 8), d * (NH + GY)]);
        place(r, d + 1);
      };
      roots.forEach(r => { place(r, 0); col++; });
      objs.forEach(o => { if (!placed.has(o.id)) { pos.set(o.id, [col++ * (NW * 0.62 + 8), 0]); placed.add(o.id); } });
    } else if (ctx.listOrder && objs.length <= 14 && objs.every(o => ctx.listOrder.includes(o.id))) {
      // One row in a fixed order for the whole trace, so arrows move but nodes don't
      ctx.listOrder.filter(id => heap[id]).forEach((id, i) => pos.set(id, [i * (NW + GX + 14), 0]));
    } else {
      const nextField = o => { const pf = ptrFields(o).filter(([k]) => k !== 'prev' && k !== 'parent'); return pf.length ? pf[0][1] : null; };
      const placed = new Set(); let row = 0;
      const starts = objs.filter(o => incoming.get(o.id) === 0).concat(objs);
      for (const s of starts) {
        if (placed.has(s.id)) continue;
        let o = s, colI = 0;
        while (o && !placed.has(o.id) && colI < 40) {
          placed.add(o.id); pos.set(o.id, [colI * (NW + GX + 14), row * (NH + GY)]); colI++;
          const nx = nextField(o); o = nx && nx.to != null ? heap[nx.to] : null;
          if (o && o.t !== 'o' && o.t !== 'cell') o = null;
        }
        row++;
      }
    }
    // bounds
    let maxX = 0, maxY = 0;
    for (const [, [x, y]] of pos) { maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
    const PADX = 20, PADT = 34;
    const W = maxX + NW + PADX * 2, H = maxY + NH + PADT + 40;
    const prevHeap = prevSnap ? prevSnap.heap : {};
    let edges = '', nodes = '';
    for (const o of objs) {
      const p = pos.get(o.id); if (!p) continue;
      const x = p[0] + PADX, y = p[1] + PADT;
      const leaked = !o.freed && !reach.has(o.id) && o.heap && snap.frames.length > 0;
      const isNew = !prevHeap[o.id] && prevSnap;
      const changed = prevHeap[o.id] && !same(prevHeap[o.id], o);
      const pf = ptrFields(o);
      const valF = o.t === 'cell' ? [['value', o.v]] : Object.entries(o.f).filter(([, x2]) => isScalar(x2) && x2.t !== 'none' || isPt(x2));
      links(o).forEach(([lab, pv]) => {
        const [tx0, ty0] = pos.get(pv.to) || []; if (tx0 == null) return;
        const tx = tx0 + PADX + NW / 2, ty = ty0 + PADT - 2, sx = x + NW / 2, sy = y + NH;
        edges += `<path class="he" d="M${sx},${sy} L${tx},${ty}" marker-end="url(#ah)"/><text class="el" x="${(sx * 0.35 + tx * 0.65).toFixed(1)}" y="${(sy * 0.35 + ty * 0.65).toFixed(1)}">${esc(lab)}</text>`;
      });
      const main = valF[0];
      const label = main ? txt(main[1], heap, true) : '';
      const extra = valF.slice(1, 3).map(([k, v2]) => `${k}: ${txt(v2, heap, true)}`).join('  ');
      const cls = ['hn', o.freed ? 'freed' : '', leaked ? 'leak' : '', isNew ? 'new' : '', changed ? 'chg' : ''].join(' ');
      nodes += `<g class="${cls}"><rect x="${x}" y="${y}" width="${NW}" height="${NH}" rx="7"/>`;
      nodes += `<text class="hv" x="${x + NW / 2}" y="${y + (pf.length ? 19 : 27)}">${esc(label.length > 9 ? label.slice(0, 8) + '…' : label)}</text>`;
      if (extra) nodes += `<text class="hx" x="${x + NW / 2}" y="${y - 5 + NH + 15}">${esc(extra)}</text>`;
      if (pf.length) {
        const pw = NW / pf.length;
        pf.forEach(([k, pv], i) => {
          const px = x + pw * i, py = y + NH - 17;
          nodes += `<rect class="port" x="${px + 3}" y="${py}" width="${pw - 6}" height="14" rx="3"/><text class="pk" x="${px + pw / 2}" y="${py + 10.5}">${esc(k)}${pv.to == null ? ' ∅' : ''}</text>`;
          if (pv.to != null && pos.has(pv.to)) {
            const [tx0, ty0] = pos.get(pv.to); const tx = tx0 + PADX, ty = ty0 + PADT;
            const sx = px + pw / 2, sy = py + 14;
            let d;
            if (isTree) d = `M${sx},${sy} L${tx + NW / 2},${ty - 2}`;
            else if (Math.abs(ty - y) < 2 && tx > x + NW + GX + 20) d = `M${sx},${y} C${sx},${y - 34} ${tx + NW / 2},${ty - 34} ${tx + NW / 2},${ty - 2}`;
            else if (Math.abs(ty - y) < 2 && tx > x) d = `M${x + NW},${y + NH / 2 + (k === 'prev' ? 8 : -4)} L${tx - 2},${ty + NH / 2 + (k === 'prev' ? 8 : -4)}`;
            else if (Math.abs(ty - y) < 2 && tx < x) d = `M${sx},${y + NH} C${sx},${y + NH + 34} ${tx + NW / 2},${ty + NH + 34} ${tx + NW / 2},${ty + NH + 2}`;
            else if (tx === x && ty === y) d = `M${sx},${y + NH} C${sx + 30},${y + NH + 30} ${x + NW + 30},${y} ${x + NW},${y + 10}`;
            else d = `M${sx},${sy} L${tx + NW / 2},${ty > y ? ty - 2 : ty + NH + 2}`;
            edges += `<path class="he${pv.freed ? ' dang' : ''}" d="${d}" marker-end="url(#ah)"/>`;
          }
        });
      }
      const tg = tags.get(o.id) || [];
      if (tg.length) nodes += `<text class="tag" x="${x + NW / 2}" y="${y - 8}">${tg.map(t => `<tspan class="${t.cls}">${esc(t.label)}</tspan>`).join('<tspan class="old">, </tspan>')}</text>`;
      if (o.freed) nodes += `<text class="badge" x="${x + NW / 2}" y="${y + NH + (extra ? 30 : 15)}">deleted</text>`;
      else if (leaked) nodes += `<text class="badge lk" x="${x + NW / 2}" y="${y + NH + (extra ? 30 : 15)}">leaked</text>`;
    }
    const kind = isTree ? 'tree' : objs.some(o => ptrFields(o).length) ? 'linked nodes' : 'objects';
    const leaks = snap.frames.length ? objs.filter(o => !o.freed && !reach.has(o.id) && o.heap).length : 0;
    return `<section class="heapbox"><div class="sh"><h3>Heap</h3><span>${objs.length} ${kind === 'objects' ? 'object' : 'node'}${objs.length === 1 ? '' : 's'} made with new${leaks ? ` · <b class="lkt">${leaks} leaked</b>` : ''}</span></div>
      <div class="heapscroll"><svg class="hg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Heap ${kind}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ahd"/></marker></defs>${edges}${nodes}</svg></div></section>`;
  }

  /* ---------- whole snapshot ---------- */
  function render(snap, prevSnap, ctx) {
    ctx.heap = snap.heap;
    const colorOf = new Map(); let ci = 0;
    ctx.ptrColor = id => { if (!colorOf.has(id)) colorOf.set(id, (ci++ % MARK_COLORS) + 1); return colorOf.get(id); };
    let h = '';
    const prevFrames = prevSnap ? new Map(prevSnap.frames.map(f => [f.id, f])) : new Map();
    if (!snap.frames.length && !snap.globals.length) h += '<p class="emptyv">The program has finished. Step back to replay it.</p>';
    const allVars = snap.frames.length ? snap.frames[0].vars.concat(snap.globals) : snap.globals;
    const drawn = new Map(); // container id -> name it was first drawn under (newest call first)
    snap.frames.forEach((f, fi) => {
      if (fi >= 7 && fi < snap.frames.length - 1) { if (fi === 7) h += `<div class="frame more">${snap.frames.length - 8} more call${snap.frames.length - 8 === 1 ? '' : 's'} in between</div>`; return; }
      const pf = prevFrames.get(f.id);
      const isNew = prevSnap && !pf;
      const params = f.vars.filter(x => f.params.includes(x.name)).slice(0, 4).filter(x => isScalar(x.v) || x.v.t === 'p');
      const sig = f.name + '(' + params.map(x => x.name + ' = ' + txt(x.v, snap.heap, true)).join(', ') + ')';
      const frameVars = f.vars.concat(snap.globals);
      ctx.hasPrev = !!pf;
      const ordered = f.vars.filter(x => isScalar(x.v) || x.v.t === 'p').concat(f.vars.filter(x => !(isScalar(x.v) || x.v.t === 'p')));
      const vars = ordered.map(x => (x.v.id != null && drawn.has(x.v.id))
        ? `<div class="var scal"><div class="vh"><span class="vn">${esc(x.name)}</span><span class="vt">${esc(x.ty)}</span></div><div class="vv null">same ${x.v.t === 'v' ? 'vector' : 'object'} as ${esc(drawn.get(x.v.id))} above</div></div>`
        : (x.v.id != null && drawn.set(x.v.id, x.name), varHtml(x, ctx, frameVars, fi === 0 ? allVars : frameVars, pf ? pf.vars.find(y => y.name === x.name && y.cellId === x.cellId) || pf.vars.find(y => y.name === x.name) : null))).join('');
      h += `<section class="frame${fi === 0 ? ' top' : ''}${isNew ? ' new' : ''}"><div class="fh"><span class="fd">${fi === 0 ? 'running' : 'waiting'}</span><code>${esc(sig)}</code><span class="fl">line ${f.line}</span></div>${vars || '<div class="nov">No variables yet</div>'}</section>`;
    });
    if (snap.globals.length) {
      const pg = prevSnap ? prevSnap.globals : null;
      ctx.hasPrev = !!pg;
      const fv = (snap.frames[0] ? snap.frames[0].vars : []).concat(snap.globals);
      h += `<section class="frame glob"><div class="fh"><span class="fd">global</span><code>global variables</code></div>${snap.globals.map(x => varHtml(x, ctx, fv, allVars, pg ? pg.find(y => y.name === x.name) : null)).join('')}</section>`;
    }
    const heapH = heapGraph(snap, prevSnap, ctx);
    let geoH = '';
    try { geoH = geoHtml(snap, ctx); } catch (e) { console.error(e); }
    return `${geoH}${heapH}<div class="stackcol"><div class="sh"><h3>Call stack</h3><span>${snap.frames.length} active call${snap.frames.length === 1 ? '' : 's'}, newest on top</span></div>${h}</div>`;
  }

  /* Plain-text summary of the current state, for asking Claude */
  function summary(snap) {
    const lines = [];
    snap.frames.forEach((f, i) => {
      lines.push(`${i === 0 ? 'Current' : 'Waiting'} call: ${f.name} (line ${f.line})`);
      f.vars.forEach(x => lines.push(`  ${x.ty} ${x.name} = ${txt(x.v, snap.heap, false).slice(0, 300)}`));
    });
    if (snap.globals.length) { lines.push('Globals:'); snap.globals.forEach(x => lines.push(`  ${x.ty} ${x.name} = ${txt(x.v, snap.heap, false).slice(0, 300)}`)); }
    const objs = Object.values(snap.heap).filter(o => o.t === 'o');
    if (objs.length) { lines.push('Heap nodes:'); objs.slice(0, 30).forEach(o => lines.push(`  #${o.id} ${txt(o, snap.heap, true)}${o.freed ? ' (deleted)' : ''}`)); }
    return lines.join('\n');
  }

  /* A fixed left-to-right order for linked-list nodes: the order of the
     longest chain at the earliest step where it is longest. */
  function listOrder(steps) {
    let best = [], bestLen = 0;
    for (const s of steps) {
      const objs = Object.values(s.heap).filter(o => o.t === 'o');
      if (!objs.length || objs.some(o => 'left' in o.f || 'right' in o.f)) continue;
      const nxt = o => { const e = Object.entries(o.f).find(([k, x]) => x.t === 'p' && k !== 'prev' && k !== 'parent'); return e && e[1].to != null ? s.heap[e[1].to] : null; };
      const incoming = new Set(); objs.forEach(o => { const n = nxt(o); if (n) incoming.add(n.id); });
      for (const st of objs.filter(o => !incoming.has(o.id))) {
        const chain = []; let o = st; const seen = new Set();
        while (o && o.t === 'o' && !seen.has(o.id)) { seen.add(o.id); chain.push(o.id); o = nxt(o); }
        if (chain.length > bestLen) { bestLen = chain.length; best = chain; }
      }
    }
    if (bestLen < 2) return null;
    const all = new Set(best);
    for (const s of steps) for (const o of Object.values(s.heap)) if (o.t === 'o' && !all.has(o.id)) { all.add(o.id); best.push(o.id); }
    return best;
  }

  return { render, collectHints, summary, listOrder, state };
})();
