#!/usr/bin/env node
// Vérifie la cohérence de questions.js : node tools/check-questions.js [--warn]
const Q = require('../questions.js');
const THEMES = ['republique','institutions','droits','histoire','societe'];
const LEVELS = ['csp','cr','nat'];
// Repère une bonne réponse reconnaissable à sa seule forme (longueur, mots en plus, premier/dernier mot différent).
const ART = new Set(['le','la','les','un','une','des','du','de','au','aux','en','à']);
const words = s=>s.trim().split(/\s+/);
function tells(q){
  const c = q.answers[q.correct], d = q.answers.filter((_,i)=>i!==q.correct), why = [];
  const L = c.length, maxL = Math.max(...d.map(x=>x.length)), minL = Math.min(...d.map(x=>x.length));
  const W = words(c).length, dw = d.map(x=>words(x).length);
  if (L >= 1.25*maxL && L-maxL >= 8) why.push('bonne réponse nettement plus longue');
  if (L <= 0.6*minL && minL-L >= 8) why.push('bonne réponse nettement plus courte');
  if (W >= Math.max(...dw)+2) why.push('bonne réponse avec plus de mots');
  if (W <= Math.min(...dw)-3) why.push('bonne réponse avec moins de mots');
  const fw = s=>{ const w = words(s)[0].toLowerCase(); return ART.has(w)||/^[ld]'/.test(w) ? 'ART' : w; };
  if (d.every(x=>fw(x)===fw(d[0])) && fw(c)!==fw(d[0])) why.push('seule à commencer différemment');
  const lw = s=>words(s).slice(-1)[0].toLowerCase().replace(/[.,!?]/,'');
  if (d.every(x=>lw(x)===lw(d[0])) && lw(c)!==lw(d[0])) why.push('seule à finir différemment');
  const tk = q.answers.map(words); let p = 0;
  while (tk.every(t=>t[p] && t[p].toLowerCase()===tk[0][p].toLowerCase())) p++;
  if (p>0) { const r = tk.map(t=>t.length-p); if (r[q.correct] > Math.max(...r.filter((_,i)=>i!==q.correct))) why.push('plus de mots après le début commun'); }
  return why;
}
let errors = 0, warnings = 0;
const err = (q,m)=>{ errors++; console.log(`ERREUR  #${q.id}: ${m}`); };
const warn = (q,m)=>{ warnings++; if(process.argv.includes('--warn')) console.log(`alerte  #${q.id}: ${m}`); };
const ids = new Set(), texts = new Map();
const norm = s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
for (const q of Q) {
  if (ids.has(q.id)) err(q,'id en double'); ids.add(q.id);
  if (!THEMES.includes(q.theme)) err(q,'thème inconnu '+q.theme);
  if (!Array.isArray(q.levels) || !q.levels.length || q.levels.some(l=>!LEVELS.includes(l))) err(q,'levels invalide');
  if (typeof q.situation !== 'boolean') err(q,'situation doit être un booléen');
  if (!q.question || !q.explanation) err(q,'question ou explication manquante');
  if (!Array.isArray(q.answers) || q.answers.length !== 4) err(q,'il faut exactement 4 propositions');
  else {
    if (new Set(q.answers.map(norm)).size !== 4) err(q,'propositions en double');
    if (q.answers.some(a=>/[()]/.test(a))) err(q,'parenthèse dans une proposition (indice)');
    for (const t of tells(q)) warn(q,'indice de forme : '+t);
  }
  if (!(q.correct>=0 && q.correct<=3)) err(q,'index correct invalide');
  const k = norm(q.question)+'|'+norm(q.answers[q.correct]||'');
  if (texts.has(k)) err(q,'doublon de #'+texts.get(k)); else texts.set(k,q.id);
}
const by = (f)=>Q.reduce((m,q)=>{const k=f(q);m[k]=(m[k]||0)+1;return m;},{});
console.log(`\n${Q.length} questions — ${errors} erreur(s), ${warnings} alerte(s)${process.argv.includes('--warn')?'':' (--warn pour le détail)'}`);
console.log('Par thème :', by(q=>q.theme));
console.log('Mises en situation :', by(q=>q.situation?q.theme:'—'));
for (const l of LEVELS) console.log(`Niveau ${l} :`, Q.filter(q=>q.levels.includes(l)).length);
process.exit(errors?1:0);
