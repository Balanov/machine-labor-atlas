// Distinct-source cohort. The selected API definitions are deliberately scoped;
// a string in a dependency manifest alone never constitutes a chain.
const originBindings={
 experimental_streamTranscribe:['vercel/ai','ai','exported-call'],
 WithStringFormatValidator:['getkin/kin-openapi','openapi3','call'],
 WithInputSchema:['mark3labs/mcp-go','mcp','call'],
 WithTaskCapabilities:['mark3labs/mcp-go','server','call'],
 WithEndpointTimeout:['mark3labs/mcp-go','client/transport','call'],
 GetTextFromContent:['mark3labs/mcp-go','mcp','call'],
 NewInMemoryEventStore:['mark3labs/mcp-go','server','call'],
 SamplingMessageV2:['modelcontextprotocol/go-sdk','mcp','struct-literal'],
 ToolResult:['PrefectHQ/fastmcp','fastmcp.tools','constructor'],
 CodeMode:['PrefectHQ/fastmcp','fastmcp.experimental.transforms.code_mode','constructor'],
 RateLimitingMiddleware:['PrefectHQ/fastmcp','fastmcp.server.middleware.rate_limiting','constructor']
};
function originSyntax(x,v){
 const {basis:b,down,up}=x,s=b.symbol,rule=originBindings[s];
 if(!rule||rule[0]!==up.repo||rule[2]!==b.form||!v?.imp||!v.manifest)return false;
 const [repo,pkg,form]=rule,imp=v.imp.text,m=v.manifest,raw=down.proof.text,def=up.proof.text;
 const code=raw.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60[^\x60]*\x60/g,' ').replace(/(?:\/\/|#).*$/,'');
 if(/^(?:\/|#|\*)/.test(raw)||v.imp.path!==down.proof.path||!down.proof.path.startsWith(m.path.slice(0,m.path.lastIndexOf('/')+1)))return false;
 if(b.language==='TypeScript'){
   const rel=b.resolvedRelease,decl=up.declaration;
   return form==='exported-call'&&b.module==='ai'&&b.packagePath===pkg&&down.repo==='dtinth/vxbeamer'&&
     up.proof.path==='packages/ai/src/transcribe/index.ts'&&def==="export { streamTranscribe as experimental_streamTranscribe } from './stream-transcribe';"&&
     decl?.path==='packages/ai/src/transcribe/stream-transcribe.ts'&&decl.text==='export function streamTranscribe({'&&Number.isInteger(decl.line)&&decl.line>0&&Number.isInteger(decl.tagLine)&&decl.tagLine>0&&
     imp==='import { experimental_streamTranscribe, type TranscriptionStreamPart } from "ai";'&&/^return experimental_streamTranscribe\(\{/.test(code)&&down.proof.path.startsWith('packages/vxasr/src/')&&
     v.declared?.path==='packages/vxasr/package.json'&&v.declared.text==='"ai": "catalog:",'&&Number.isSafeInteger(v.declared.line)&&v.declared.line>0&&
     m.path==='pnpm-lock.yaml'&&v.importer?.path===m.path&&v.importer.text==='packages/vxasr:'&&Number.isInteger(v.importer.line)&&v.importer.line>0&&v.importer.line<m.line-2&&
     v.dependency?.path===m.path&&v.dependency.line===m.line-2&&v.dependency.text==='ai:'&&/^ai@\d+\.\d+\.\d+$/.test(m.version)&&m.text.startsWith('version: '+m.version.slice(3)+'(')&&
     rel?.tag===m.version&&rel.sha===m.revision&&Date.parse(rel.at)<=Date.parse(down.at)&&rel.url==='https://github.com/vercel/ai/releases/tag/'+encodeURIComponent(rel.tag);
 }
 if(b.language==='Python'){
   if(form!=='constructor'||b.module!=='fastmcp'||b.packagePath!==pkg||imp!=='from '+pkg+' import '+s||!new RegExp('^class '+s+'[( :]').test(def))return false;
   if(!new RegExp('(?:^|[^.\\w])'+s+'\\(').test(code)||!/^v\d+\.\d+\.\d+$/.test(m.version))return false;
   if(m.path.split('/').at(-1)==='uv.lock')return m.nameText==='name = "fastmcp"'&&m.nameLine===m.line-1&&m.nameLine>0&&m.text==='version = "'+m.version.slice(1)+'"';
   return m.path==='pyproject.toml'&&m.text==='"fastmcp=='+m.version.slice(1)+'",';
 }
 if(b.language!=='Go'||form==='constructor'||b.module!=='github.com/'+repo||b.packagePath!==b.module+'/'+pkg)return false;
 const binding=/^(?:([a-zA-Z_]\w*)\s+)?"([\w./-]+)"$/.exec(imp);
 if(!binding||binding[2]!==b.packagePath)return false;
 const alias=binding[1]||pkg.split('/').at(-1),rx='(?:^|[^.\\w])'+alias+'\\.'+s;
 if(form==='struct-literal'){
   if(def!=='type '+s+' struct {'||!new RegExp(rx+'\\{').test(code))return false;
 }else if(!new RegExp('^func '+s+'[\\[(]').test(def)||!new RegExp(rx+'(?:\\[[\\w.]+\\])?\\(').test(code))return false;
 if(!/^v\d+\.\d+\.\d+(?:-0\.\d{14}-[\da-f]{12})?$/.test(m.version)||m.path.split('/').at(-1)!=='go.mod'||m.text!==b.module+' '+m.version)return false;
 return !m.version.includes('-0.')||m.revision.startsWith(m.version.slice(-12));
}
export function checkOrigins(db){
 const {origins,...previous}=db.traceSet;
 if(!origins){if(db.meta.version==='0.4.0')throw Error('Missing origins');return}
 const baseline=JSON.stringify({...db,traceSet:previous}).toLowerCase();
 const old=[previous.anchor,...previous.ports,...previous.expansion.cases];
 const IDs=new Set(old.map(x=>x.id)),edits=new Set(old.map(x=>x.down.sha)),sources=new Set();
 const names=new Set(old.map(x=>x.down.repo.toLowerCase())),identities=[...previous.expansion.baseline,...previous.expansion.cases.map(x=>x.identity)];
 const owners=new Set(identities.map(o=>o.ownerId)),repos=new Set(identities.map(o=>o.id));
 const hash=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s),pos=n=>Number.isSafeInteger(n)&&n>0;
 const loc=p=>p&&pos(p.line)&&typeof p.text==='string'&&p.text.trim()===p.text&&p.text.length>0&&p.text.length<500&&!/[\n\r]/.test(p.text)&&/^[\w.-][\w./-]+$/.test(p.path)&&!p.path.includes('..');
 const valid=(ok,msg)=>{if(!ok)throw Error('Distinct-source cohort: '+msg)};
 valid(db.meta.version==='0.4.0'&&origins.baseline==='0.3.0'&&Array.isArray(origins.cases)&&origins.cases.length===Object.keys(originBindings).length,'scope');
 const seen=new Set();
 for(const x of origins.cases){
   const {up,down,identity:i,basis:b,id}=x;
   valid(/^C-\d{3,}$/.test(id)&&!IDs.has(id)&&x.kind==='api-use'&&!seen.has(b.symbol),id+' record');IDs.add(id);seen.add(b.symbol);
   valid(!sources.has(up.sha)&&!baseline.includes(up.sha)&&!edits.has(down.sha)&&up.sha!==down.sha,id+' repeated SHA');sources.add(up.sha);edits.add(down.sha);
   valid(pos(i.ownerId)&&pos(i.id)&&!owners.has(i.ownerId)&&!repos.has(i.id)&&!names.has(i.repo.toLowerCase())&&i.private===false&&i.fork===false&&i.repo===down.repo&&i.url==='https://github.com/'+i.repo&&i.repo.split('/')[0].toLowerCase()!==up.repo.split('/')[0].toLowerCase(),id+' public identity');
   owners.add(i.ownerId);repos.add(i.id);names.add(i.repo.toLowerCase());
   valid(down.agent===null||/^(?:Claude(?: (?:Opus|Sonnet|Haiku|Fable) [\d.]+(?: \(1M context\))?)?|Copilot|copilot-swe-agent\[bot\])$/.test(down.agent),id+' recipient credit');
   valid(pos(up.pr)&&(!up.merge||hash(up.merge))&&/^(?:Claude(?: (?:Opus|Sonnet|Haiku|Fable) [\d.]+(?: \(1M context\))?)?|Copilot|copilot-swe-agent\[bot\])$/.test(up.agent),id+' credit');
   for(const a of [up,down]){
     const r=a.release,p=a.proof;
     valid(/^[\w.-]+\/[\w.-]+$/.test(a.repo)&&!a.repo.includes('..')&&hash(a.sha)&&hash(r.sha)&&/^(?:v|ai@|vxasr@)?\d+\.\d+\.\d+(?:\.\d+-release)?$/.test(r.tag)&&r.url==='https://github.com/'+a.repo+'/releases/tag/'+encodeURIComponent(r.tag),id+' release identity');
     valid(a.title&&Date.parse(a.at)<=Date.parse(r.at)&&Date.parse(r.at)<=Date.parse(db.meta.snapshot+'T23:59:59Z'),id+' release chronology');
     valid(loc(p)&&pos(p.tagLine)&&!/(?:^|\/)(?:tests?|examples?|fixtures?|vendor|node_modules|docs?|testdata)\/|_test\.go$|\.test\.ts$/i.test(p.path)&&p.path.endsWith(b.language==='Python'?'.py':b.language==='TypeScript'?'.ts':'.go'),id+' application line');
   }
   valid(hash(b.parent)&&b.parent!==down.sha&&typeof b.existingFile==='boolean'&&Date.parse(up.release.at)<Date.parse(down.at),id+' adoption chronology');
   for(const v of [b.origin,b.shipped])valid(loc(v.imp)&&loc(v.manifest)&&hash(v.manifest.revision)&&originSyntax(x,v),id+' API/dependency mismatch');
 }
}
export function timeSpan(r){
 return {edit_lag_seconds:(Date.parse(r.target_at)-Date.parse(r.source_published))/1000,ship_lag_seconds:(Date.parse(r.target_published)-Date.parse(r.target_at))/1000};
}
