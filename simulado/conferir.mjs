// Uso: node conferir.mjs [pasta]  Confere os capítulos e atualiza os totais do indice.json.
import fs from 'node:fs'; import path from 'node:path';
const dir = process.argv[2] || import.meta.dirname, erros = [], avisos = [], ids = new Set();
const ler = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const ind = ler('indice.json'), caps = ind.partes.flatMap(p => p.capitulos), letras = [0,0,0,0,0];
const arqs = fs.readdirSync(path.join(dir, 'capitulos')).filter(f => f.endsWith('.json'));
if (new Set(caps.map(c => c.n)).size !== caps.length) erros.push('indice: capítulo repetido');
caps.forEach(c => delete c.total);
for (const f of arqs) {
  const d = ler('capitulos/' + f), cap = caps.find(c => c.n === d.n); let total = 0;
  if (f !== `cap-${String(d.n).padStart(2, '0')}.json`) erros.push(`${f}: nome não bate com n=${d.n}`);
  if (!cap) { erros.push(`${f}: fora do indice.json`); continue; }
  for (const q of d.secoes.flatMap(s => s.qs)) {
    const e = m => erros.push(`${f} ${q.id}: ${m}`), vf = q.tipo === 'vf', n = vf ? 2 : q.o?.length; total++;
    if (q.tipo === 'itens') {
      if (!new RegExp(`^c${d.n}-\\d+$`).test(q.id) || ids.has(q.id)) e('id inválido ou repetido'); ids.add(q.id);
      if (!q.p || !(q.it?.length >= 3) || q.it.some(x => x.length !== 3 || typeof x[1] !== 'boolean' || !x[0] || !x[2])) e('itens incompletos');
      continue;
    }
    if (!new RegExp(`^c${d.n}-\\d+$`).test(q.id)) e('id inválido');
    if (ids.has(q.id)) e('id repetido'); ids.add(q.id);
    if (!q.p || !q.ex) e('falta pergunta ou explicação');
    if (!vf && !(n >= 3 && n <= 5)) { e('precisa de 3 a 5 alternativas'); continue; }
    if (!(Number.isInteger(q.c) && q.c >= 0 && q.c < n)) e('gabarito inválido');
    if (q.alt?.length !== n) e('justificativas não batem com as alternativas');
    else q.alt.forEach((a, i) => { if ((i === q.c) !== (a === null)) e(`justificativa ${i} errada (null só na correta)`); });
    if (!vf) {
      letras[q.c]++;
      const t = q.o.map(o => o.length), outras = Math.max(...t.filter((_, i) => i !== q.c));
      if (t[q.c] > outras * 1.2 && t[q.c] - outras > 8) avisos.push(`${q.id}: a correta é a mais longa (${t})`);
    }
  }
  cap.total = total;
}
console.log(`${arqs.length} capítulos, ${ids.size} questões. Gabaritos A-E: ${letras.join(' ')}`);
avisos.forEach(a => console.log('aviso:', a));
if (erros.length) { erros.forEach(a => console.log('ERRO:', a)); process.exit(1); }
fs.writeFileSync(path.join(dir, 'indice.json'), JSON.stringify(ind, null, 2) + '\n');
