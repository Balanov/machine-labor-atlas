// Recognize references only in the scoped application sources. Not a type checker.
export const connectors={
 chi:{repo:'go-chi/chi',module:'github.com/go-chi/chi/v5',path:'middleware/client_ip.go',first:'v5.3.0',symbols:['GetClientIP','GetClientIPAddr','ClientIPFromRemoteAddr','ClientIPFromHeader','ClientIPFromXFFTrustedProxies','ClientIPFromXFF']},
 grpc:{repo:'grpc/grpc-go',module:'google.golang.org/grpc',path:'metadata/metadata.go',first:'v1.85.0',symbols:['ValueFromOutgoingContext']},
 zod:{repo:'colinhacks/zod',module:'zod',path:'packages/zod/src/v4/classic/schemas.ts',first:'v4.5.0',symbols:['exactPartial']}
};
export function apiUse(lib,sym,line,imp){
 if(!connectors[lib]?.symbols.includes(sym)||!line||!imp||/^(?:\/|\*|#)/.test(line.trim()))return false;
 const code=line.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60[^\x60]*\x60/g,' ').replace(/\/\/.*$/,'');
 if(lib==='zod')return /^import\s*\{\s*z\s*\}\s*from\s*["']zod["'];?$/.test(imp)&&/\bz\.(?:strictObject|object)\(.*\)\.exactPartial\(/.test(code);
 const match=/^(?:([A-Za-z_]\w*)\s+)?"([^"]+)"$/.exec(imp);
 const suffix=lib==='chi'?'middleware':'metadata';
 if(!match||match[2]!==connectors[lib].module+'/'+suffix)return false;
 const alias=match[1]||suffix;const m=new RegExp('(?:^|[^.\\w])'+alias+'\\.'+sym+'(?!\\w)(.*)$').exec(code);
 return !!m&&(/^\s*\(/.test(m[1])||(sym==='ClientIPFromRemoteAddr'&&/^\s*[,)]/.test(m[1])));
}
export function dependency(lib,text){
 const source=connectors[lib];if(!source||!text)return null;
 let v=lib==='zod'?/^"zod":\s*"(\d+\.\d+\.\d+)",?$/.exec(text)?.[1]:text.startsWith(source.module+' v')?text.slice(source.module.length+2):null;
 if(!v||!/^\d+\.\d+\.\d+$/.test(v))return null;
 const parts=v.split('.').map(Number),f=source.first.slice(1).split('.').map(Number);
 return parts[0]===f[0]&&(parts[1]>f[1]||(parts[1]===f[1]&&parts[2]>=f[2]))?'v'+v:null;
}
export function matchReceipt({proof,sha},text){const [head,...body]=text.split(/\r?\n/);const [id,original,final]=head.split(' ');
 return sha===id&&proof.line===+original&&proof.tagLine===+final&&body.includes('filename '+proof.path)&&body.find(x=>x.startsWith('\t'))?.trim()===proof.text;
}
