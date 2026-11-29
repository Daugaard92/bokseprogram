/* Status for den nye figur: hvor mange af bibliotekets øvelser har en 3D-animation, og hvilke mangler.
   node src/tools/anim3d-status.js [--write]  (--write opdaterer src/tools/ANIM3D-STATUS.md) */
const fs = require('fs'), path = require('path'), SRC = path.join(__dirname, '..');
const code = ['bank.js', 'nye.js', 'ovelse-noter.js', 'ovelse-tekst.js', 'engine.js'].map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
const tmp = path.join(require('os').tmpdir(), 'bx-eng-status.js'); fs.writeFileSync(tmp, code); const E = require(tmp);
const d3 = fs.readFileSync(path.join(SRC, 'anim3d-data.js'), 'utf8'); const ANIM3D = new Function(d3 + '\nreturn ANIM3D;')();
const all = E.OEV().map(e => e.n), done = all.filter(n => ANIM3D[n.toLowerCase()]), missing = all.filter(n => !ANIM3D[n.toLowerCase()]);
const extra = Object.keys(ANIM3D).filter(k => !all.some(n => n.toLowerCase() === k));
const md = `# Status for den nye figur (3D-animationer)

Opdateret ${new Date().toISOString().slice(0, 10)}. ${done.length} af ${all.length} øvelser i biblioteket har en 3D-animation (${Math.round(100 * done.length / all.length)} %). ${missing.length} mangler og vises med den gamle figur.
${extra.length ? `\n${extra.length} poster i ANIM3D hører ikke til en øvelse i biblioteket (gamle navne): ${extra.slice(0, 20).join(' | ')}\n` : ''}
Sådan fortsættes: \`node src/tools/anim3d-status.js\` viser listen. Hjælpeagenter får batches af de manglende (format i \`src/tools/ANIM3D.md\`), resultatet samles i \`src/anim3d-data.js\`, og dette dokument opdateres med \`--write\`.

## Mangler (${missing.length})
${missing.map(n => '- ' + n).join('\n')}
`;
console.log(`3D: ${done.length} af ${all.length}, mangler ${missing.length}, overskydende ${extra.length}`);
if (process.argv.includes('--write')) { fs.writeFileSync(path.join(__dirname, 'ANIM3D-STATUS.md'), md); console.log('ANIM3D-STATUS.md skrevet'); }
else console.log(missing.slice(0, 15).join(' | ') + (missing.length > 15 ? ' …' : ''));
