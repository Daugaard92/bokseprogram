/* Tegn 3D-animationer til kontrol.  node render3d.js specs.json ud.png [navn1|navn2 ...]
   specs.json: { "øvelsesnavn": {spec}, ... }. Skriver et PNG-ark med 8 billeder pr. øvelse og en tekstrapport:
   højden af fødder (fr, fl) og hænder (hr, hl), det laveste led (skal være ≥ 0, ellers er figuren nede i gulvet)
   og "over" = mål, der var uden for rækkevidde (hånden eller foden nåede ikke derhen). */
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const AN3 = require(path.join(__dirname, '..', 'anim3d.js'));
const specs = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), out = process.argv[3] || 'ud.png', only = process.argv[4] ? process.argv[4].split('|') : null;
const W = 300, H = 210, N = 8; let html = '', rep = '';
for (const [n, sp] of Object.entries(specs)) {
  if (only && !only.includes(n)) continue;
  if (!sp) { rep += `${n}: ingen animation\n`; continue; }
  let B; try { B = AN3.build(sp); } catch (e) { rep += `${n}: FEJL ${e.message}\n`; continue; }
  if (!B) { rep += `${n}: tom\n`; continue; }
  const chk = AN3.check(sp);
  html += `<div style="border-bottom:1px solid #ccd;padding:4px 6px"><b>${n}</b> <span style="color:#667">${(sp.c || '')}</span> <span style="color:#99a">(${B.tot.toFixed(1)} s, kamera ${B.cam})</span><div style="display:flex;gap:4px;flex-wrap:wrap">`;
  for (let i = 0; i < N; i++) html += `<div style="position:relative">${AN3.svg(B, B.tot * i / N, W, H)}<div style="position:absolute;left:4px;top:2px;font:11px sans-serif;color:#889">${(B.tot * i / N).toFixed(2)} s</div></div>`;
  html += '</div></div>';
  rep += `${n}: ${B.tot.toFixed(1)} s, ${B.seq.length} stillinger\n` + chk.rows.map(r => `  #${r.i} fødder h ${r.fr} / ${r.fl} | hænder h ${r.hr} / ${r.hl} | lavest ${r.low} (${r.lowk})${r.low < -0.02 ? ' !! UNDER GULVET' : ''}${r.over ? ' !! UDEN FOR RÆKKEVIDDE: ' + r.over : ''}`).join('\n') + '\n';
}
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 4 * W + 60, height: 800 } });
  await p.setContent(`<html><body style="margin:0;background:#fff;font:13px sans-serif;color:#223">${html}</body></html>`);
  await p.screenshot({ path: out, fullPage: true }); await b.close(); process.stdout.write(rep);
})();
