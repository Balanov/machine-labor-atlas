// Group only existing release pairs. Each observation is consumed once.
export function filterChains(rows,{q='',tag='',kind='',agent='',batch='',source='',target='' }={}){
 const tok=q.toLowerCase().trim();
 return rows.filter(r=>(!batch||r.batch===batch)&&(!source||r.source_repo===source)&&(!target||r.target_repo===target)&&(!tag||r.target_tag===tag||r.target_repo+'@'+r.target_tag===tag)&&(!kind||r.kind===kind)&&(!agent||(agent==='both'?r.credit_checked==='both'&&!!r.target_credit:r.agent.toLowerCase().startsWith(agent)))&&(!tok||[r.id,r.topic,r.target_title,r.source_repo,r.target_repo,r.source_tag,r.target_tag,r.agent,r.fixture,r.symbol,r.imported_module,r.binding,r.target_code,r.issue,'#'+r.issue,r.source_sha,r.target_sha].join(' ').toLowerCase().includes(tok)));
}
export function flowLayout(rows){
 const col=side=>{
   const groups=new Map();
   for(const row of rows){const tag=row[side+'_tag'];const repo=row[side+'_repo'],key=repo+'@'+tag;if(!groups.has(key))groups.set(key,{key,repo,tag,begin:Date.parse(row[side+'_published']),type:row.kind,n:0});groups.get(key).n++}
   return [...groups.values()].sort((a,b)=>a.type.localeCompare(b.type)||a.begin-b.begin);
 };
 const left=col('source'),right=col('target'),bands=[];
 for(const l of left)for(const r of right){const relevant=rows.filter(x=>x.source_repo===l.repo&&x.target_repo===r.repo&&x.source_tag===l.tag&&x.target_tag===r.tag);if(relevant.length)bands.push({from:l.tag,to:r.tag,fromKey:l.key,toKey:r.key,rows:relevant})}
 return {left,right,bands};
}

// One selectable lane per observed project pair; labels report chains, not width.
export function recipientFlow(rows){
 const groups=new Map();
 for(const row of rows){const k=row.source_repo+'>'+row.target_repo;
   if(!groups.has(k))groups.set(k,{from:row.source_repo,to:row.target_repo,type:row.kind,rows:[]});
   groups.get(k).rows.push(row);
 }
 const rank=['vercel/ai','PrefectHQ/fastmcp','getkin/kin-openapi','mark3labs/mcp-go','modelcontextprotocol/go-sdk','sqlfluff/sqlfluff','astral-sh/ruff','grpc/grpc-go','go-chi/chi','colinhacks/zod'];
 return [...groups.values()].sort((a,b)=>rank.indexOf(a.from)-rank.indexOf(b.from)||a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
}
