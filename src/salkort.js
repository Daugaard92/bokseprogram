/* Salkort: en lille plantegning af salen set ovenfra, som viser, hvordan en rutine foregår.
   salScene(m, inst) tolker rutinen (makkerformat, udstyr, kategori og ord i opsætningen) til en scene:
   figurer, ting (sække, kegler, skamler …), baner (løberuter) og zoner (stationer).
   salSvg(scene, t) tegner scenen som SVG; løbere flytter sig langs banerne med tiden t (sek.).
   Salen er 10 × 6 enheder; forenden (hvor instruktøren står) er øverst. */
const SK = (() => {
  const W = 10, H = 6;
  const TAL = { to: 2, tre: 3, fire: 4, fem: 5, seks: 6, syv: 7, otte: 8, ni: 9, ti: 10 };
  function antal(txt, ord) { const m = txt.match(new RegExp(`(\\d+|${Object.keys(TAL).join('|')})\\s+${ord}`)); if (!m) return 0; return TAL[m[1]] || +m[1] || 0; }
  /* d: retning i grader, 0 = mod forenden (op), 90 = til højre, 180 = mod bagvæggen, 270 = til venstre. */
  const fig = (x, y, d, k, eq) => ({ x, y, d, k: k || '', eq: eq || '' });   // k: g handsker, p pletter, i instruktør, '' almindelig
  const thing = (t, x, y, o) => Object.assign({ t, x, y }, o);
  /* Udstyret, hver deltager har hos sig (det første i needs, som er noget, man står med). */
  const HAND = ['dumb', 'bar', 'ball', 'slide', 'rope', 'stool'];
  function handEq(needs) { return needs.find(n => HAND.includes(n)) || ''; }
  /* Omkreds-rute langs salens vægge, med uret, fra midten af bagvæggen. */
  function loop(m) { m = m == null ? 0.7 : m; return [[W / 2, H - m], [m, H - m], [m, m], [W - m, m], [W - m, H - m], [W / 2, H - m]]; }
  function grid(n, cx, cy, cols, dx, dy, d, k, eq) { const out = []; const rows = Math.ceil(n / cols); for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, n - r * cols); out.push(fig(cx + (c - (inRow - 1) / 2) * dx, cy + (r - (rows - 1) / 2) * dy, d, k, eq)); } return out; }

  function salScene(m, inst) {
    const txt = ((m.name || '') + ' ' + (inst.setup || '')).toLowerCase();
    const needs = (m.needs || []).filter(x => x !== m.cat), grp = m.grp || 'Alle', cat = m.cat;
    const has = (re) => re.test(txt);
    const S = { figs: [], things: [], paths: [], zones: [], note: '' };
    const eq = handEq(needs);
    const runLoop = has(/rundt i salen|løber rundt|løber \d+ gange rundt|løber to gange rundt|én tur rundt|en runde i salen|runde rundt|fartlek|jogger roligt rundt|løbes rundt|gang imellem|går rundt/);
    const shuttle = has(/modsatte ende|anden ende|modsatte side|på tværs|længder|fra den ene væg|begge ender|hver ende|hver sin ende|ud til keglen|løb(er)? hen|ud og tilbage/);
    const cones = needs.includes('cone');
    const nStat = antal(txt, '(stationer|grupper)') || (inst.view && inst.view.t === 'groups' && /station/.test(txt) ? inst.view.groups.length : 0);

    if (grp === 'Stationer' || nStat >= 3) {                       /* stationer i en ring, holdet roterer */
      const n = nStat || 4, ring = ringPts(n, 1.4, 1.1);
      const eqs = needs.length ? needs : [''];
      ring.forEach((p, i) => { const z = { x: p[0], y: p[1], w: 2.0, h: 1.5, n: i + 1 }; S.zones.push(z); const e = eqs[i % eqs.length];
        if (e === 'bag') S.things.push(thing('bag', p[0] + 0.6, p[1] - 0.35)); else if (e === 'cone') S.things.push(thing('cone', p[0] + 0.65, p[1] + 0.4), thing('cone', p[0] - 0.65, p[1] + 0.4));
        else if (e === 'plet') S.figs.push(fig(p[0] + 0.5, p[1] + 0.1, 270, 'p'));
        const he = HAND.includes(e) ? e : '';
        S.figs.push(fig(p[0] - 0.35, p[1] + 0.1, e === 'bag' || e === 'plet' ? 90 : 0, e === 'bag' || e === 'plet' ? 'g' : '', he), fig(p[0] - 0.35, p[1] - 0.45, 0, '', he)); });
      for (let i = 0; i < n; i++) S.paths.push({ pts: arc(ring[i], ring[(i + 1) % n]), arrow: true, dash: true });
      S.note = `${n} stationer, holdet roterer`;
      return S;
    }
    if (grp === 'To hold') {
      if (cones || has(/stafet/)) {                                    /* to hold på række, løb ud til keglen og tilbage */
        [2.1, 3.9].forEach((y, h) => { for (let i = 0; i < 4; i++) S.figs.push(fig(1.2 + i * 0.55, y, 90, '')); S.things.push(thing('cone', 8.6, y)); S.paths.push({ pts: [[1.5, y - 0.45], [8.1, y - 0.45], [8.1, y + 0.45], [1.5, y + 0.45]], run: true, arrow: true, off: h * 2.1 }); });
        S.note = 'to hold på række, løb til keglen og tilbage'; return S;
      }
      if (runLoop) {                                                   /* ét hold løber rundt, det andet i midten */
        S.paths.push({ pts: loop(), closed: true, run: 3, dash: true });
        S.figs.push(...grid(6, W / 2, H / 2, 3, 1.0, 1.0, 0, ''));
        S.note = 'halvdelen løber rundt, halvdelen i midten'; return S;
      }
      S.figs.push(...grid(5, 3.0, H / 2, 1, 0, 0.9, 0, ''), ...grid(5, 7.0, H / 2, 1, 0, 0.9, 0, ''));
      S.zones.push({ x: 3.0, y: H / 2, w: 2.2, h: 5.2, n: 'A' }, { x: 7.0, y: H / 2, w: 2.2, h: 5.2, n: 'B' });
      S.note = 'to hold'; return S;
    }
    if (cat === 'plet' && cones) {                                     /* plet i den ene del, kegler i den anden */
      const zig = has(/zig/);
      if (zig) { for (let i = 0; i < 3; i++) S.figs.push(fig(1.3, 1.2 + i * 1.8, 90, 'p'), fig(2.4, 1.2 + i * 1.8, 270, 'g')); for (let i = 0; i < 3; i++) S.figs.push(fig(4.2, 1.2 + i * 1.8, 90, 'p'), fig(5.3, 1.2 + i * 1.8, 270, 'g'));
        const pts = []; for (let i = 0; i < 6; i++) { const x = 7.0 + (i % 2) * 2.2, y = 0.6 + i * 0.95; S.things.push(thing('cone', x, y)); pts.push([x + (i % 2 ? -0.35 : 0.35), y]); } S.paths.push({ pts, run: true, dash: true }); S.note = 'plet i den ene del, zig-zag mellem kegler i den anden'; }
      else { for (let i = 0; i < 3; i++) S.figs.push(fig(0.9, 1.3 + i * 1.7, 90, 'p'), fig(1.9, 1.3 + i * 1.7, 270, 'g'), fig(9.1, 1.3 + i * 1.7, 270, 'p'), fig(8.1, 1.3 + i * 1.7, 90, 'g'));
        const pts = [[2.7, 3.0]]; for (let i = 0; i < 4; i++) { const x = 3.6 + i * 0.9, y = i % 2 ? 2.2 : 3.8; S.things.push(thing('cone', x, y)); pts.push([x, y === 2.2 ? 2.7 : 3.3]); } pts.push([7.3, 3.0]); S.paths.push({ pts, run: true, dash: true }); S.note = 'plet i begge ender, slalom imellem'; }
      return S;
    }
    if (cat === 'plet' && has(/hjørne/)) {                            /* pletter i hjørnerne, slagerne løber rundt */
      [[0.9, 0.9, 135], [W - 0.9, 0.9, 225], [W - 0.9, H - 0.9, 315], [0.9, H - 0.9, 45]].forEach(c => S.figs.push(fig(c[0], c[1], c[2], 'p')));
      S.paths.push({ pts: loop(1.4), closed: true, run: 4, dash: true, gloves: true }); S.note = 'pletter i hjørnerne, slagerne løber videre'; return S;
    }
    if (cat === 'plet' && has(/cirkel|urviser|klokken/)) {            /* cirkel: pletter inderst, slagere yderst */
      if (has(/urviser|klokken/)) { S.figs.push(fig(W / 2, H / 2, 90, 'p')); S.paths.push({ pts: circle(W / 2, H / 2, 1.4, 16), closed: true, run: 1, gloves: true, dash: true }); S.note = 'pletholderen drejer, slageren går med rundt'; return S; }
      const n = 6; for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; S.figs.push(fig(W / 2 + Math.cos(a) * 1.2, H / 2 + Math.sin(a) * 1.2, a * 180 / Math.PI + 90, 'p'), fig(W / 2 + Math.cos(a) * 2.3, H / 2 + Math.sin(a) * 2.3, a * 180 / Math.PI + 270, 'g')); }
      S.paths.push({ pts: circle(W / 2, H / 2, 2.9, 24), closed: true, arrow: true, dash: true }); S.note = 'cirkel: pletter inderst, slagerne roterer'; return S;
    }
    if (cat === 'plet' && has(/række/) && !/2 & 2|3 & 3/.test(grp)) {  /* én lang række pletter */
      for (let i = 0; i < 5; i++) S.figs.push(fig(2 + i * 1.5, 2.6, 180, 'p'), fig(2 + i * 1.5, 3.7, 0, 'g'));
      S.paths.push({ pts: [[1.5, 4.5], [9.2, 4.5], [9.2, 5.4], [0.8, 5.4], [0.8, 4.5], [1.5, 4.5]], closed: true, arrow: true, dash: true }); S.note = 'én række pletter, slagerne rykker ned ad rækken'; return S;
    }
    /* Faste pladser efter format og udstyr. */
    const pairs = 3;
    if (grp === '2 & 2' || grp === '3 & 3') {
      const three = grp === '3 & 3';
      for (let i = 0; i < pairs; i++) {
        const y = 1.2 + i * 1.8, x = shuttle ? 2.0 : runLoop ? 3.6 : 4.4;
        if (cat === 'bag') { const bx = runLoop || shuttle ? 2.2 : 1.1; S.things.push(thing('bag', bx, y)); S.figs.push(fig(bx + 1.0, y, 270, 'g'), fig(bx + 2.1, y, 270, 'g')); if (three) S.figs.push(fig(bx - 0.75, y, 90, has(/holder sækken/) ? '' : 'g')); }
        else if (cat === 'plet' || needs.includes('plet')) { S.figs.push(fig(x, y, 90, 'p'), fig(x + 1.1, y, 270, 'g')); if (three) S.figs.push(fig(x + 2.2, y, 270, has(/to slår|to sandsækhandsker|samtidig/) ? 'g' : '', has(/to slår|samtidig/) ? '' : eq)); if (needs.includes('ball')) S.things.push(thing('ball', x + 2.0, y)); }
        else { S.figs.push(fig(x, y, 90, '', eq), fig(x + 1.3, y, 270, '', eq === 'bar' || eq === 'ball' ? '' : eq)); if (eq === 'bar') S.things.push(thing('bar', x + 0.65, y, { d: 90 })); if (eq === 'ball') S.things.push(thing('ball', x + 0.65, y)); if (three) S.figs.push(fig(x + 2.5, y, 270, '', eq)); }
      }
      if (runLoop) { S.paths.push({ pts: loop(), closed: true, run: 2, dash: true }); S.note = `${grp}: den ene arbejder, makkeren løber rundt i salen`; }
      else if (shuttle) { S.paths.push({ pts: [[4.3, 5.2], [9.1, 5.2], [4.3, 5.2]], run: 1, arrow: 2, dash: true }); S.note = `${grp}: løb til den modsatte ende og tilbage`; }
      else S.note = cat === 'bag' ? `${grp} om en sandsæk` : cat === 'plet' ? `${grp}: pletholder og slager` : `${grp}, over for hinanden`;
      return S;
    }
    /* Alle */
    if (cat === 'bag') { for (let i = 0; i < 5; i++) { S.things.push(thing('bag', 1.4 + i * 1.8, 0.75)); S.figs.push(fig(1.4 + i * 1.8, 1.85, 0, 'g')); } S.note = 'hver ved sin sandsæk'; if (needs.includes('stool')) S.things.push(...[0, 1, 2, 3, 4].map(i => thing('stool', 1.4 + i * 1.8, 3.0))); return S; }
    if (cat === 'plet') { for (let i = 0; i < 4; i++) S.figs.push(fig(2.2 + i * 1.9, 2.3, 90 + (i % 2 ? 90 : -90), 'p'), fig(2.2 + i * 1.9, 3.7, 0, 'g')); S.note = 'pletter og slagere'; return S; }
    if (runLoop && !has(/på stedet/)) { S.paths.push({ pts: loop(), closed: true, run: 5, dash: true, gloves: has(/kald|slag|skyggeboks/) }); if (has(/stop op|signal|øvelse/)) S.figs.push(...grid(4, W / 2, H / 2, 2, 1.3, 1.3, 0, '')); S.note = 'alle løber rundt i salen'; return S; }
    if (shuttle) { for (let i = 0; i < 5; i++) S.figs.push(fig(1.2, 1.0 + i * 1.0, 90, '', eq)); if (cones) S.things.push(...[0, 1, 2, 3, 4].map(i => thing('cone', 8.8, 1.0 + i * 1.0))); if (has(/hver ende|begge ender/)) { S.zones.push({ x: 1.3, y: H / 2, w: 1.8, h: 5.4, n: 'A' }, { x: W - 1.3, y: H / 2, w: 1.8, h: 5.4, n: 'B' }); } S.paths.push({ pts: [[2.0, 0.55], [8.3, 0.55], [2.0, 0.55]], run: 1, arrow: 2, dash: true }); S.note = 'på tværs af salen, frem og tilbage'; return S; }
    if (cones) { for (let i = 0; i < 5; i++) S.things.push(thing('cone', 2.0 + i * 1.5, 3.0)); S.figs.push(fig(1.0, 3.0, 90, '')); S.paths.push({ pts: [[1.5, 2.45], [8.5, 2.45], [8.5, 3.55], [1.5, 3.55]], closed: true, run: 1, dash: true }); S.note = 'langs keglerne'; return S; }
    /* Standard: alle på gulvet på rækker, instruktøren forrest. */
    const n = 8, cols = 4; S.figs.push(...grid(n, W / 2, H / 2 + 0.3, cols, 1.9, 1.9, 0, has(/skyggeboks|slag|kombi/) && !eq ? 'g' : '', eq));
    if (needs.includes('stool') && eq !== 'stool') S.figs.forEach(f => S.things.push(thing('stool', f.x, f.y - 0.75)));
    S.note = eq ? 'alle på gulvet, hver med sit udstyr' : 'alle på gulvet, på stedet';
    return S;
  }
  function ringPts(n, mx, my) { /* n punkter jævnt fordelt langs en rektangulær ring, med uret fra øverste venstre */
    const x0 = mx, x1 = W - mx, y0 = my, y1 = H - my, per = 2 * ((x1 - x0) + (y1 - y0)), out = [];
    for (let i = 0; i < n; i++) { let s = (i / n) * per + (n === 4 ? 0 : 0); let p;
      if (s < x1 - x0) p = [x0 + s, y0]; else if ((s -= x1 - x0) < y1 - y0) p = [x1, y0 + s]; else if ((s -= y1 - y0) < x1 - x0) p = [x1 - s, y1]; else p = [x0, y1 - (s - (x1 - x0))]; out.push(p); }
    return out;
  }
  function arc(a, b) { /* kort bue mellem to zoner (dashed pil) */ const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; const cx = W / 2, cy = H / 2, ox = mx - cx, oy = my - cy, oL = Math.hypot(ox, oy) || 1; const bx = mx + ox / oL * 0.0, by = my + oy / oL * 0.0; const t0 = 0.3, t1 = 0.7; return [[a[0] + dx * t0, a[1] + dy * t0], [bx, by], [a[0] + dx * t1, a[1] + dy * t1]]; }
  function circle(cx, cy, r, n) { const o = []; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI; o.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return o; }

  /* Tegning */
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  function figSvg(f) {
    const eq = f.eq ? eqSvg(f.eq, f.x, f.y, f.d) : '';
    const col = f.k === 'i' ? 'var(--sk-inst, #222)' : 'var(--sk-fig, #2b5fd9)';
    const hands = f.k === 'g' ? `<circle cx="0.38" cy="-0.26" r="0.1" fill="var(--sk-glove, #d6362c)"/><circle cx="0.38" cy="0.26" r="0.1" fill="var(--sk-glove, #d6362c)"/>`
      : f.k === 'p' ? `<rect x="0.28" y="-0.4" width="0.16" height="0.26" rx="0.04" fill="var(--sk-pad, #e9b321)"/><rect x="0.28" y="0.14" width="0.16" height="0.26" rx="0.04" fill="var(--sk-pad, #e9b321)"/>` : '';
    return `${eq}<g transform="translate(${f2(f.x)} ${f2(f.y)}) rotate(${f2(f.d - 90)})"><ellipse rx="0.18" ry="0.34" fill="${col}" opacity=".55"/><circle r="0.15" fill="${col}"/><path d="M0.15 0 l0.1 -0.06 l0 0.12z" fill="${col}"/>${hands}</g>`;
  }
  function eqSvg(e, x, y, d) {
    const g = (inner) => `<g transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(d || 0)})">${inner}</g>`;
    const P = 'var(--sk-prop, #6b6b6b)';
    if (e === 'dumb') return g(`<g transform="translate(0.45 0)"><rect x="-0.06" y="-0.2" width="0.12" height="0.4" fill="${P}"/></g><g transform="translate(0.45 0)" opacity="0"/>`);
    if (e === 'bar') return g(`<rect x="0.3" y="-0.5" width="0.1" height="1.0" rx="0.04" fill="${P}"/>`);
    if (e === 'ball') return g(`<circle cx="0.45" cy="0" r="0.17" fill="${P}"/>`);
    if (e === 'stool') return g(`<rect x="0.3" y="-0.3" width="0.4" height="0.6" rx="0.05" fill="none" stroke="${P}" stroke-width="0.07"/>`);
    if (e === 'slide') return g(`<circle cx="-0.15" cy="-0.3" r="0.1" fill="${P}"/><circle cx="-0.15" cy="0.3" r="0.1" fill="${P}"/>`);
    if (e === 'rope') return g(`<ellipse cx="0" cy="0" rx="0.55" ry="0.42" fill="none" stroke="${P}" stroke-width="0.05" stroke-dasharray="0.12 0.08"/>`);
    return '';
  }
  function thingSvg(o) {
    const P = 'var(--sk-prop, #6b6b6b)';
    if (o.t === 'bag') return `<g transform="translate(${f2(o.x)} ${f2(o.y)})"><circle r="0.3" fill="var(--sk-bag, #444)"/><circle r="0.14" fill="none" stroke="var(--sk-floor, #fff)" stroke-width="0.05"/></g>`;
    if (o.t === 'cone') return `<g transform="translate(${f2(o.x)} ${f2(o.y)})"><circle r="0.24" fill="var(--sk-cone, #f28a1e)" opacity=".35"/><path d="M0 -0.22 L0.19 0.16 L-0.19 0.16 Z" fill="var(--sk-cone, #f28a1e)"/></g>`;
    if (o.t === 'stool') return `<rect x="${f2(o.x - 0.3)}" y="${f2(o.y - 0.2)}" width="0.6" height="0.4" rx="0.05" fill="none" stroke="${P}" stroke-width="0.07"/>`;
    if (o.t === 'ball') return `<circle cx="${f2(o.x)}" cy="${f2(o.y)}" r="0.2" fill="${P}"/>`;
    if (o.t === 'bar') return `<rect x="-0.5" y="-0.05" width="1" height="0.1" rx="0.04" fill="${P}" transform="translate(${f2(o.x)} ${f2(o.y)}) rotate(${o.d || 0})"/>`;
    return '';
  }
  function pathD(pts, closed) { return pts.map((p, i) => (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1])).join(' ') + (closed ? ' Z' : ''); }
  function along(pts, closed, s) { /* punkt og retning s enheder inde på banen */
    const P = closed ? pts.concat([pts[0]]) : pts; let tot = 0; const L = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
    if (!tot) return { x: P[0][0], y: P[0][1], d: 0 };
    s = ((s % tot) + tot) % tot; for (let i = 0; i < L.length; i++) { if (s <= L[i] || i === L.length - 1) { const u = L[i] ? s / L[i] : 0, a = P[i], b = P[i + 1]; return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, d: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI }; } s -= L[i]; }
    return { x: P[0][0], y: P[0][1], d: 0 };
  }
  function salSvg(S, t, w, h) {
    t = t || 0; w = w || 340; h = h || Math.round(w * 6.6 / 10.6);
    const R = 'var(--sk-route, #2b5fd9)';
    let out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-0.3 -0.3 10.6 6.6" width="${w}" height="${h}" class="salkort" aria-hidden="true">`;
    out += `<rect x="0" y="0" width="${W}" height="${H}" rx="0.15" fill="var(--sk-floor, #f6f3ec)" stroke="var(--sk-wall, #9a948a)" stroke-width="0.09"/>`;
    out += `<line x1="0.6" y1="0.05" x2="${W - 0.6}" y2="0.05" stroke="var(--sk-wall, #9a948a)" stroke-width="0.14"/>`;
    S.zones.forEach(z => { out += `<rect x="${f2(z.x - z.w / 2)}" y="${f2(z.y - z.h / 2)}" width="${f2(z.w)}" height="${f2(z.h)}" rx="0.2" fill="var(--sk-zone, rgba(43,95,217,.07))" stroke="${R}" stroke-width="0.04" stroke-dasharray="0.15 0.1"/><text x="${f2(z.x - z.w / 2 + 0.15)}" y="${f2(z.y - z.h / 2 + 0.42)}" font-size="0.38" font-weight="700" fill="${R}">${z.n}</text>`; });
    S.paths.forEach((p, i) => {
      const d = pathD(p.pts, p.closed), off = p.dash ? f2(-(t * 0.8 % 1)) : 0;
      out += `<path d="${d}" fill="none" stroke="${R}" stroke-width="0.06" opacity=".6" ${p.dash ? `stroke-dasharray="0.25 0.18" stroke-dashoffset="${off}"` : ''} stroke-linejoin="round"/>`;
      if (p.arrow) { const ends = p.arrow === 2 ? [p.pts.length - 1, 0] : [p.pts.length - 1]; const last = p.pts[p.pts.length - 1], prev = p.pts[p.pts.length - 2]; const a = Math.atan2(last[1] - prev[1], last[0] - prev[0]) * 180 / Math.PI; out += `<path d="M0 0 l-0.3 -0.18 l0 0.36z" fill="${R}" opacity=".8" transform="translate(${f2(last[0])} ${f2(last[1])}) rotate(${f2(a)})"/>`; if (p.arrow === 2) { const mid = Math.floor(p.pts.length / 2), q = p.pts[mid], r = p.pts[mid - 1]; const b = Math.atan2(q[1] - r[1], q[0] - r[0]) * 180 / Math.PI; out += `<path d="M0 0 l-0.3 -0.18 l0 0.36z" fill="${R}" opacity=".8" transform="translate(${f2(q[0])} ${f2(q[1])}) rotate(${f2(b)})"/>`; } }
      if (p.run) { const n = p.run === true ? 1 : p.run, tot = p.pts.reduce((a, q, j) => j ? a + Math.hypot(q[0] - p.pts[j - 1][0], q[1] - p.pts[j - 1][1]) : 0, 0) + (p.closed ? Math.hypot(p.pts[0][0] - p.pts[p.pts.length - 1][0], p.pts[0][1] - p.pts[p.pts.length - 1][1]) : 0);
        for (let k = 0; k < n; k++) { const s = t * 1.6 + (p.off || 0) + k * tot / n + i * 1.3; const q = along(p.pts, p.closed, s); out += figSvg({ x: q.x, y: q.y, d: q.d + 90, k: p.gloves ? 'g' : '' }); } }
    });
    S.things.forEach(o => { out += thingSvg(o); });
    S.figs.forEach(f => { out += figSvg(f); });
    out += figSvg({ x: W / 2, y: 0, d: 180, k: 'i' });
    out += `</svg>`;
    return out;
  }
  return { scene: salScene, svg: salSvg, loop, W, H };
})();
if (typeof module !== 'undefined') module.exports = SK;
