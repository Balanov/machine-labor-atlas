// Read-only Git evidence processing. No checkout, hooks or execution of project code.
import {execFileSync} from 'node:child_process';
export function git(dir,args,input){
 const value=execFileSync('git',['--no-pager','-C',dir,'-c','core.quotepath=false','-c','core.fsmonitor=false',...args],{encoding:input===undefined?'utf8':null,input:input===undefined?undefined:Buffer.from(input,'utf8'),maxBuffer:256*1024*1024,windowsHide:true,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_NO_REPLACE_OBJECTS:'1',GIT_NO_LAZY_FETCH:'1'}});
 return value;
}
export function marker(trailers){
 for(const line of trailers.split(/\r?\n/)){
   const m=line.trim().match(/^co-authored-by:\s*(Claude(?: (?:Opus|Sonnet|Haiku|Fable) [\d.]+(?: \(1M context\))?|)|copilot-swe-agent\[bot\]|Copilot(?: Autofix powered by AI)?)\s*<[^>\s]+@(anthropic\.com|(?:users\.noreply\.)?github\.com)>$/i);
   if(m&&/^Claude/i.test(m[1])===(m[2].toLowerCase()==='anthropic.com'))return m[1].trim();
 }
 return null;
}
export function pointer(patch){const found=Array.from(patch.matchAll(/^\+([a-f0-9]{40})\r?$/gm));return found.length===1?found[0][1]:null}
export function production(p,lang){
 if(/(?:^|\/)(?:tests?|test_\w+|fixtures?|snapshots?|examples?|benches)(?:[./]|$)/.test(p))return false;
 return lang==='py'?/^src\/sqlfluff\/.+\.py$/.test(p):/^crates\/[^/]+\/src\/.+\.rs$/.test(p);
}
export function diff(patch){let n=0;const hunks=[];for(const line of patch.split(/\r?\n/)){
 const m=line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);if(m){n=+m[1];continue}
 if(!n)continue;if(line.startsWith('+')){hunks.push({text:line.slice(1).trim(),line:n});n++}else if(line.startsWith(' '))n++;
}return hunks}
function meaningful(l){return l.length>=9&&l.length<=176&&!/^(?:#|\/\/|\/\*|\* |\x22\x22\x22|'''|import |from |use |pub use |assert|mod tests|fn test_|def test_)/.test(l)&&/[a-z]{3}/i.test(l)&&!/(?:https?:|@\w+\.|bearer |secret|password|api.key)/i.test(l)&&!/^['"].*['"],?$/.test(l.replace(/[()]/g,' '))}
export function witness(file,hunks,parent,tag){
 if(typeof tag!=='string')return null;
 const before=new Set((parent??'').split(/\r?\n/).map(v=>v.trim()));const lines=tag.split(/\r?\n/).map(v=>v.trim());
 const occurrences=new Map();for(const [j,v] of lines.entries()){if(!v)continue;occurrences.set(v,occurrences.has(v)?0:j+1)}
 const matches=[];
 for(const {text,line} of hunks){const tagLine=occurrences.get(text);if(!tagLine||before.has(text)||!meaningful(text))continue;
   if(file.endsWith('.rs')&&/^(?:\s*#\[cfg\(test\)\]|\s*mod tests\s*\{)/m.test(lines.slice(0,tagLine).join('\n')))continue;
   const rank=(/[(:=]/.test(text)?8:0)+Math.min(85,text.length)*.13+(/(?:Segment|Rule|[A-Z]{3,})/.test(text)?6:0)+(/^(?:class|def|fn|pub fn|pub struct|impl|let) /.test(text)?8:0);
   matches.push({path:file,line,tagLine,text,rank});
 }
 return matches.sort((x,y)=>y.rank-x.rank)[0]||null;
}
export function sharedFixture(a,b){
 const fields=new Map();
 function ok(path,v){
   if(v.length<12||v.length>150||!/\w{3,}/.test(v)||/^(--|#|\/\*|\*|\/\/)|password|secret|api.key|https?:|@\w+\.|token\s*=/i.test(v))return false;
   if(path.endsWith('.sql'))return true;
   return /\.ya?ml$/.test(path)&&/test|fixture/i.test(path)&&!/^(?:desc|config|test_|dialect|rule|name:)/i.test(v)&&/\b(?:SELECT|FROM|WHERE|JOIN|CASE|UPDATE|OVER|RETURNING|INSERT|CREATE|PARTITION|UNION|ORDER BY|WITH|HAVING|GROUP BY|AS)\b/i.test(v);
 }
 for(const f of a)for(const h of f.hunks)if(ok(f.path,h.text))fields.set(h.text,{path:f.path,line:h.line});
 const matches=[];for(const f of b)for(const h of f.hunks){const op=fields.get(h.text);if(op&&ok(f.path,h.text))matches.push({text:h.text,up:op,down:{path:f.path,line:h.line}})}
 const score=m=>m.text.length+(m.up.path.endsWith('.sql')?200:0);
 return matches.sort((x,y)=>score(y)-score(x))[0]||null;
}
export function readPatches(dir,hashes){
 const out=new Map();
 for(let i=0;i<hashes.length;i+=40){
   const log=git(dir,['show','--no-walk=unsorted','--no-ext-diff','--no-textconv','--no-renames','--no-color','--unified=0','--format=%x1e%H',...hashes.slice(i,i+40),'--']);
   for(const chunk of log.split('\x1e').slice(1)){
    const sha=chunk.slice(0,40),files=[];let ptr=null;
    for(const p of chunk.split(/^diff --git /m).slice(1)){
      const path=p.match(/^\+\+\+ b\/(.+)$/m)?.[1]?.trim();if(!path)continue;
      if(path==='.sqlfluff-sha')ptr=pointer(p);
      if(!/\.(?:sql|py|rs|ya?ml)$/.test(path))continue;
      const hunks=diff(p);if(hunks.length)files.push({path,hunks});
    }
    out.set(sha,{ptr,files});
   }
 }
 return out;
}
export function blobs(dir,required){
 const keys=Array.from(new Set(required));const data=new Map();
 for(let i=0;i<keys.length;i+=60){const list=keys.slice(i,i+60);if(list.some(x=>/[\r\n\0]/.test(x)))throw Error('Bad object reference');
   const raw=git(dir,['cat-file','--batch'],list.join('\n')+'\n');let at=0;
   for(const key of list){const end=raw.indexOf(10,at);if(end<0)throw Error('Truncated cat-file');const header=raw.toString('utf8',at,end);at=end+1;
    if(header.endsWith(' missing')){data.set(key,null);continue}
    const size=Number(header.split(' ')[2]);if(!Number.isInteger(size)||raw[at+size]!==10)throw Error('Bad blob boundary');
    data.set(key,raw.toString('utf8',at,at+size));at+=size+1;
   }
 }
 return data;
}
