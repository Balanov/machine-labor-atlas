// Node.js 20+. No third-party modules, writes, uploads, or network calls.
import {readFileSync} from 'node:fs';
import {records,validate,classify,stats,select} from './sdk.mjs';
import {extract,parseCSV,review} from './ingest.mjs';
const db=JSON.parse(readFileSync(new URL('data/snapshot.json',import.meta.url),'utf8'));validate(db);
const [cmd,id,file]=process.argv.slice(2);
const print=o=>console.log(JSON.stringify(o,null,2));
if(cmd==='audit')print(review(records(db),parseCSV(readFileSync(id,'utf8'))));
else if(cmd==='patch'){
 const row=db.sample.find(p=>p.id===id);if(!row)throw Error('Unknown observation');
 const seed=db.seeds.find(s=>s.id===row.seed),raw=readFileSync(file,'utf8').replace(/^\uFEFF/,'');
 const capture=extract(seed,file.endsWith('.json')?JSON.parse(raw):raw);
 const prior=classify(seed,row),next=classify(seed,{...row,...capture});
 print({id,pr:row.url,providedByUser:true,originalLevel:prior.level,recomputed:next,agrees:prior.level===next.level});
}else if(cmd==='summary'){
 const rows=records(db);for(const eco of new Set(rows.map(r=>r.ecosystem)))print({eco,...stats(select(rows,{eco}))});
}else console.log([
 'Machine Labor Atlas | v0.4.0 | Node 20+ | offline',
 'node cli.mjs stats | graph | validate',
 'node cli.mjs rows --eco python --level pin',
 'node cli.mjs csv --seed ruff-23275',
 'node cli.mjs chains --query C-002',
 'node research.mjs summary',
 'node research.mjs patch MLA-001 path/to/pr.diff    (or GitHub files JSON array)',
 'node research.mjs audit path/to/adjudicated.csv',
 'Fill verdict in a copy of dist/audit.csv: pin | range | early | unknown.',
 'Blank = unreviewed. Use two independent readers and reconcile labels before measuring.',
 'Never interpret version evidence as execution or causal effect.',
 'node --test   (then run: node build.mjs)'
].join('\n'));
