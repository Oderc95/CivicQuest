#!/usr/bin/env node
// Vérifie la cohérence de questions.js : node tools/check-questions.js [--warn]
const Q = require('../questions.js');
const THEMES = ['republique','institutions','droits','histoire','societe'];
const LEVELS = ['csp','cr','nat'];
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
    const L = q.answers.map(a=>a.length), c = L[q.correct];
    const others = L.filter((_,i)=>i!==q.correct), avg = others.reduce((a,b)=>a+b,0)/3;
    if (c > avg*1.8 && c-avg > 20) warn(q,'la bonne réponse est nettement plus longue que les autres');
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
