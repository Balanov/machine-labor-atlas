// Reconstruct candidate ports using two local, non-shallow-at-the-target Git histories.
// node evidence/mine.mjs path/to/sqlfluff.git path/to/sqruff.git results.json
import {readFileSync,writeFileSync} from 'node:fs';
import {git,marker,pointer,production,sharedFixture,readPatches,blobs} from './git.mjs';
import {originLines,byBlame} from './attribution.mjs';
const [src,dst,out]=process.argv.slice(2);if(!out)throw Error('Usage: node evidence/mine.mjs SOURCE_GIT RECIPIENT_GIT OUTPUT_JSON');
const rel=JSON.parse(readFileSync(new URL('./releases.json',import.meta.url),'utf8'));
function releaseIndex(dir,repo){
 const tags=git(dir,['tag','--list']).split(/\r?\n/);const selection=rel[repo].filter(r=>tags.includes(r.tag));
 if(!selection.length)throw Error('Release tags missing for '+repo);
 const ids=git(dir,['rev-parse',...selection.map(r=>r.tag+'^{commit}')]).trim().split(/\r?\n/);
 const releases=new Map();
 for(const [i,r] of selection.entries()){
   const target={...r,sha:ids[i]};
   const hashes=git(dir,['rev-list','--since=2025-08-01',ids[i]]).trim().split(/\r?\n/);
   for(const sha of hashes)if(!releases.has(sha))releases.set(sha,target);
 }
 return {releases,head:ids.at(-1)};
}
const repoA='sqlfluff/sqlfluff',repoB='quarylabs/sqruff';
const left=releaseIndex(src,repoA),right=releaseIndex(dst,repoB);
const pre=['log','--no-merges','--no-color','--no-ext-diff','--no-textconv','--since=2025-08-01'];
const upstream=new Map();
for(const part of git(src,[...pre,'--format=%x1e%H%x1f%cI%x1f%s%x1f%(trailers:key=Co-authored-by)',left.head]).split('\x1e').slice(1)){
 const [sha,at,title,trailers]=part.split('\x1f'),agent=marker(trailers||'');if(!agent)continue;
 const pr=title.match(/\(#(\d+)\)\s*$/)?.[1];
 upstream.set(sha,{repo:repoA,sha,at,title,agent,pr:pr?+pr:null,release:left.releases.get(sha)});
}
const rejected=[],candidates=[];let cross=0;
const downLog=git(dst,[...pre,'--format=%x1e%H%x1f%cI%x1f%s%x1f%B%x1f%(trailers:key=Co-authored-by)%x1f','-p',right.head,'--','.sqlfluff-sha']);
for(const part of downLog.split('\x1e').slice(1)){
 const [sha,at,title,body,trailers,patch]=part.split('\x1f'),ref=pointer(patch||'');
 const up=upstream.get(ref);if(!up)continue;cross++;
 const down={repo:repoB,sha,at,title,agent:marker(trailers||''),release:right.releases.get(sha)};
 const reject=reason=>rejected.push({up:ref,down:sha,reason});
 if(!up.release||!down.release){reject('missing-tag');continue}
 if(!(Date.parse(up.at)<=Date.parse(up.release.at)&&Date.parse(up.release.at)<Date.parse(at)&&Date.parse(at)<=Date.parse(down.release.at))){reject('chronology');continue}
 const pr=up.pr;const refText=body.split('\n').find(l=>l.includes(ref)&&!/(?:@|session|token|password|secret)/i.test(l));
 const match=body.includes(ref)?'sha-in-message':refText?'pr-in-message':pr&&new RegExp('(?:#|\\()'+pr+'\\b').test(title)?'pr-in-subject':'pointer';
 const statement=refText?.slice(0,refText.indexOf(ref)+ref.length).trim()||null;
 candidates.push({up,down,ref,match,statement});
}
const upPatches=readPatches(src,candidates.map(c=>c.up.sha)),downPatches=readPatches(dst,candidates.map(c=>c.down.sha));
function code(dir,side,patches,lang){
 const result=new Map(),keys=[],origins=new Map();
 const work=candidates.map(c=>{
   const {sha,release}=c[side];const files=patches.get(sha).files.filter(x=>production(x.path,lang));
   for(const f of files)keys.push(release.sha+':'+f.path);
   return {sha,release,files};
 });
 const content=blobs(dir,keys);
 for(const {sha,release,files} of work){
   const lines=files.map(f=>{
     const key=release.sha+':'+f.path,tag=content.get(key);if(!tag)return null;
     if(!origins.has(key))origins.set(key,originLines(git(dir,['blame','--incremental',release.sha,'--',f.path]),f.path));
     return byBlame(f.path,f.hunks,origins.get(key),tag,sha);
   }).filter(Boolean).sort((a,b)=>b.rank-a.rank);
   result.set(sha,{files:files.length,proof:lines[0]||null});
 }
 return result;
}
const lp=code(src,'up',upPatches,'py'),rp=code(dst,'down',downPatches,'rs'),qualified=[];
for(const c of candidates){const a=lp.get(c.up.sha),b=rp.get(c.down.sha),u=upPatches.get(c.up.sha),d=downPatches.get(c.down.sha);
 if(d.ptr!==c.ref)throw Error('Pointer mismatch');
 if(!a.proof||!b.proof){rejected.push({up:c.ref,down:c.down.sha,reason:!a.files||!b.files?'no-runtime-pair':'no-release-blame',title:c.down.title});continue}
 const fixture=sharedFixture(u.files,d.files);
 for(const [s,v] of [[c.up,a],[c.down,b]]){const {rank,...proof}=v.proof;s.proof=proof}
 qualified.push({...c,fixture});
}
qualified.sort((a,b)=>Date.parse(a.down.at)-Date.parse(b.down.at)||(a.down.sha<b.down.sha?-1:1));
const stats={cross,qualified:qualified.length,withExample:qualified.filter(x=>x.fixture).length,byReference:{},exclusions:{}};
for(const v of qualified)stats.byReference[v.match]=(stats.byReference[v.match]||0)+1;
for(const v of rejected)stats.exclusions[v.reason]=(stats.exclusions[v.reason]||0)+1;
writeFileSync(out,JSON.stringify({stats,qualified,rejected},null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(stats));
