import {levels} from './sdk.mjs';
// Offline ingestion of public, already retrieved patches. Never fetch or run them.
const manifest=/(?:^|[/])(?:pyproject\.toml|uv\.lock|poetry\.lock|pdm\.lock|requirements[^/]*\.(?:in|txt)|Pipfile|setup\.cfg|tox\.ini|Gemfile[^/]*|gems\.locked|package\.json|\.?mise(?:\.config)?\.toml|config\.toml|action\.ya?ml|\.pre-commit-config\.ya?ml)$|\.github\/workflows\/[^/]+\.ya?ml$|requirements\/[^/]+\.txt$/i;
export function extract(s,input){
 let pairs=[],partial=false;
 if(typeof input==='string'){
  if(!input.startsWith('diff --git '))throw Error('Expected a unified git diff');
  let f='',inHunk=false;
  for(const l of input.split(/\r?\n/)){
   if(l.startsWith('diff --git ')){f='';inHunk=false;continue}
   if(l.startsWith('+++ b/')&&!inHunk)f=l.slice(6).trim();
   if(l.startsWith('@@ '))inHunk=true;
   if(f&&inHunk)pairs.push([f,l]);
  }
 }else{
  if(!Array.isArray(input)||!input.length)throw Error('Expected files with patches');
  partial=input.length>=100;
  for(const f of input){if(typeof f.filename!=='string')throw Error('Missing file name');if(!f.patch){partial=true;continue}
   for(const l of f.patch.split(/\r?\n/))pairs.push([f.filename,l]);
  }
 }
 const clips=[];let considered=0;
 for(const [file,line] of pairs){
  if(line.length>420||/password|secret|token|private|auth:|KEY=|:\/\/[^/ ]+@/i.test(line))continue;
  if(!/^[+ -]/.test(line)||/^\+\+\+/.test(line)||!/(?:\bruff\b|\brubocop\b|actions\/checkout@|\bpnpm\b|\b0\.15\.\d+\b)/i.test(line))continue;
  if(++considered>120)break;
  if(!manifest.test(file)||!line.startsWith('+')||line.length>=410||/[?&][a-zA-Z]+=|@.*:.*@/i.test(line))continue;
  if(!(line.includes(s.version)||(s.tagSha&&line.includes(s.tagSha))))continue;
  if(!line.toLowerCase().includes(s.pkg)&&!(s.pkg==='ruff'&&/version[ ]*=|rev:/i.test(line)))continue;
  if(!clips.some(([path,text])=>path===file&&text===line.trimEnd()))clips.push([file,line.trimEnd()]);
  if(clips.length>=6)break;
 }
 return {status:partial?'partial':'complete',clips};
}
export function parseCSV(text){
 const out=[];let line=[],s='',quoted=false;const data=text.replace(/^\uFEFF/,'');
 for(let i=0;i<data.length;i++){
  const c=data[i];
  if(c==='"'){
    if(quoted&&data[i+1]==='"'){s+='"';i++}else quoted=!quoted;
  }else if(!quoted&&c===','){line.push(s);s=''}
  else if(!quoted&&(c==='\r'||c==='\n')){if(line.length||s)out.push([...line,s]);line=[];s=''}
  else s+=c;
 }
 if(quoted)throw Error('Unclosed quoted cell');if(line.length||s)out.push([...line,s]);
 const keys=out.shift();if(!keys?.includes('id')||!keys.includes('verdict')||new Set(keys).size!==keys.length)throw Error('Expected unique CSV headers including id,verdict');
 return out.map(row=>{if(row.length!==keys.length)throw Error('Wrong column count');return Object.fromEntries(keys.map((k,i)=>[k,row[i]]))});
}
export function review(records,annotations){
 const algo=new Map(records.map(r=>[r.id,r.level])),seen=new Set(),disagreements=[];
 let reviewed=0,pred=0,positive=0,tp=0;
 for(const row of annotations){
   if(!algo.has(row.id)||seen.has(row.id))throw Error('Unknown or duplicate ID: '+row.id);seen.add(row.id);
   const v=(row.verdict??'').trim();if(!v)continue;
   if(!levels.includes(v))throw Error('Bad verdict for '+row.id);
   reviewed++;const p=algo.get(row.id);if(v!==p)disagreements.push(row.id);
   if(v==='pin')positive++;if(p==='pin'){pred++;if(v==='pin')tp++}
 }
 return {reviewed,unreviewed:algo.size-reviewed,agreement:reviewed?1-disagreements.length/reviewed:null,pinTruePositives:tp,pinPredictions:pred,pinLabels:positive,pinPrecision:pred?tp/pred:null,pinRecall:positive?tp/positive:null,disagreements};
}
