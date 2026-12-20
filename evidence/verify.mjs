// Run locally with two existing git object databases. Never checks out or runs either project.
// node evidence/verify.mjs ../tracing/sql.git ../tracing/sqr.git [new-output.json]
import {readFileSync,writeFileSync} from 'node:fs';
import {strict as assert} from 'node:assert';
import {git,marker,blobs} from './git.mjs';
import {checkBlame,verifyRecord} from './check.mjs';
import {validate} from '../sdk.mjs';
const [src,dst,file]=process.argv.slice(2);
if(!src||!dst)throw Error('Expected paths to SQLFluff and Sqruff git repositories');
const db=JSON.parse(readFileSync(new URL('../data/snapshot.json',import.meta.url),'utf8'));validate(db);
const ports=db.traceSet.ports, results=new Map(ports.map(p=>[p.id,{}]));
const releases=JSON.parse(readFileSync(new URL('releases.json',import.meta.url),'utf8'));
const at=(blob,n)=>blob?.split(/\r?\n/)[n-1]?.trim();
for(const [dir,k] of [[src,'up'],[dst,'down']]){
 const requests=[];const tags=new Map();
 for(const p of ports){
   const s=p[k],v=s.release,f=p.fixture[k],proof=s.proof;
   if(!tags.has(v.tag))tags.set(v.tag,git(dir,['rev-parse','refs/tags/'+v.tag+'^{commit}']).trim());
   assert.equal(releases[s.repo].find(x=>x.tag===v.tag)?.at,v.at);
   requests.push(s.sha,s.sha+':'+proof.path,v.sha+':'+proof.path,s.sha+':'+f.path);
   if(k==='down')requests.push(s.sha+':.sqlfluff-sha');
 }
 const data=blobs(dir,requests);
 for(const [i,p] of ports.entries()){
  try{
   const s=p[k],v=s.release,f=p.fixture[k],proof=s.proof,entry=results.get(p.id);
   git(dir,['merge-base','--is-ancestor',s.sha,v.sha]);
   const loc=proof.tagLine+','+proof.tagLine;
   checkBlame(s,git(dir,['blame','--line-porcelain','-L',loc,v.sha,'--',proof.path]));
   const body=data.get(s.sha).split('\n\n').slice(1).join('\n\n');
   const header=data.get(s.sha).split('\n\n')[0];
   assert.equal(Number(header.match(/^committer .* (\d+) [+-]\d{4}$/m)?.[1])*1000,Date.parse(s.at));
   assert.equal(body.split('\n')[0].trim(),s.title.trim());
   entry[k]={sha:s.sha,tag:tags.get(v.tag),source:at(data.get(s.sha+':'+proof.path),proof.line),atRelease:at(data.get(v.sha+':'+proof.path),proof.tagLine),example:at(data.get(s.sha+':'+f.path),f.line)};
   if(k==='up')entry.attribution=marker(body);else{
     entry.description=body;entry.ref=data.get(s.sha+':.sqlfluff-sha').trim();verifyRecord(p,entry);
   }
   if((i+1)%25===0)console.log(k,i+1);
  }catch(e){throw Error('Audit failed at '+p.id+' / '+k+': '+e.message.slice(0,145))}
 }
}
const receipt={version:db.meta.version,method:'local-git-release-line-replay',scope:'SQLFluff → Sqruff; excludes diagnostic-followup C-001',humanReview:false,passed:results.size,checkedLines:2*results.size,ids:[...results.keys()].sort()};
if(file)writeFileSync(file,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
console.log('Confirmed:',receipt.passed,'pairs;',receipt.checkedLines,'release-line origins');
