// Marks a typed answer: 1 right, .5 incomplete, 0 wrong. Forgives small spelling slips.
const words = t => t.toLowerCase()
  .replace(/\bca\.?\s*ox(alate)?\b\.?/g, 'calcium oxalate').replace(/\bcaox\b/g, 'calcium oxalate')
  .replace(/\bnon[\s-]+/g, 'non').replace(/\bun[\s-]+branched/g, 'unbranched')
  .replace(/\bt[\s-]*shape/g, 'tshape').replace(/\bcat[\s-]*gut/g, 'catgut')
  .replace(/\b(uni|bi|multi|pluri|schizo)[\s-]+(?=[a-z])/g, '$1')
  .split(/[^a-z]+/).filter(Boolean);
function dist(a, b) {
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
const rules = x => [].concat(x || []);
const VOCAB = [...new Set(ITEMS.flatMap(it => [...rules(it.k), ...rules(it.p)].flatMap(x => [...x.must, ...x.also]).concat(it.d || [])
  .flatMap(g => g.split(/[|+]/))))];
const slack = n => n < 4 ? 0 : n < 6 ? 1 : n < 9 ? 2 : 3;
// Each typed word becomes the closest known word; a tie between two different words counts as neither.
function read(text) {
  const known = new Set(); let typo = false;
  for (const w of words(text)) {
    if (VOCAB.includes(w)) { known.add(w); continue; }
    let best = 99, hits = [];
    for (const v of VOCAB) { const d = dist(w, v); if (d < best) { best = d; hits = [v]; } else if (d === best) hits.push(v); }
    if (best <= slack(w.length)) { hits.forEach(h => (hits.length === 1 || hits.every(x => x.slice(0, 5) === hits[0].slice(0, 5))) && known.add(h)); typo = true; }
  }
  return { known, typo };
}
const has = (known, g) => g.split('+').every(part => part.split('|').some(w => known.has(w)));
function byRule(rule, known) {
  let best = { m: 0, miss: [] };
  for (const x of rules(rule)) {
    if (!x.must.every(g => has(known, g))) continue;
    const miss = x.also.filter(g => !has(known, g)).map(g => g.split('|')[0]);
    const m = miss.length ? .5 : 1;
    if (m > best.m) best = { m, miss };
  }
  return best;
}
function gradeName(it, text) {
  const { known, typo } = read(text), res = byRule(it.k, known);
  // "Uniseriate hair" on the stalk picture is another structure's full name, so it is wrong, not half right.
  if (res.m === .5 && ITEMS.some(o => o.name !== it.name && byRule(o.k, known).m === 1)) return { m: 0, miss: [] };
  return { ...res, typo: typo && res.m > 0 };
}
function gradeWhere(it, text) { const { known, typo } = read(text), res = byRule(it.p, known); return { ...res, typo: typo && res.m > 0 }; }
function gradeDesc(it, text) {
  const { known, typo } = read(text), miss = it.desc.filter((_, i) => !has(known, it.d[i]));
  return { m: miss.length === 3 ? 0 : miss.length ? .5 : 1, miss, typo: typo && miss.length < 3 };
}
