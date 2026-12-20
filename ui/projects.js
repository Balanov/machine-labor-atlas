// Default view: one lane per recipient project; color denotes evidence mechanism.
const shortName=repo=>({'vercel/ai':'Vercel AI SDK','PrefectHQ/fastmcp':'FastMCP','modelcontextprotocol/go-sdk':'MCP Go SDK','astral-sh/ruff':'Ruff','sqlfluff/sqlfluff':'SQLFluff','home-assistant/core':'Home Assistant','quarylabs/sqruff':'Sqruff','go-chi/chi':'Chi','colinhacks/zod':'Zod','grpc/grpc-go':'gRPC-Go'}[repo]||repo.split('/').at(-1));
const routeColor=k=>k==='api-use'?'#9abfff':k==='diagnostic-followup'?'#f5c679':'#6de0c5';
const routeKind=k=>k==='api-use'?t('Использование API','API use'):k==='diagnostic-followup'?t('Диагностика','Diagnostic'):t('Перенос','Port');
function projectView(rows,el){
 const lanes=recipientFlow(rows),sources=[...new Set(lanes.map(r=>r.from))];
 const small=el.offsetWidth<520,W=small?443:758,H=Math.max(small?356:330,lanes.length*(small?24:20)+53);
 const L=small?100:182,R=small?254:478;const usable=H-58;
 const ys=(i,n)=>n===1?H/2:38+i*usable/(n-1);
 const elements=[],paths=[];
 const current=rows.find(r=>r.id===routeState.id);
 const labels=t(['Источник','Получатель','Цепочки'],['Origin','Recipient','Chains']);
 const label=(x,anchor,word)=>`<text class="svgcol" x="${x}" y="15" text-anchor="${anchor}">${word}</text>`;
 for(const [idx,src] of sources.entries()){
  const members=lanes.filter(l=>l.from===src),color=routeColor(members[0].type);
  let center=ys(idx,sources.length);if(sources.length>1)center=56+idx*(H-97)/(sources.length-1);
  const height=Math.max(11,members.length*3.5),currentGroup=src===current?.source_repo;
  const highlight=currentGroup?'#fff':color;
  elements.push(`<g class="src-label" role="button" tabindex="0" data-source-filter="${esc(src)}" aria-label="${esc(src)}"><title>${esc(src)}</title><rect x="9" y="${center-18}" width="${L-1}" height="37" fill="transparent"/><text x="${L-20}" y="${center-1}" fill="${highlight}" text-anchor="end">${esc(shortName(src))}</text><text class="src-count" x="${L-20}" y="${center+14}" text-anchor="end">${members.length} ${t('получ.','dest.')}</text><rect x="${L-4}" y="${center-height/2}" width="8" height="${height}" rx="4" fill="${color}" stroke="${currentGroup?'white':'none'}"/></g>`);
  for(const [j,g] of members.entries()){
   const y=ys(lanes.indexOf(g),lanes.length),start=center+(j-(members.length-1)/2)*3.4,hot=g.rows.some(r=>r.id===routeState.id);
   const id=hot?current.id:g.rows[0].id;
   const label=small?shortName(g.to):g.to,display=label.length>(small?16:30)?label.slice(0,small?15:29)+'…':label;
   const d=`M${L+4} ${start} C${L+(R-L)*.43} ${start} ${R-(R-L)*.44} ${y} ${R} ${y}`;
   paths.push(`<path class="project-line" d="${d}" fill="none" data-flow="${id}" stroke="${hot?'#fff':color}" stroke-width="${hot?2.7:1.9}" stroke-opacity="${hot?1:.67}"><title>${esc(src+' → '+g.to)}</title></path>`);
   elements.push(`<g class="project-end ${hot?'is-selected':''}" data-flow="${id}" role="button" tabindex="0" aria-label="${esc(g.to)}"><title>${esc(g.to)} · ${g.rows.length}</title><rect x="${R-10}" y="${y-9.4}" width="${W-R+5}" height="19" rx="5"/><circle cx="${R}" cy="${y}" r="${hot?5:3.3}" fill="${color}" stroke="${hot?'#fff':'none'}"/><text x="${R+13}" y="${y+4.2}">${esc(display)}</text><text x="${W-12}" y="${y+4.2}" text-anchor="end" style="fill:${color}">${g.rows.length}</text></g>`);
  }
 }
 el.innerHTML=`<svg class="project-river" viewBox="0 0 ${W} ${H}" role="group" aria-label="${t('По одной линии на получателя','One lane per recipient')}">${label(9,'start',labels[0])}${label(R+10,'start',labels[1])}${label(W-12,'end',labels[2])}${paths.join('')}${elements.join('')}</svg>`;
}
function evidenceLabel(r){
 if(r.kind==='api-use')return link(r.shipped_import,r.symbol+' · '+r.dependency_at_release);
 return r.kind==='diagnostic-followup'?link(r.pointer,t('Диагностика PLC0207','PLC0207 diagnostics')):link(r.pointer,'.sqlfluff-sha · '+r.source_sha.slice(0,9));
}
function elapsedView(r){
 if(r.batch!=='v0.4')return '';
 const a=r.edit_lag_seconds,b=r.ship_lag_seconds,p=100*a/(a+b);
 const fmt=s=>s<3600?s+t(' с',' s'):s<86400?(s/3600).toFixed(1).replace('.',t(',','.'))+t(' ч',' h'):(s/86400).toFixed(1).replace('.',t(',','.'))+t(' дн.',' d');
 return '<section class="elapsed"><div><span>'+t('До правки','To edit')+'</span><span>'+t('До проверенного релиза','To inspected release')+'</span></div><div class="duration" aria-hidden="true"><i style="width:'+p.toFixed(4)+'%"></i></div><div><b>'+fmt(a)+'</b><b>'+fmt(b)+'</b></div></section>';
}
function traceNote(r){
 if(r.target_credit)return t('Две отметки ИИ: у источника и у получателя. У получателя — ','Both commits carry AI credit. Downstream: ')+esc(r.target_credit)+t('. Метка относится к коммиту, не к строке.','. Credit is at commit level, not line level.');
 if(r.batch==='v0.4')return t('Проверены строка, импорт и версия зависимости. Измерены даты публикаций и коммита, а не первый запуск.','Line, import and pinned dependency checked. Times refer to releases and a commit, not first execution.');
 if(r.kind==='api-use')return t('В коде релиза есть обращение к API, совпадают импорт и версия зависимости. Факт запуска не измерялся.','The released source uses the API, with matching import and dependency. Runtime execution was not measured.');
 if(r.id==='C-101')return t('Один коммит: обновление Ruff 0.15.0 → 0.15.2 и исправление строки selector.py, отмеченной в эксперименте.','The same commit upgraded Ruff 0.15.0 → 0.15.2 and changed the flagged line of selector.py.');
 if(r.id==='C-001')return t('Две правки в одном проекте считаются один раз. Причинность не установлена.','Two edits in one project are counted once. No causal claim.');
 return t('Проверены полный SHA, общий фрагмент теста и происхождение строк в двух релизах.','Checked full SHA, shared test fragment and line origins in both releases.');
}
function receiptBridge(r){
 if(r.source_definition)return '<div class="proof">'+link(r.source_definition,t('Объявление функции','Function declaration'))+' · '+link(r.origin_import,t('Импорт','Import'))+' · '+link(r.origin_manifest,r.dependency_at_edit)+'<code>'+esc(r.binding)+'</code></div>';
 if(r.kind==='api-use')return `<div class="proof"><b>${esc(r.symbol)}</b> · ${t('в коммите получателя','in downstream commit')}<br>${link(r.origin_import,t('Импорт','Import'))} · ${link(r.origin_manifest,r.dependency_at_edit)}<code>${esc(r.binding)}</code></div>`;
 if(r.id==='C-101')return `<div class="proof">${link(r.pointer,'PLC0207')} · ${link(r.previous_reference,t('До правки','Before'))} · ${link(r.target_pr,'#2746')}<br>${link(r.prior_manifest,'Ruff 0.15.0')} → ${link(r.origin_manifest,'Ruff 0.15.2')}</div>`;
 return r.id==='C-001'?`<p class="small">${link(r.pointer,'PLC0207')} · ${link(r.target_test,'Home Assistant #168240')} · ${link(r.second_line,'Bang & Olufsen')}</p>`:`<div class="proof">${link(r.pointer,'.sqlfluff-sha')} · ${t('Ссылка в сообщении переноса','Downstream commit reference')}<code>${esc(r.statement)}</code></div>`;
}
function receiptTail(r){
 if(r.kind==='api-use')return `<p class="small">${link(r.shipped_import,t('Импорт в релизе','Released import'))} · ${link(r.shipped_manifest,r.imported_module+' '+r.dependency_at_release)}</p>`;
 return r.kind==='direct-port'?`<div class="proof"><b>${t('Совпадающий добавленный фрагмент теста','Matching added test fragment')}</b><code>${esc(r.fixture)}</code>${link(r.source_test,'SQLFluff')} · ${link(r.target_test,'Sqruff')}</div>`:'';
}
