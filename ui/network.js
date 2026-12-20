let lastLayout='',heldPoint=null;
function mapView(){return `<section class="plot"><div class="plotbar"><div class="figure">${icon('map',17)}<span id="figcount"></span></div><div class="maptools">${icoButton('out','minus',t('Отдалить','Zoom out'),'')}${icoButton('in','plus',t('Приблизить','Zoom in'),'')}${icoButton('fit','fit',t('Весь граф','Fit graph'),'')}</div></div><div id="network"></div><div id="legend" class="legend"></div></section>`}
const n2=x=>Math.round(x*100)/100;
function draw(rows){
 const el=$('#network');if(!el)return;const small=el.offsetWidth<555;
 $('#figcount').textContent=rows.length+' '+t('набл.','obs.')+'  /  '+new Set(rows.map(r=>r.seed)).size+' '+t('исх. версий','releases');
 $('#legend').innerHTML=Object.entries(groups).map(([id,[name,color]])=>`<button data-eco="${id}" class="${filter.eco&&filter.eco!==id?'off':''}" aria-pressed="${filter.eco===id}"><i class="dot" style="--dot:${color}"></i>${name}</button>`).join('')+`<span class="tiny">${t('Круг — точно · Контур — прочее','Solid: exact · Hollow: other')}</span>`;
 if(!rows.length){el.innerHTML=blank();return}
 const active=all.find(r=>r.id===chosen),selected=active?.seed||(chosen==='case'?'ruff-23275':chosen);
 const shownSeeds=db.seeds.filter(s=>rows.some(r=>r.seed===s.id));
 const shownGroups=shownSeeds.map(s=>rows.filter(r=>r.seed===s.id));
 const {w,h,scale,clusters}=layout(shownSeeds.map(s=>db.seeds.indexOf(s)),shownGroups.map(a=>a.length),small);
 const compact=shownSeeds.length<=4;let points=[],edges=[],bridges=[],hubs=[],repoPoints=new Map();
 for(const [i,s] of shownSeeds.entries()){
   const {x,y,index,points:coords}=clusters[i];
   const color=groups[s.eco][1],a=rows.filter(r=>r.seed===s.id);const is=s.id===selected;
   const nodeSize=small?4.9:4.1;
   for(let j=0;j<a.length;j++){
     const r=a[j],[xx,yy]=coords[j];
     let rad=nodeSize*(1+Math.sin(7*j+index)*.12)*(compact?1.24:1);let sel=r.id===chosen;
     if(active?.repo===r.repo)rad*=1.28;
     const id=r.repo.toLowerCase(),op=sel?.99:is?.67:.39;
     if(repoPoints.has(id)){let [x1,y1]=repoPoints.get(id);bridges.push(`<path d="M${x1} ${y1} Q${n2((x1+xx)/2+22)} ${n2((y1+yy)/2-40)} ${xx} ${yy}" fill="none" stroke="${sel?'#fcffff':'#a8c2d8'}" stroke-opacity="${sel?.9:.22}" stroke-width="${sel?1.8:.9}" stroke-dasharray="3 4"/>`)}repoPoints.set(id,[xx,yy]);
     edges.push(`<path d="M${x} ${y} Q${n2((x+xx)/2-(yy-y)*.18)} ${n2((y+yy)/2+(xx-x)*.18)} ${xx} ${yy}" fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="${sel?2:1.1}"/>`);
     const shape=r.level==='pin'?'circle':'rect';const attrs=shape==='circle'?`cx="${xx}" cy="${yy}" r="${n2(rad)}"`:`x="${n2(xx-rad*.78)}" y="${n2(yy-rad*.78)}" width="${n2(rad*1.56)}" height="${n2(rad*1.56)}" transform="rotate(45 ${xx} ${yy})"`;
     points.push(`<g class="point ${sel?'chosen':''}" data-pick="${r.id}" role="button" tabindex="${sel||rows.length<=24?0:-1}" aria-label="${esc(r.repo+' · '+status(r.level))}"><circle class="hit" cx="${xx}" cy="${yy}" r="${n2(rad+4)}" fill="transparent"/><${shape} class="marker" ${attrs} fill="${r.level==='pin'?color:'#0d2136'}" stroke="${color}" stroke-width="1.45"/></g>`);
   }
   const label=s.name+' '+s.version;
   hubs.push(`<g class="hub ${is?'chosen':''}" data-pick="${s.id}" tabindex="0" role="button" aria-label="${esc(label)}" transform="translate(${x} ${y})">${is?`<circle r="${n2(scale*89)}" fill="none" stroke="${color}" stroke-width="1" stroke-dasharray="2 5" opacity=".6"/>`:''}<rect x="-41" y="-20" width="82" height="40" rx="10" fill="#132b42" stroke="${color}" stroke-opacity=".95"/><text text-anchor="middle" y="-3" style="font-family:var(--head);font-size:14px;font-weight:600;fill:${color}">${s.name}</text><text class="num" text-anchor="middle" y="12" style="font-size:11.5px;fill:#d8e9f7">${s.version}</text></g>`);
 }
 el.innerHTML=`<svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${t('Версии и внешние PR','Releases and external PRs')}"><g id="plane"><g pointer-events="none">${bridges.join('')}${edges.join('')}</g>${points.join('')}${hubs.join('')}</g></svg>`;
 $('#network .hub.chosen circle')?.setAttribute('pointer-events','none');applyZoom();
}
function applyZoom(){if(!$('#plane'))return;const vb=$('#network svg').viewBox.baseVal;const x=vb.width/2,y=vb.height/2;
 offset=offset.map((v,i)=>Math.max(-(i?y:x)*(zoom-1),Math.min(v,(i?y:x)*(zoom-1))));
 $('#plane').setAttribute('transform',`translate(${x+offset[0]} ${y+offset[1]}) scale(${zoom}) translate(${-x} ${-y})`);
 $('#network').classList.toggle('big',zoom>1);$('[data-action="out"]').disabled=zoom===1;$('[data-action="in"]').disabled=zoom>=3.5;
}
function connectPlot(){const el=$('#network'),tip=$('#tooltip');
 el.onpointerdown=e=>{if(zoom<=1||e.target.closest('[data-pick]'))return;drag=[...offset,e.clientX,e.clientY];el.setPointerCapture(e.pointerId)};
 el.onpointerup=el.onpointercancel=()=>{drag=null};el.onpointerleave=()=>{tip.hidden=true};
 el.onpointermove=e=>{if(drag){const sc=el.querySelector('svg').getScreenCTM().a;offset=[drag[0]+(e.clientX-drag[2])/sc,drag[1]+(e.clientY-drag[3])/sc];applyZoom();return}
   const id=e.target.closest('[data-pick]')?.dataset.pick;if(!id||e.pointerType==='touch'){tip.hidden=true;return}
   const r=all.find(v=>v.id===id),s=getSeed(r?.seed||id);tip.innerHTML=`<b>${esc(r?.repo||s[lang])}</b><br><span class="muted">${esc(s.name+' '+s.version+' · '+(r?status(r.level):s.agent))}</span>`;
   tip.hidden=false;tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-8,e.clientX+13))+'px';tip.style.top=Math.min(innerHeight-tip.offsetHeight-10,e.clientY+14)+'px';
 };
}
function inspect(id,scroll=true){chosen=id;$('#tooltip').hidden=true;const rows=shown();if(view==='map')draw(rows);else ledger(rows);details(rows);if(scroll&&innerWidth<=940)$('#detail').scrollIntoView({block:'start'})}
function steps(list){return '<ol class="trace">'+list.map(([sym,url,title,sub])=>`<li><span class="step">${icon(sym,16)}</span><div>${link(url,title)}<small>${esc(sub)}</small></div></li>`).join('')+'</ol>'}
function story(){const s=getSeed('ruff-23275'),tr=db.trials.find(a=>a.seed===s.id&&a.mode==='stable'),h=db.followups.find(x=>x.seed==='ruff-23275'&&x.repo==='home-assistant/core');
 return steps([['branch',s.origin,'Ruff #23275',t('14 фев · указан Claude Opus 4.6','14 Feb · credits Claude Opus 4.6')],['map',tr.url,t('7 предупреждений · 4 проекта','7 diagnostics · 4 projects'),t('52 проекта без изменений','52 projects unchanged')],['tag',s.release,'Ruff 0.15.2',t('19 фев · правило PLC0207','19 Feb · PLC0207 rule')],['code',h.edit,'Home Assistant #168240',t('20 апр · две правки при обновлении','20 Apr · two corresponding edits')],['box',h.url,'Home Assistant 2026.5',t('Май · Roomba и Bang & Olufsen','May · Roomba and Bang & Olufsen')]])}
function details(rows){const el=$('#detail');if(!rows.length){el.innerHTML=`<h2>${t('Нет наблюдений','No records')}</h2><p class="muted intro">${t('Смените фильтры или уточните запрос.','Change the filters or adjust the search.')}</p>`;return}
 if(chosen==='case'){
  el.innerHTML=`<div class="case-top"><span class="tiny">${t('Разбор цепочки','Case study')} · 01</span>${badge('release')}</div><h2>Ruff → Home Assistant</h2><p class="muted intro">${t('Как проверка кода отразилась на двух интеграциях умного дома.','Following a lint change into two smart home integrations.')}</p>${story()}<div class="note">${t('Отдельный разбор вне индекса. Совпадение правок задокументировано, причинность не доказана.','Separate from the index. Matching edits are documented; causality is not established.')}</div><div class="panel-actions"><button class="outline" data-action="case">${t('Открыть доказательства','Explore evidence')} ${icon('arrow')}</button></div>`;return}
 const r=rows.find(q=>q.id===chosen),s=getSeed(r?.seed||chosen)||getSeed(rows[0].seed),m=stats(select(rows,{seed:s.id}));
 const a=[['branch',s.commit,s.agent,(s.id==='ruff-23275'?t('Принято · ','Merged · '):t('Коммит · ','Commit · '))+date(s.date)],['code',s.origin,s.name+' #'+s.number,s[lang]],['tag',s.release,s.name+' '+s.version,date(s.released)]];
 if(r)a.push(['box',r.pr,t('Внешний PR #','Downstream PR #')+r.pr.split('/').pop(),date(r.at)]);
 const why={pin:t('Точная запись версии или SHA подтверждена. Исполнение функции не проверялось.','Exact version or SHA observed. Runtime use has not been verified.'),range:t('Ограничение разрешает несколько версий. Точная фиксация не найдена.','A constraint allows other versions. No exact pin matched.'),early:t('PR принят до публикации выпуска на GitHub. В числитель не входит.','Merged before the GitHub release. Excluded from the numerator.'),unknown:t('Подходящая добавленная строка не найдена. Это не отсутствие использования.','No qualifying added line was found. This does not imply non-use.')};
 el.innerHTML=`<div class="case-top"><span class="tiny">${r?r.id:t('Исходный выпуск','Source release')}</span>${r?badge(r.level):'<span class="pill">'+systems[s.eco]+'</span>'}</div><h2>${esc(r?.repo||s.name+' '+s.version)}</h2>${r?'':`<p class="intro muted">${m.pin} / ${m.n} · ${t('точные версии в отборе','exact matches in view')}</p>`}${steps(a)}
 ${r?.line?`<div class="proof">${link(r.patch,r.file)}<code>${esc(r.line)}</code></div>`:''}
 <div class="note">${r?why[r.level]:t('Метка в коммите говорит о заявленном участии, а не о доле авторства ИИ.','A commit marker declares participation, not the fraction authored by AI.')} ${r?.status==='partial'?t('Патч прочитан частично.','Partial patch.'):''}</div>
 <div class="panel-actions">${r?`<button class="outline" data-action="more">${t('Источники','Sources')} ${icon('external')}</button>`:`<button class="outline" data-isolate="${s.id}">${t('Только этот выпуск','Isolate release')}</button>`}<button class="outline" data-action="case">${t('Кейс Ruff','Ruff case')}</button></div>`;
}
