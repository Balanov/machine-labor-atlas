// Reconstruct the extension of the frozen cohort. C-001 is the independent
// diagnostic-follow-up from v0.1.0. Keep the longest matching examples first.
export function selectPorts(extracted){
 const {qualified,rejected,stats}=extracted;
 const compare=(a,b)=>a.up.sha<b.up.sha?-1:1;
 const candidates=qualified.filter(x=>x.fixture&&x.match==='sha-in-message'&&x.statement?.includes(x.up.sha));
 const ranked=candidates.sort((a,b)=>b.fixture.text.length-a.fixture.text.length||compare(a,b));
 const ports=ranked.slice(0,99).sort((a,b)=>Date.parse(a.down.at)-Date.parse(b.down.at)||compare(a,b)).map((x,i)=>({...x,id:'C-'+String(i+2).padStart(3,'0')}));
 const chosen=new Set(ports.map(v=>v.up.sha));
 const screening=[...rejected.map(({up,down,reason})=>({up,down,reason})),...qualified.filter(x=>!chosen.has(x.up.sha)).map(x=>({up:x.up.sha,down:x.down.sha,reason:!x.fixture?'no-shared-example':x.match!=='sha-in-message'||!x.statement?'no-explicit-reference':'outside-batch'}))].sort((a,b)=>a.up<b.up?-1:1);
 return {funnel:{linked:stats.cross,code:stats.qualified,shared:ranked.length,selected:ports.length},ports,screening};
}
