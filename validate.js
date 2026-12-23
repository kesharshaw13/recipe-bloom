// Run with: node validate.js
global.window={};require('./recipes.js');
const ids=new Set(),names=new Set(),counts={},errors=[];
for(const r of window.RECIPES){if(ids.has(r.id))errors.push(`Duplicate id ${r.id}`);ids.add(r.id);const n=String(r.name).trim().toLowerCase();if(names.has(n))errors.push(`Duplicate name ${r.name}`);names.add(n);counts[r.category]=(counts[r.category]||0)+1;for(const k of ['name','category','cuisine','time','difficulty'])if(!r[k])errors.push(`#${r.id} missing ${k}`);for(const k of ['ingredients','instructions'])if(!r[k]?.length)errors.push(`#${r.id} has no ${k}`)}
for(const category of ['vegetarian','nonveg','junk','lessoil'])if(counts[category]!==20)errors.push(`${category}: expected 20, got ${counts[category]||0}`);
console.log(errors.length?errors.join('\n'):`OK: ${window.RECIPES.length} recipes; 20 in each category`);process.exitCode=errors.length?1:0;
