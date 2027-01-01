import fs from 'node:fs';
import {recipientSummary} from './recipients.mjs';
import {records,select,report,graph,validate,csv,chains} from './sdk.mjs';
const [command='stats',...args]=process.argv.slice(2);
const opts={};for(let i=0;i<args.length;i+=2){const k=args[i];if(k==='--json'){if(command!=='stats')throw Error('--json is supported for stats only');i--;continue;}if(!['--seed','--eco','--query','--level','--input'].includes(k)||!args[i+1])throw Error('Expected --seed | --eco | --level | --query | --input followed by value');opts[k.slice(2)]=args[i+1];}
const db=JSON.parse(fs.readFileSync(opts.input||new URL('./data/snapshot.json',import.meta.url),'utf8').replace(/^\uFEFF/,''));validate(db);
const rows=select(records(db),opts);
let result;switch(command){
 case 'recipients':if(Object.keys(opts).some(k=>k!=='input'))throw Error('Recipients are an unfiltered summary');result=recipientSummary(chains(db));break;
 case 'stats':case 'graph':case 'validate':if(Object.keys(opts).some(k=>k!=='input'))throw Error('Filters apply to rows or csv, not the full graph/report');result=command==='stats'?report(db):command==='graph'?graph(db):{valid:true,count:db.sample.length};break;
 case 'chains':case 'chains-csv':{
   if(opts.seed||opts.eco||opts.level)throw Error('Use --query for chains');
   const list=chains(db), matches=opts.query?list.filter(r=>Object.values(r).join(' ').toLowerCase().includes(opts.query.toLowerCase())):list;
   if(command==='chains'){
     result=matches;
     if(opts.query && !matches.length)process.stderr.write('No chain matched the query.\n');
   }else process.stdout.write(csv(matches,Object.keys(list[0]||{})));
   break;
 }
 case 'rows':result=rows;break;case 'csv':process.stdout.write(csv(rows,Object.keys(records(db)[0])));break;
 default:throw Error('Usage: node cli.mjs stats|rows|csv|graph|chains|chains-csv|recipients|validate');
}
if(result)process.stdout.write(JSON.stringify(result,null,2)+'\n');
