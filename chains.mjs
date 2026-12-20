import {checkExpansion,extraFields} from './recipients.mjs';
import {checkOrigins,timeSpan} from './origins.mjs';
// A released code change is a separate unit from a version mention in P24.
const fullSha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s);
const lineNumber=n=>Number.isSafeInteger(n)&&n>0;
const codePath=p=>typeof p==='string'&&/^[\w/.-]+$/.test(p)&&!p.includes('..')&&!p.startsWith('/');
const gitRoot=side=>'https://github.com/'+side.repo;
const blobURL=(side,revision,path,line)=>gitRoot(side)+'/blob/'+revision+'/'+path+'#L'+line;
function ensureChain(ok,context){if(!ok)throw Error('Invalid chain evidence: '+context)}
export function validateChainSet(db){
 const set=db.traceSet;if(!set&&db.meta.version==='0.1.0')return true;
 ensureChain(set?.anchor?.id==='C-001'&&Array.isArray(set.ports),'missing register');
 const keys=new Set(),sources=new Set(),targets=new Set(),prs=new Set(),versions=new Map();
 const cutoff=Date.parse(db.meta.snapshot+'T23:59:59Z');
 for(const x of [set.anchor,...set.ports]){
  const {up,down,id}=x,port=x!==set.anchor;
  ensureChain(/^C-\d{3,}$/.test(id)&&!keys.has(id),id);keys.add(id);
  ensureChain(up.repo===(port?'sqlfluff/sqlfluff':'astral-sh/ruff')&&down.repo===(port?'quarylabs/sqruff':'home-assistant/core'),id+' route');
  ensureChain(lineNumber(up.pr)&&!prs.has(up.repo+'#'+up.pr)&&!sources.has(up.sha)&&!targets.has(down.sha)&&up.sha!==down.sha,id+' duplicate');
  prs.add(up.repo+'#'+up.pr);sources.add(up.sha);targets.add(down.sha);
  ensureChain(typeof up.agent==='string'&&/^(?:Claude(?: (?:Opus|Sonnet|Fable|Haiku) [\d.]+(?: \(1M context\))?)?|copilot-swe-agent\[bot\]|Copilot(?: Autofix powered by AI)?)$/i.test(up.agent),id+' credit');
  for(const s of [up,down]){
   const rel=s.release,p=s.proof;
   ensureChain(fullSha(s.sha)&&fullSha(rel.sha)&&/^v?\d+\.\d+\.\d+(?:\.post\d+)?$/.test(rel.tag)&&rel.url===gitRoot(s)+'/releases/tag/'+rel.tag,id+' tag');
   const v=versions.get(rel.url);ensureChain(!v||(v.sha===rel.sha&&v.at===rel.at),id+' conflicting tag');versions.set(rel.url,rel);
   ensureChain(Date.parse(s.at)<=Date.parse(rel.at)&&Date.parse(rel.at)<=cutoff,id+' publication time');
   ensureChain(codePath(p.path)&&lineNumber(p.line)&&lineNumber(p.tagLine)&&typeof p.text==='string'&&p.text.trim().length>=8&&!/^(?:#|\/\/|\/\*)/.test(p.text),id+' line');
   ensureChain(typeof s.title==='string'&&s.title.length>2,id+' subject');
  }
  ensureChain(Date.parse(up.release.at)<Date.parse(down.at),id+' chronology');
  if(port){
   ensureChain(/^src\/sqlfluff\/.+\.py$/.test(up.proof.path)&&/^crates\/[^/]+\/src\/.+\.rs$/.test(down.proof.path)&&!/(?:^|\/)tests?\//.test(down.proof.path),id+' source paths');
   ensureChain(x.match==='sha-in-message'&&x.ref===up.sha&&x.statement?.includes(up.sha),id+' provenance');
   ensureChain(x.fixture?.text?.trim().length>=20&&x.fixture.text.length<=150,id+' test case');
   for(const f of [x.fixture.up,x.fixture.down])ensureChain(codePath(f.path)&&/\.(?:sql|ya?ml)$/.test(f.path)&&lineNumber(f.line),id+' fixture');
  }else{
   const obs=db.followups.filter(f=>f.status==='release');const s=db.seeds.find(s=>s.id===x.seed);
   ensureChain(obs.length===1&&obs[0].repo===down.repo&&obs[0].edit.endsWith('/'+down.sha)&&obs[0].tag===down.release.tag&&s?.number===up.pr&&s.release===up.release.url&&s.agent===up.agent&&Date.parse(obs[0].at)>=Date.parse(down.at)&&Date.parse(obs[0].at)<Date.parse(down.release.at),id+' original follow-up');
  }
 }
 const f=set.funnel;
 ensureChain(f.selected===set.ports.length&&f.linked===set.screening.length+set.ports.length,'funnel');
 for(const r of set.screening){ensureChain(fullSha(r.up)&&fullSha(r.down)&&!sources.has(r.up)&&!targets.has(r.down)&&['no-runtime-pair','no-release-blame','no-shared-example','no-explicit-reference','outside-batch','chronology','missing-tag'].includes(r.reason),'screening');sources.add(r.up);targets.add(r.down)}
 ensureChain(f.shared===f.selected+set.screening.filter(v=>v.reason==='outside-batch').length&&f.code===f.shared+set.screening.filter(v=>['no-shared-example','no-explicit-reference'].includes(v.reason)).length,'screening totals');
 checkExpansion(db);checkOrigins(db);
 return true;
}
export function chainRows(db){
 if(!db.traceSet)return [];
 const trial=db.trials.find(t=>t.seed==='ruff-23275'&&t.mode==='stable');
 const ha=db.followups.find(f=>f.status==='release');
 return [db.traceSet.anchor,...db.traceSet.ports,...(db.traceSet.expansion?.cases||[]),...(db.traceSet.origins?.cases||[])].sort((a,b)=>a.id.localeCompare(b.id)).map(x=>{
  const {up,down,id,basis}=x,port=!basis&&id!=='C-001',api=x.kind==='api-use';
  const mix=extraFields(x,db);
  return {id,kind:x.kind||(port?'direct-port':'diagnostic-followup'),source_repo:up.repo,target_repo:down.repo,
    source_pr:gitRoot(up)+'/pull/'+up.pr,issue:up.pr,topic:up.title,agent:up.agent,source_sha:up.sha,source_at:up.at,
    upstream_commit:gitRoot(up)+'/commit/'+up.sha,source_tag:up.release.tag,source_published:up.release.at,source_release:up.release.url,
    source_patch_line:blobURL(up,up.sha,up.proof.path,up.proof.line),source_line:blobURL(up,up.release.sha,up.proof.path,up.proof.tagLine),source_code:up.proof.text,
    target_sha:down.sha,target_at:down.at,downstream_commit:gitRoot(down)+'/commit/'+down.sha,target_title:down.title,
    target_tag:down.release.tag,target_published:down.release.at,target_release:down.release.url,
    target_patch_line:blobURL(down,down.sha,down.proof.path,down.proof.line),target_line:blobURL(down,down.release.sha,down.proof.path,down.proof.tagLine),target_code:down.proof.text,
    pointer:api?mix.shipped_import:port?gitRoot(down)+'/blob/'+down.sha+'/.sqlfluff-sha':trial.url,
    statement:api?basis.shipped.manifest.text:basis?basis.prior.text+' → '+basis.next.text:port?x.statement:'PLC0207 · Roomba / Bang & Olufsen · 0.15.1 → 0.15.10',
    fixture:port?x.fixture.text:'',source_test:api?'':port?blobURL(up,up.sha,x.fixture.up.path,x.fixture.up.line):trial.url,
    target_test:api?'':basis?mix.target_pr:port?blobURL(down,down.sha,x.fixture.down.path,x.fixture.down.line):ha.pr,
    ...mix,target_credit:basis?.language?(down.agent||''):'',credit_checked:basis?.language?'both':'source',source_definition:up.declaration?blobURL(up,up.release.sha,up.declaration.path,up.declaration.tagLine):'',language:basis?.language||'',form:basis?.form||'',...timeSpan({target_at:down.at,source_published:up.release.at,target_published:down.release.at}),second_line:id!=='C-001'?'':blobURL(down,down.release.sha,'homeassistant/components/bang_olufsen/util.py',37),
    release_gap_days:Math.floor((Date.parse(down.release.at)-Date.parse(up.release.at))/86400000)};
 });
}
export function extendGraph(db,node,edge,repo){
 const linked=new Set();
 for(const r of chainRows(db).filter(x=>x.kind!=='diagnostic-followup')){
  const tag={chain:r.id};
  const up=node('source:'+r.source_sha,'change',r.topic,r.upstream_commit),down=node('edit:'+r.target_sha,'corresponding_edit',r.target_title,r.downstream_commit);
  const first=node('tag:'+r.source_repo+'@'+r.source_tag,'release',r.source_repo+' '+r.source_tag,r.source_release);
  const last=node('tag:'+r.target_repo+'@'+r.target_tag,'inspected_tag',r.target_repo+' '+r.target_tag,r.target_release);
  if(!linked.has(r.source_sha)){
    linked.add(r.source_sha);
    edge(node('agent:'+r.agent,'declared_agent',r.agent),up,'attributed',r.upstream_commit);
    edge(repo(r.source_repo),up,'change_in',r.source_pr);
    edge(up,first,'listed_in_release',r.source_release);
  }
  if(r.kind==='api-use')edge(up,down,'api_reference',r.target_line,{...tag,symbol:r.symbol,definition:r.source_line,import:r.shipped_import,manifest:r.shipped_manifest});
  else edge(up,down,'explicit_port',r.pointer,{...tag,sourceExample:r.source_test,targetExample:r.target_test});
  edge(repo(r.target_repo),down,'corresponding_edit',r.downstream_commit,tag);
  edge(down,last,'in_downstream_release',r.target_line,tag);
 }
}
