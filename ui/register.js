// Explorer for the cross-project evidence register. Never mixes the P24 filters.
const registerRows=chains(db);
const initialRoutes=()=>({q:'',kind:'',tag:'',agent:'',batch:'',target:'',source:'',mode:'projects',id:'C-131',page:0});
const routeState=initialRoutes();
// Lead with the new cases in the explorer; downloaded master registers stay in ID order.
const routeRows=()=>filterChains(registerRows,routeState).sort((a,b)=>a.batch==='v0.4'?(b.batch==='v0.4'?b.id.localeCompare(a.id):-1):b.batch==='v0.4'?1:0);
const routeGroup=x=>shortName(x.source_repo)+' → '+shortName(x.target_repo);
const changeTitle=r=>r.topic.replace(' (#<number>)','').replaceAll(String.fromCharCode(96),'');
function resetRoutes(){Object.assign(routeState,initialRoutes());registerView()}
function routeSelect(field,title,dict){return `<label class="select-wrap"><select aria-label="${title}" data-filter="${field}"><option value="">${title}</option>${Object.entries(dict).map(([v,k])=>`<option value="${esc(v)}" ${routeState[field]===v?'selected':''}>${esc(k)}</option>`).join('')}</select>${icon('chev',14)}</label>`}
function registerView(){
 const dest=Object.fromEntries(registerRows.map(r=>[r.target_repo+'@'+r.target_tag,shortName(r.target_repo)+' '+r.target_tag]));
 const sources=Object.fromEntries([...new Set(registerRows.map(r=>r.source_repo))].sort().map(s=>[s,shortName(s)]));
 const tabs=[['',t('Все','All'),total.trace],['v0.4',t('Новые SHA','New SHAs'),total.distinctAdditions],['v0.3',t('Серия 03','Edition 03'),total.edition03Recipients],['v0.2',t('База','Baseline'),total.trace-total.edition03Recipients-total.distinctAdditions]];
 $('#app').innerHTML=`<section class="hero route-hero"><div><div class="eyebrow">${t('Выпуск 04 · Новые исходные коммиты','Edition 04 · Distinct source commits')}</div><h1>${t('Цепочки изменений кода','Code propagation chains')}</h1><p class="lede">${t('От исходного коммита с отметкой ИИ до выпущенного кода другого проекта.','From an AI-credited commit to released code in another project.')}</p></div><div class="scores" id="chainScores" aria-live="polite"></div></section>
 <div class="cohortbar"><div class="seg">${tabs.map(([id,label,count])=>`<button class="${id===routeState.batch?'on':''}" aria-pressed="${id===routeState.batch}" data-cohort="${id}">${label} <b>${count}</b></button>`).join('')}</div><span class="muted">${routeState.mode==='projects'?t('Одна линия на проект-получатель · Число справа — цепочки','One lane per recipient · Counts on the right are chains'):t('Одна линия на цепочку · Группировка по проекту и версии','One line per chain · Grouped by repository and release')}</span></div>
 <section class="filters route-filters recipient-controls"><label class="search">${icon('search',17)}<input id="traceQuery" type="search" aria-label="${t('Поиск цепочек','Find chains')}" value="${esc(routeState.q)}" placeholder="${t('ID, ключевое слово, PR или SHA','ID, keyword, PR or SHA')}"></label>
 ${routeSelect('source',t('Все источники','All sources'),sources)}${routeSelect('kind',t('Все механизмы','All mechanisms'),{'direct-port':routeKind('direct-port'),'diagnostic-followup':routeKind('diagnostic-followup'),'api-use':routeKind('api-use')})}${routeSelect('tag',t('Все релизы','All releases'),dest)}${routeSelect('agent',t('Все отметки ИИ','All AI credits'),{both:t('Обе отметки · 04','Both credits · 04'),claude:'Claude',copilot:'Copilot'})}
 <button class="square" data-route="reset" title="${t('Очистить фильтры','Clear filters')}" aria-label="${t('Очистить фильтры','Clear filters')}">${icon('reset')}</button><button class="outline outcsv" data-route="csv">${icon('download')} CSV</button></section>
 <div class="workspace route-grid"><section class="plot flowplot"><div class="plotbar"><div class="figure">${icon('branch',17)}${t('Связи','Links')}</div><div class="trace-switch">${['projects','releases'].map(k=>`<button data-switch="${k}" class="${k===routeState.mode?'on':''}">${k==='projects'?t('Проекты','Projects'):t('Релизы','Releases')}</button>`).join('')}</div><span id="graphCount"></span></div><div id="flows"></div><div class="flowfoot">${['direct-port','diagnostic-followup','api-use'].map(k=>`<span><i class="dot" style="--dot:${routeColor(k)}"></i>${routeKind(k)}</span>`).join('')}<button data-route="method">${t('Как считали','Counting rules')} ${icon('info',14)}</button></div></section><aside id="traceDetail" class="panel screen-detail"></aside></div>
 <div class="caption">${icon('info',15)}<span>${t('В выпуске 04 у каждой новой цепочки свой исходный коммит. В предыдущей группе 17 получателей связаны с одной правкой Chi. На Sqruff по-прежнему приходится 99 переносов.','Every new chain in Edition 04 has a distinct source commit. In the previous group 17 recipients share one Chi change. Sqruff still accounts for 99 ports.')}</span></div>
 <section class="block" id="traceList"></section>`;
 $('#traceQuery').oninput=e=>{routeState.q=e.target.value;renderRegister(true)};
 document.querySelectorAll('[data-filter]').forEach(el=>el.onchange=()=>{routeState[el.dataset.filter]=el.value;renderRegister(true)});
 renderRegister();
}
function drawRoutes(rows){
 const root=$('#flows');$('#graphCount').textContent=rows.length+' / '+registerRows.length;
 if(!rows.length){root.innerHTML=`<div class="empty"><h3>${t('Цепочек с такими условиями нет','No matching chains')}</h3><button class="outline" data-route="reset">${t('Очистить фильтры','Clear filters')}</button></div>`;return}
 if(routeState.mode==='projects')return projectView(rows,root);
 const {left,right,bands}=flowLayout(rows);const compact=root.offsetWidth<560;
 const width=compact?480:780,height=Math.max(compact?465:390,Math.max(left.length,right.length)*22+65),L=compact?112:172,R=width-(compact?128:206);
 const gap=compact?19:16,top=compact?41:37,bot=height-19;
 const unit=Math.min(8,(bot-top-gap*(Math.max(left.length,right.length)-1))/rows.length);
 const nodes=[],paths=[];
 const palette=['#60cbd1','#7ddbc6','#83c6ef','#57badd','#69d5c6','#5fc1e0','#95d6ee','#7ed6bc','#72bfda'];
 function positions(list,side){const total=list.length;let used=top;const free=bot-top-unit*rows.length;
   for(const [index,col] of list.entries()){
     const h=unit*col.n;col.y=used+(total===1?free/2:free*index/(total-1));col.offset=0;used+=h;
     const x=side?R:L,cy=col.y+h/2,y=Math.max(6,h);col.color=routeColor(col.type);
     const first=col.repo==='home-assistant/core'?'HA':shortName(col.repo);
    const title=first+' '+col.tag;const limit=compact?10:side?21:17;
    const full=compact?col.tag:title;
    const label=full.length<=limit?full:!compact&&col.tag.length+5<=limit?first.slice(0,limit-col.tag.length-2)+'… '+col.tag:full.slice(0,limit-1)+'…';
    const xl=x+(side?33:-33),count=x+(side?16:-16);
     const hot=rows.some(r=>r.id===routeState.id&&(side?r.target_repo+'@'+r.target_tag:r.source_repo+'@'+r.source_tag)===col.key);
     const nodeAttr=side?`data-target-tag="${esc(col.key)}"`:`data-origin-tag="${esc(col.key)}"`;
     nodes.push(`<g class="river-node ${hot?'hot':''}" ${nodeAttr} tabindex="0" role="button" aria-label="${esc(first+' '+col.tag+' · '+col.n)}"><title>${esc(title)}</title><rect x="${side?x-6:4}" y="${cy-10}" height="20" width="${L+1}" fill="transparent"/><rect x="${x-3.5}" y="${cy-y/2}" width="7" rx="3.5" height="${y}" fill="${col.color}"/><text x="${count}" y="${cy+4.4}" text-anchor="middle" fill="${col.color}" class="river-num">${col.n}</text><text x="${xl}" y="${cy+4.4}" text-anchor="${side?'start':'end'}">${esc(label)}</text></g>`);
   }
 }
 positions(left,false);positions(right,true);
 for(const band of bands){const start=left.find(x=>x.key===band.fromKey),end=right.find(x=>x.key===band.toKey);
  const a=start.y+start.offset,b=end.y+end.offset,span=unit*band.rows.length;
  const d=(y,z)=>`M${L} ${y} C${L+(R-L)*.42} ${y} ${R-(R-L)*.42} ${z} ${R} ${z}`;
  const index=band.rows.findIndex(x=>x.id===routeState.id);
  const label=band.from+' → '+band.to+' · '+band.rows.length;
  const center=d(a+span/2,b+span/2);
  paths.push(`<g class="ribbon" data-flow="${band.rows[0].id}"><title>${esc(label)}</title><path d="${center}" stroke="${start.color}" stroke-width="${Math.max(1.45,span)}" opacity="${index>=0?.72:.43}" fill="none"/>${band.rows.map((x,i)=>`<path data-flow="${x.id}" d="${d(a+(i+.5)*unit,b+(i+.5)*unit)}" stroke="${i===index?'#fff':start.color}" stroke-opacity="${i===index?1:.66}" stroke-width="${i===index?2.3:Math.min(1.1,unit*.42)}" fill="none"/>`).join('')}</g>`);
  start.offset+=span;end.offset+=span;
 }
 const labels=`<text x="10" y="14" class="svgcol">${t('Источник','Source')}</text><text x="${width-10}" y="14" class="svgcol" text-anchor="end">${t('Получатель','Recipient')}</text>`;
 root.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${t('Потоки изменений между релизами','Change flows between releases')}">${labels}${paths.join('')}${nodes.join('')}</svg>`;
}
function renderRegister(fresh=false){
 const rows=routeRows();if(fresh){routeState.page=0;routeState.id=rows[0]?.id||''}
 if(rows.length&&!rows.some(r=>r.id===routeState.id))routeState.id=rows[0].id;
 routeState.page=Math.floor(Math.max(0,rows.findIndex(r=>r.id===routeState.id))/10);
 const m=[[rows.length,t('Цепочки','Chains')],[new Set(rows.map(r=>r.source_sha)).size,t('Исходные правки','Source changes')],[new Set(rows.map(r=>r.target_repo)).size,t('Получатели','Recipients')]];
 $('#chainScores').innerHTML=m.map(([n,label])=>`<div class="score"><b>${n}</b><span>${label}</span></div>`).join('');
 $('.outcsv').disabled=!rows.length;
 drawRoutes(rows);drawReceipt(rows);showRegistryTable(rows);
}
function drawReceipt(rows){const el=$('#traceDetail');const r=rows.find(x=>x.id===routeState.id);
 if(!r){el.innerHTML=`<h2>${t('Нет данных для показа','No evidence selected')}</h2>`;return}
 const home=r.id==='C-001';const n=rows.indexOf(r);
 el.innerHTML=`<div class="case-top"><span class="tiny">${r.id} · ${n+1}/${rows.length}</span><div class="pairnav"><button data-route="previous" aria-label="${t('Предыдущая цепочка','Previous chain')}" ${n?'':'disabled'}>${icon('left')}</button><button data-route="following" aria-label="${t('Следующая цепочка','Next chain')}" ${n<rows.length-1?'':'disabled'}>${icon('right')}</button></div></div>
 <h2>${esc(routeGroup(r))}</h2><div class="muted intro">${esc(changeTitle(r).replace(/ \(#\d+\)$/,''))}</div><div class="route-details">${routeKind(r.kind)} · ${r.batch} · GitHub ID ${r.recipient_id}</div>
 <div class="e-proof"><div>${link(r.upstream_commit,'#'+r.issue+' · '+r.agent)}<small>${date(r.source_published)} · ${r.source_tag}</small></div><code>${esc(r.source_code)}</code></div>
 <div class="e-link">${icon('branch',14)} ${evidenceLabel(r)}</div>
 <div class="e-proof dst"><div>${link(r.downstream_commit,r.target_repo+' · '+r.target_sha.slice(0,7))}<small>${date(r.target_published)} · ${r.target_tag}</small></div><code>${esc(r.target_code)}</code></div>
 ${elapsedView(r)}<div class="note">${traceNote(r)}</div>
 <div class="panel-actions"><button class="primary" data-route="evidence">${t('Все доказательства','View evidence')} ${icon('arrow')}</button></div>`
}
function showRegistryTable(rows){const n=10,i=n*routeState.page,visible=rows.slice(i,i+n);
 $('#traceList').innerHTML=`<div class="block-title"><div><h2>${t('Реестр цепочек','Chain registry')} · ${rows.length}</h2><p class="muted">${t('Выбери строку, чтобы проследить изменение до релиза.','Select a change to inspect its path.')}</p></div><button class="btn-link" data-route="home">${t('Исходный кейс C-001','Original case C-001')} ${icon('arrow')}</button></div>
 <div class="scroll"><table><thead><tr><th>ID</th><th>${t('Маршрут и изменение','Path and change')}</th><th class="mobile-hide">${t('Соавторство','Credit')}</th><th>${t('Релизы','Releases')}</th><th class="mobile-hide">${t('Дата выпуска','Released')}</th></tr></thead><tbody>${visible.map(r=>`<tr data-choose="${r.id}" class="${r.id===routeState.id?'picked':''}"><td><button class="btn-link mono">${r.id}</button></td><td class="subject"><b>${esc(routeGroup(r))}</b>${esc(r.symbol||changeTitle(r))}</td><td class="mobile-hide small">${esc(r.agent.replace(' (1M context)',''))}</td><td class="mono">${r.source_tag} → ${r.target_tag}</td><td class="mobile-hide mono">${r.target_published.slice(0,10)}</td></tr>`).join('')}</tbody></table></div>
 <div class="pagenav"><button class="outline" data-route="back" ${i?'':'disabled'}>${icon('left',14)}${t('Назад','Previous')}</button><span class="mono">${rows.length?i+1:0}–${i+visible.length} / ${rows.length}</span><button class="outline" data-route="forward" ${i+n<rows.length?'':'disabled'}>${t('Далее','Next')}${icon('right',14)}</button></div>`
}