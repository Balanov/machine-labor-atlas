// One new chain per new GitHub owner. This targeted extension is separate from
// the original SQL port cohort and from P24's release-title sample.
import {apiUse,connectors,dependency} from './evidence/adoption.mjs';
const id40=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const positive=n=>Number.isSafeInteger(n)&&n>0;
const permitted=p=>typeof p==='string'&&/^[a-zA-Z0-9_.-][\w./-]*$/.test(p)&&!p.includes('..');
const pos=p=>p&&permitted(p.path)&&positive(p.line)&&typeof p.text==='string'&&p.text.trim().length>0&&p.text.length<500;
const homeURL=r=>'https://github.com/'+r;
const partURL=(repo,sha,x)=>homeURL(repo)+'/blob/'+sha+'/'+x.path+'#L'+x.line;
function requireProof(ok,k){if(!ok)throw Error('Inconsistent recipient evidence: '+k)}
export function checkExpansion(db){
 const pop=db.traceSet.expansion;if(!pop){requireProof(db.meta.version==='0.2.0','extension missing');return}
 const originals=[db.traceSet.anchor,...db.traceSet.ports];
 const refs=new Set(originals.map(r=>r.up.sha+':'+r.down.repo.toLowerCase()));
 const ids=new Set(originals.map(r=>r.id)),targets=new Set(originals.map(x=>x.down.sha));
 const stable=new Map(),origins=new Map(),repos=new Set(),owners=new Set(),numbers=new Set(),sources=new Map();
 function identity(i){
   requireProof(i&&positive(i.id)&&positive(i.ownerId)&&i.private===false&&i.fork===false&&/^[\w.-]+\/[\w.-]+$/.test(i.repo)&&i.url===homeURL(i.repo),'public identity');
   requireProof(!repos.has(i.repo.toLowerCase())&&!owners.has(i.ownerId)&&!numbers.has(i.id),'duplicate project or owner');
   owners.add(i.ownerId);numbers.add(i.id);repos.add(i.repo.toLowerCase());
 }
 for(const m of pop.baseline)identity(m);
 requireProof(pop.baseline.length===2&&originals.every(x=>repos.has(x.down.repo.toLowerCase())),'baseline mismatch');
 for(const {up,down,id,identity:org,kind,basis:b} of pop.cases){
   identity(org);const pair=up.sha+':'+down.repo.toLowerCase();
   requireProof(/^C-\d{3,}$/.test(id)&&!ids.has(id)&&!targets.has(down.sha)&&!refs.has(pair)&&down.repo===org.repo&&down.repo!==up.repo&&id40(b.parent)&&b.parent!==down.sha,id+' identity');
   ids.add(id);targets.add(down.sha);refs.add(pair);
   requireProof(positive(up.pr)&&/^Claude(?: (?:Opus|Sonnet|Haiku|Fable) [\d.]+(?: \(1M context\))?)?$/.test(up.agent),id+' AI marker');
   const issuer=up.repo+'#'+up.pr;
   if(origins.has(issuer))requireProof(origins.get(issuer)===up.sha,id+' inconsistent source');origins.set(issuer,up.sha);
   const canonical=[up.repo,up.pr,up.agent,up.title,up.at,up.release.sha].join('|');
   if(sources.has(up.sha))requireProof(sources.get(up.sha)===canonical,id+' attribution drift');sources.set(up.sha,canonical);
   for(const side of [up,down]){
     const r=side.release;
     requireProof(id40(side.sha)&&id40(r.sha)&&/^v?\d+\.\d+\.\d+$/.test(r.tag)&&r.url===homeURL(side.repo)+'/releases/tag/'+r.tag,id+' tag');
     requireProof(pos(side.proof)&&positive(side.proof.tagLine)&&side.proof.text.length>=8&&typeof side.title==='string'&&side.title.trim(),id+' code');
     requireProof(Date.parse(side.at)<=Date.parse(r.at)&&Date.parse(r.at)<=Date.parse(db.meta.snapshot+'T23:59:59Z'),id+' release date');
     if(stable.has(r.url))requireProof(stable.get(r.url)===r.at+r.sha,id+' differing tags');stable.set(r.url,r.at+r.sha);
   }
   requireProof(Date.parse(up.release.at)<Date.parse(down.at),id+' chronology');
   if(kind==='diagnostic-followup'){
     const anchor=db.traceSet.anchor.up;
     requireProof(up.sha===anchor.sha&&up.release.sha===anchor.release.sha&&up.pr===anchor.pr&&up.repo===anchor.repo&&up.agent===anchor.agent&&JSON.stringify(up.proof)===JSON.stringify(anchor.proof),id+' diagnostic origin');
     requireProof(db.trials.some(t=>t.mode==='stable'&&t.url===b.trial&&t.projects.some(p=>p.repo===down.repo&&p.files.includes(partURL(down.repo,b.parent,b.before)))),id+' diagnostic');
     requireProof([b.prior,b.next,b.before].every(pos)&&b.prior.path==='.pre-commit-config.yaml'&&b.next.path===b.prior.path&&b.prior.text==='rev: v0.15.0'&&b.next.text==='rev: v'+up.release.tag&&positive(b.pr),id+' tool change');
     requireProof(b.before.path===down.proof.path&&b.before.text.includes('.split("_")[0]')&&down.proof.text===b.before.text.replace('.split("_")[0]','.split("_", maxsplit=1)[0]'),id+' operation');
   }else{
     const s=connectors[b.lib];requireProof(kind==='api-use'&&s&&s.repo===up.repo&&up.proof.path===s.path&&s.first===up.release.tag&&s.symbols.includes(b.symbol),id+' API identity');
     requireProof(up.proof.text.startsWith(b.lib==='zod'?'exactPartial(...args) {':'func '+b.symbol+'('),id+' API introduced');
     const path=down.proof.path;
     requireProof(!/(^|\/)(?:vendor|examples?|tests?|fixtures?|node_modules)\/|_test\.go$|\.test\.ts$/.test(path)&&path.endsWith(b.lib==='zod'?'.ts':'.go')&&typeof b.existingFile==='boolean',id+' production file');
     for(const v of [b.origin,b.shipped]){
       const m=v.manifest;
       requireProof(pos(v.imp)&&v.imp.path===path&&apiUse(b.lib,b.symbol,down.proof.text,v.imp.text),id+' API usage');
       requireProof(pos(m)&&m.path.split('/').at(-1)===(b.lib==='zod'?'package.json':'go.mod')&&path.startsWith(m.path.slice(0,m.path.lastIndexOf('/')+1))&&m.version&&dependency(b.lib,m.text)===m.version&&id40(m.revision),id+' dependencies');
     }
   }
 }
 requireProof(pop.cases.length===pop.screen.confirmedAPI+pop.screen.resolvedDiagnostic&&pop.cases.filter(c=>c.kind==='api-use').length===pop.screen.confirmedAPI,'sample accounting');
}
export function currentFollowups(db){return db.followups.map(f=>{
 const x=db.traceSet?.expansion?.cases.find(v=>v.kind==='diagnostic-followup'&&v.down.repo===f.repo&&v.up.repo==='astral-sh/ruff');
 if(!x)return f;
 return {...f,status:'release',tag:x.down.release.tag,url:x.down.release.url,edit:homeURL(f.repo)+'/commit/'+x.down.sha,pr:homeURL(f.repo)+'/pull/'+x.basis.pr,at:x.down.at,locations:[x.down.proof.path+':'+x.down.proof.tagLine],id:x.id};
})}
export function extraFields(x,db){
 const pop=db.traceSet.expansion,org=x.identity||pop?.baseline.find(o=>o.repo===x.down.repo),b=x.basis,s=x.down,api=x.kind==='api-use';
 const u=(sha,item)=>item?partURL(s.repo,sha,item):'';
 return {batch:b?.language?'v0.4':b?'v0.3':'v0.2',recipient_id:org?.id??'',owner_id:org?.ownerId??'',symbol:b?.symbol||'',parent_sha:b?.parent||'',
  origin_import:api?u(s.sha,b.origin.imp):'',shipped_import:api?u(s.release.sha,b.shipped.imp):'',
  origin_manifest:b?u(s.sha,api?b.origin.manifest:b.next):'',shipped_manifest:api?u(s.release.sha,b.shipped.manifest):'',
  dependency_at_edit:api?b.origin.manifest.version:'',dependency_at_release:api?b.shipped.manifest.version:'',
  imported_module:api?(b.module||connectors[b.lib].module):'',binding:api?b.shipped.imp.text:'',previous_reference:b?u(b.parent,api?null:b.before):'',prior_manifest:b&&!api?u(b.parent,b.prior):'',
  target_pr:b?.pr?homeURL(s.repo)+'/pull/'+b.pr:''};
}
export function recipientSummary(rows){
 return [...new Set(rows.map(x=>x.target_repo))].sort().map(repo=>{
  const hits=rows.filter(x=>x.target_repo===repo).sort((x,y)=>x.id.localeCompare(y.id)),h=hits[0];
  const fields=key=>[...new Set(hits.map(x=>x[key]))].sort().join('; ');
  return {repo,id:h.recipient_id,owner_id:h.owner_id,batch:h.batch,source:fields('source_repo'),kind:fields('kind'),chains:hits.length,commits:new Set(hits.map(x=>x.source_sha)).size,example:h.id,release:h.target_release,tags:fields('target_tag'),evidence:h.target_line,project:'https://github.com/'+repo};
 });
}
export function diversity(rows){
 const distinct=field=>new Set(rows.map(x=>x[field]).filter(Boolean)).size;
 const projects=new Map();
 for(const r of rows){const name=r.source_repo;if(!projects.has(name))projects.set(name,{targets:new Set(),origins:new Set(),n:0});const x=projects.get(name);x.targets.add(r.target_repo);x.origins.add(r.source_sha);x.n++}
 return {trace:rows.length,traceRoutes:new Set(rows.map(r=>r.source_repo+'>'+r.target_repo)).size,recipientCount:distinct('target_repo'),ownerCount:distinct('owner_id'),sourceProjects:distinct('source_repo'),sourceCommits:distinct('source_sha'),apiCount:rows.filter(x=>x.kind==='api-use').length,diagnosticCount:rows.filter(x=>x.kind==='diagnostic-followup').length,newRecipients:rows.filter(x=>x.batch==='v0.4').length,edition03Recipients:rows.filter(x=>x.batch==='v0.3').length,dualCredits04:rows.filter(x=>x.batch==='v0.4'&&x.target_credit).length,distinctAdditions:rows.filter(x=>x.batch==='v0.4').length,byUpstream:[...projects].map(([repo,x])=>({repo,recipients:x.targets.size,commits:x.origins.size,chains:x.n}))};
}
