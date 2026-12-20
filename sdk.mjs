import {diversity,currentFollowups} from './recipients.mjs';
// Machine Labor Atlas · dependency-free ES module. All calculations are local.
import {validateChainSet,chainRows,extendGraph} from './chains.mjs';
export function chains(db){validate(db);return chainRows(db)}
export const levels = ['pin','range','early','unknown'];
export function checkURL(value){
  const u=new URL(value);
  if(u.protocol!=='https:' || u.username || u.password || u.port ||
    !['github.com','arxiv.org','raw.githubusercontent.com','www.home-assistant.io','api.github.com','orcid.org','doi.org','huggingface.co','2026.msrconf.org'].includes(u.hostname)) throw Error('Untrusted evidence URL');
  return value;
}
function identify(seed,file,line){
  if(!line.startsWith('+')||line.startsWith('+++'))return;
  const s=line.slice(1).trim().split(/\s*#/)[0].trim();
  const v=seed.version.replaceAll('.','\\.');
  const has=pattern=>new RegExp(pattern,'i').test(s);
  const base=file.split('/').pop();
  if(seed.pkg==='ruff'){
    if(/^(?:uv|poetry|pdm)\.lock$/.test(base) && has('(?:files\\.pythonhosted\\.org/packages/[^\\s"]*/|file\\s*=\\s*"|filename\\s*=\\s*")ruff-'+v+'(?:-py|\\.tar\\.gz)')) return ['pin','lock-artifact'];
    if(/^(pyproject\.toml|requirements[^/]*\.(?:in|txt)|Pipfile|setup\.cfg|tox\.ini|.*\.lock)$/.test(base)||/requirements\/[^/]+\.(?:txt|in)$/.test(file)){
      const name='(?:^|[\\s"\'\\[,])ruff\\s*';
      const end='(?=$|[\\s"\',;\\]\\\\])';
      if(has(name+'==\\s*'+v+end)||has('^ruff\\s*=\\s*["\']'+v+'["\']'))return ['pin','exact-spec'];
      if(has(name+'(?:>=|~=|>|~|\\^)\\s*'+v+end))return ['range','constraint'];
    }
  }else if(seed.pkg==='rubocop'){
    if(/^(?:Gemfile.*\.lock|gems\.locked)$/i.test(base)&&has('^rubocop \\('+v+'\\)$'))return ['pin','locked-gem'];
    if(/^Gemfile/.test(base)&&has('^gem\\s+["\']rubocop["\'],\\s*["\']'+v+'["\']'))return ['pin','exact-gem'];
    if(/^Gemfile/.test(base)&&has('^gem\\s+["\']rubocop["\'],\\s*["\'](?:~>|>=)\\s*'+v+'["\']'))return ['range','constraint'];
  }else if(seed.pkg==='pnpm'){
    if(base==='package.json'&&has('^"packageManager"\\s*:\\s*"pnpm@'+v+'(?:\\+sha[0-9]+\\.[a-z0-9]+)?"'))return ['pin','package-manager'];
    if(/(?:^|\/)(?:\.?mise(?:\.config)?\.toml|\.?mise\/config\.toml)$/.test(file)&&has('^(?:pnpm|"aqua:pnpm/pnpm")\\s*=\\s*"'+v+'"'))return ['pin','toolchain'];
    if(base==='package.json'&&has('^"pnpm"\\s*:\\s*"[~^>= ]+'+v+'"'))return ['range','constraint'];
  }else if(seed.pkg==='actions/checkout'&&/(?:^|\/)\.github\/workflows\/[^/]+\.ya?ml$|(?:^|\/)action\.ya?ml$/.test(file)){
    const match=s.match(/^(?:-\s*)?uses:\s*["']?actions\/checkout@([^\s"']+)["']?$/i);
    if(match&&match[1]==='v'+seed.version)return ['pin','action-tag'];
    if(match&&seed.tagSha&&match[1]===seed.tagSha)return ['pin','action-sha'];
  }
}
export function classify(seed,pr){
  const unknown={level:'unknown',match:'unknown',method:'not-matched',file:'',line:''};
  if(pr.status==='unavailable')return {...unknown,method:'unavailable'};
  const date=Date.parse(pr.at),release=Date.parse(seed.released);
  if(!Number.isFinite(date)||!Number.isFinite(release))throw Error('Missing timestamp');
  let best=unknown;
  for(const [file,line] of pr.clips){
    const match=identify(seed,file,line);
    if(match){best={level:match[0],method:match[1],file,line};if(best.level==='pin')break;}
  }
  best.match=best.level;
  if(date<release)best={...best,level:'early'};
  return best;
}
export function records(db){
  const seeds=new Map(db.seeds.map(s=>[s.id,s]));
  return db.sample.map(p=>{
    const s=seeds.get(p.seed);if(!s)throw Error('Unknown seed '+p.seed);
    const repo=new URL(p.url).pathname.split('/').slice(1,3).join('/');
    return {id:p.id,seed:s.id,repo,ecosystem:s.eco,tool:s.name,version:s.version,agent:s.agent,at:p.at,opened:p.opened,pr:p.url,patch:p.url+'.diff',release:s.release,commit:s.commit,origin:s.origin,channel:p.via,status:p.status,released:s.released,mergeLagSeconds:(Date.parse(p.at)-Date.parse(s.released))/1000,openingLagSeconds:(Date.parse(p.opened)-Date.parse(s.released))/1000,...classify(s,p)};
  });
}
export function stats(rows){
  const keys=new Map();
  for(const r of rows){const k=r.seed+'|'+r.repo.toLowerCase();if(!levels.includes(r.level))throw Error('Bad level');if(!keys.has(k)||levels.indexOf(r.level)<levels.indexOf(keys.get(k).level))keys.set(k,r);}
  const a=Array.from(keys.values());const count=level=>a.filter(x=>x.level===level).length;
  const n=a.length,pin=count('pin');
  return {n,pin,range:count('range'),unknown:count('unknown'),early:count('early'),index:n?pin/n:null,projects:new Set(a.map(r=>r.repo.toLowerCase())).size,uniquePins:new Set(a.filter(r=>r.level==='pin').map(r=>r.repo.toLowerCase())).size,seeds:new Set(a.map(r=>r.seed)).size};
}
export function select(rows,{eco='',seed='',level='',query=''}={}){
  const q=query.trim().toLowerCase();
  return rows.filter(r=>(!eco||r.ecosystem===eco)&&(!seed||r.seed===seed)&&(!level||r.level===level)&&(!q||[r.repo,r.id,r.seed,r.tool,r.version,r.agent,r.pr].join(' ').toLowerCase().includes(q)));
}
export function csv(rows,columns=Object.keys(rows[0]||{})){
  const cell=x=>{let s=String(x??'');if(/^[\s\uFEFF]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
  return [columns.map(cell).join(','),...rows.map(r=>columns.map(k=>cell(r[k])).join(','))].join('\r\n')+'\r\n';
}

const requireField=(yes,where)=>{if(!yes)throw Error('Invalid evidence: '+where)};
export function validate(db){
  requireField(/^\d+\.\d+\.\d+$/.test(db.meta.version)&&db.meta.sampleSize===24&&db.seeds.length>0,'snapshot');
  checkURL(db.meta.orcid);
  const ids=new Set(),pairs=new Set(),urls=new Set(),seeds=new Set();
  const okDate=t=>Number.isFinite(Date.parse(t))&&Date.parse(t)<=Date.parse(db.meta.snapshot+'T23:59:59Z');
  for(const s of db.seeds){
    requireField(!seeds.has(s.id)&&/^[a-z]+-\d+$/.test(s.id)&&s.agent&&s.version&&s.repo,s.id);
    requireField(/^\d+\.\d+\.\d+$/.test(s.version)&&/^[a-zA-Z]+$/.test(s.name)&&/^[a-z]+$/.test(s.eco)&&Number.isInteger(s.number)&&s.id.endsWith('-'+s.number),s.id+' schema');
    requireField(okDate(s.released)&&okDate(s.date)&&Date.parse(s.date)<=Date.parse(s.released),s.id+' date');
    for(const v of [s.origin,s.release,s.commit])requireField(checkURL(v).startsWith('https://github.com/'+s.repo+'/'),s.id+' source');
    if(s.bridge)checkURL(s.bridge);if(s.tagURL)checkURL(s.tagURL);
    requireField(s.release.endsWith('/'+s.version)||s.release.endsWith('/v'+s.version),s.id+' release');
    requireField(/(?:commit|commits)\/[a-f0-9]{40}$/.test(s.commit),s.id+' commit');seeds.add(s.id);
  }
  for(const p of db.sample){
    const m=/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/pull\/[1-9]\d*$/.exec(p.url);
    requireField(/^MLA-\d{3,}$/.test(p.id)&&['diff','get_files'].includes(p.via),p.id+' format');
    requireField(m&&seeds.has(p.seed)&&okDate(p.at)&&okDate(p.opened)&&Date.parse(p.at)>=Date.parse(p.opened),p.id);
    const pair=p.seed+'|'+m[1].toLowerCase();
    requireField(!pairs.has(pair)&&!ids.has(p.id)&&!urls.has(p.url)&&m[1].toLowerCase()!==db.seeds.find(s=>s.id===p.seed).repo.toLowerCase(),pair);
    requireField(['complete','partial','unavailable'].includes(p.status)&&Array.isArray(p.clips)&&p.clips.every(c=>c.length===2&&c.every(v=>typeof v==='string'&&v.length<=500)),p.id+' lines');
    pairs.add(pair);urls.add(p.url);ids.add(p.id);
  }
  for(const s of seeds){requireField(db.cohorts.filter(c=>c.seed===s).length===1&&db.sample.filter(p=>p.seed===s).length===db.meta.sampleSize,s+' denominator')}
  const runs=new Set();
  for(const t of db.trials){
    const id=t.seed+':'+t.mode;
    requireField(seeds.has(t.seed)&&!runs.has(id)&&['stable','preview'].includes(t.mode)&&okDate(t.date),id);
    requireField((t.unchanged===null||(Number.isInteger(t.unchanged)&&t.unchanged>=0))&&Number.isInteger(t.added)&&t.added>=0,id+' totals');
    checkURL(t.url);runs.add(id);requireField(t.projects.reduce((a,p)=>a+p.added,0)===t.added&&new Set(t.projects.map(p=>p.repo)).size===t.projects.length,id+' diagnostic count');
    for(const p of t.projects){requireField(p.files.length&&p.added>=p.files.length,p.repo);for(const link of p.files)requireField(checkURL(link).startsWith('https://github.com/'+p.repo+'/blob/'),p.repo)}
  }
  const tracked=new Set();
  for(const x of db.followups){
    requireField(['release','compatible','unchanged'].includes(x.status)&&!tracked.has(x.seed+':'+x.repo)&&db.trials.some(t=>t.seed===x.seed&&t.mode==='stable'&&t.projects.some(p=>p.repo===x.repo)),x.repo);
    tracked.add(x.seed+':'+x.repo);checkURL(x.url);
    if(x.status==='release'){
      requireField(okDate(x.at)&&Date.parse(x.at)>Date.parse(db.seeds.find(s=>s.id===x.seed).released)&&x.files?.length,'followup time');
      for(const v of [x.pr,x.edit,...x.files])requireField(checkURL(v).includes('/'+x.repo+'/'),x.repo+' evidence');
    }
  }
  validateChainSet(db);
  return true;
}
export function report(db){
  validate(db);const rows=records(db);
  const sum=(mode,key)=>db.trials.filter(t=>t.mode===mode).reduce((acc,t)=>acc+(key==='projects'?t.projects.length:t[key]),0);
  const count=s=>currentFollowups(db).filter(r=>r.status===s).length;
  const exactText=rows.filter(r=>r.match==='pin').length;
  const openedBefore=rows.filter(r=>r.level==='pin'&&r.openingLagSeconds<0).length;
  const afterOpening=rows.filter(r=>r.level==='pin'&&r.openingLagSeconds>=0).length;
  return {snapshot:db.meta.snapshot,exactText,openedBefore,afterOpening,...stats(rows),unavailable:rows.filter(r=>r.status==='unavailable').length,partial:rows.filter(r=>r.status==='partial').length,stableAffected:sum('stable','projects'),stableDiagnostics:sum('stable','added'),previewDiagnostics:sum('preview','added'),previewAffected:sum('preview','projects'),...diversity(chainRows(db)),portCount:db.traceSet?.ports.length||0,traceFunnel:db.traceSet?.funnel,compatible:count('compatible'),unchanged:count('unchanged'),bySeed:db.seeds.map(s=>({id:s.id,...stats(select(rows,{seed:s.id}))}))};
}
export function graph(db){
  validate(db);const nodes=new Map(),edges=[];
  function node(id,type,label,url){if(!nodes.has(id))nodes.set(id,{id,type,label,...(url?{url}:{})});return id}
  function edge(source,target,type,evidence,extra={}){edges.push({source,target,type,evidence,...extra})}
  const repo=n=>node('repo:'+n.toLowerCase(),'repository',n,'https://github.com/'+n);
  for(const s of db.seeds){
    const c=node(s.id,'change',s.name+' #'+s.number,s.origin);
    edge(node('agent:'+s.agent,'declared_agent',s.agent),c,'attributed',s.commit);
    edge(c,node('release:'+s.id,'release',s.name+' '+s.version,s.release),'listed_in_release',s.release);
  }
  for(const r of records(db)){
    const pr=node(r.id,'external_pr',r.repo+' #'+r.pr.split('/').pop(),r.pr);
    edge('release:'+r.seed,pr,r.level,r.level==='pin'||r.level==='range'?r.patch:r.pr,{method:r.method,at:r.at});
    edge(pr,repo(r.repo),'merged_into',r.pr);
  }
  for(const t of db.trials){
    const n=node('trial:'+t.seed+':'+t.mode,'experiment',t.mode+' · '+t.added,t.url);
    edge(t.seed,n,'compared',t.url,{unchanged:t.unchanged});
    for(const p of t.projects)edge(n,repo(p.repo),'diagnostic',t.url,{added:p.added});
  }
  for(const x of currentFollowups(db)){
    const outcome=node('follow:'+x.seed+':'+x.repo,'inspected_tag',x.repo+' '+x.tag,x.url);
    if(x.status==='release'){
      const fix=node('edit:'+x.seed+':'+x.repo,'corresponding_edit',x.repo+(x.id?' · PLC0207':' · Delint'),x.edit);
      edge(repo(x.repo),fix,'corresponding_edit',x.edit,{seed:x.seed});edge(fix,outcome,'in_downstream_release',x.url,{chain:x.id||db.traceSet?.anchor.id});
    }else edge(repo(x.repo),outcome,x.status,x.url,{seed:x.seed});
  }
  extendGraph(db,node,edge,repo);
  return {meta:db.meta,nodes:[...nodes.values()],edges};
}
