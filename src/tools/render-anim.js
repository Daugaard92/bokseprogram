/* Tegn animationer til kontrol.  node render.js specs.json ud.png [navn1|navn2 ...]
   specs.json: { "øvelsesnavn": {spec}, ... }. Skriver et PNG-ark med 8 billeder pr. øvelse og en tekstrapport
   med hænders og fødders højde over gulvet (h) og x for hver egen stilling, så man kan se, om fx en fod står på en skammel (h = skamlens højde). */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const src = fs.readFileSync(path.join(__dirname, '..', 'anim.js'), 'utf8').split('/* Beskrivelse for en øvelse')[0] + '\nmodule.exports={MOVES,anBuild,anSvg,anFrame,anWorld};';
const mod = path.join(__dirname, '_anim_core.js'); fs.writeFileSync(mod, src); delete require.cache[mod];
const { anBuild, anSvg, anFrame, anWorld } = require(mod);
const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = process.argv[3] || 'ud.png', only = process.argv[4] ? process.argv[4].split('|') : null;
const esc = (t) => String(t).replace(/[&<]/g, c => ({ '&': '&amp;', '<': '&lt;' }[c]));
let h = '<html><body style="font:12px sans-serif;color:#151C2E;margin:6px;background:#fff">', rep = [];
for (const [n, sp] of Object.entries(specs)) {
  if (only && !only.includes(n)) continue;
  let B = null; try { B = sp ? anBuild(sp) : null; } catch (e) { rep.push(`${n}: FEJL ${e.message}`); continue; }
  h += `<div style="border:1px solid #ddd;margin:3px 0"><b>${esc(n)}</b> — ${esc(sp && sp.c || '')}<div style="display:flex;flex-wrap:wrap">`;
  if (!B) { h += '<i>ingen animation</i></div></div>'; rep.push(`${n}: null`); continue; }
  for (let i = 0; i < 8; i++) h += anSvg(B, B.tot * (i + .25) / 8, 150, 120);
  h += '</div></div>';
  /* rapport: for hver nøglestilling, højde (h) og x for fødder og hænder i verdens-koordinater */
  let t = 0; const lines = [];
  B.k.forEach((k, i) => { const f = anFrame(B, t + 1e-6), w = anWorld(f, false, 0), r = (v) => `x ${v.x.toFixed(0)} h ${(-v.y).toFixed(0)}`;
    lines.push(`  #${i} (${k.d.toFixed(2)}s) nær fod ${r(w.lN[2])} | fjern fod ${r(w.lF[2])} | nær hånd ${r(w.aN[2])} | fjern hånd ${r(w.aF[2])} | hofte ${r(w.H)} | hoved ${r(w.head)}`); t += k.d; });
  rep.push(`${n}: ${B.tot.toFixed(1)} s\n` + lines.slice(0, 24).join('\n'));
}
fs.writeFileSync(out.replace(/\.png$/, '') + '.html', h + '</body></html>');
console.log(rep.join('\n'));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1240, height: 600 } }); await p.goto('file://' + path.resolve(out.replace(/\.png$/, '') + '.html'));
  const H = await p.evaluate(() => document.body.scrollHeight); await p.setViewportSize({ width: 1240, height: Math.min(H, 8000) }); await p.screenshot({ path: out }); await b.close(); })();
