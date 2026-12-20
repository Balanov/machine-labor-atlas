const db=JSON.parse(document.getElementById('snapshot').textContent),all=records(db),total=report(db);
const $=q=>document.querySelector(q),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang='ru',view='chains',filter={eco:'',level:'',seed:'',query:''},pageNo=0,chosen='case',zoom=1,offset=[0,0],drag=null;
const t=(ru,en)=>lang==='ru'?ru:en;
const pct=v=>v==null?'—':(100*v).toFixed(1).replace('.',t(',','.'))+'%';
const date=s=>new Date(s).toLocaleDateString(t('ru-RU','en-GB'),{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const paths={globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20',external:'M6 18 18 6M7 6h11v11',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',search:'M18 10a7.6 7.6 0 1 1-15.2 0A7.6 7.6 0 1 1 18 10Zm-2 6 5.5 5.5',chev:'m6 9 6 6 6-6',reset:'M3 4v6h6m-6 0a9 9 0 1 1 2 8',filter:'M3 6h18M6 12h12m-8 6h4',layers:'m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5',map:'M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M16 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 6l7 1M7 9l3 7m3 0 4-5',table:'M3 4h18v16H3zM3 9h18M3 14h18M9 4v16',check:'m4 12 5 5 11-11',branch:'M6 3v12m0 0a3 3 0 1 0 0 6 3 3 0 1 0 0-6Zm12-6a3 3 0 1 0 0-6 3 3 0 1 0 0 6ZM18 9c0 6-12 3-12 6',tag:'M3 3h9l10 10-9 9L3 12zM8 8h.1',box:'m12 2 9 5v10l-9 5-9-5V7zm0 20V12l9-5M3 7l9 5',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6M12 7v.4',close:'m6 6 12 12M18 6 6 18',plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',arrow:'M3 12h18m-7-7 7 7-7 7',code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16',book:'M4 5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-2zm0 14q0-2 2-2h14M9 7h6m-6 4h4',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7'};
function icon(k,n=16){return `<svg class="icon" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`}
function link(url,label){return `<a href="${esc(checkURL(url))}" target="_blank" rel="noopener noreferrer">${esc(label)}${icon('external',13)}</a>`}
const groups={python:['Ruff','#72dac7','#148a78'],actions:['Checkout','#92bbff','#447ac2'],node:['pnpm','#f2c575','#bd842c'],ruby:['RuboCop','#ff998c','#ce594b']};
const systems={python:'Python',ruby:'Ruby',actions:'GitHub Actions',node:'Node.js'};
const getSeed=id=>db.seeds.find(s=>s.id===id);
const status=k=>({pin:t('Точно · P24','Exact · P24'),range:t('Диапазон','Range'),early:t('До релиза','Pre-release'),unknown:t('Неясно','Unresolved'),release:t('В релизе','Released'),compatible:t('Совпадение','Compatible'),unchanged:t('Без правки','Unchanged')})[k];
function badge(k){return `<span class="pill ${k}">${status(k)}</span>`}
const shown=()=>select(all,filter);
function icoButton(act,sym,label,cls='square'){return `<button class="${cls}" aria-label="${esc(label)}" title="${esc(label)}" data-action="${act}">${icon(sym,17)}</button>`}
function goButton(where,label,cls='btn-link'){return `<button data-go="${where}" class="${cls}">${label}</button>`}
function init(){
 document.documentElement.lang=lang;
 $('#nav').innerHTML=Object.entries({chains:t('Цепочки','Chains'),map:t('Карта P24','P24 map'),list:t('Реестр','Registry'),method:t('Методика','Methods'),report:t('Доклад','Report')}).map(([k,v])=>goButton(k,v,view===k?'on':'')).join('');
 $('#lang').innerHTML=icon('globe',16)+t('EN','RU');$('#lang').title=t('Switch to English','Переключить на русский');$('#download').innerHTML=icon('download',16)+t('Экспорт','Export');
 $('#footer').innerHTML=`<span>Machine Labor Atlas · v${db.meta.version} &nbsp; / &nbsp; ${link(db.meta.orcid,'Anton N. Balanov')}</span><div class="footerlinks">${goButton('method',t('Данные и SDK','Data & SDK'))}<button data-action="cite">${t('Цитирование','Cite this work')}</button></div>`;
 if(view==='chains'){registerView();return}
 if(view==='method'||view==='report'){$('#app').innerHTML=view==='report'?paperView():methodsView();return}
 const map=view==='map';
 $('#app').innerHTML=`<section class="hero"><div><div class="eyebrow">${t('Пилотный срез','Pilot snapshot')} &nbsp;/&nbsp; 19.12.2026</div><h1>${map?t('Атлас машинного труда','Atlas of machine labor'):t('Реестр наблюдений','Observation registry')}</h1><p class="lede">${map?t('Как изменения с участием ИИ распространяются между проектами.','Trace how AI-assisted changes travel between software projects.'):t('От исходного изменения до строки в патче внешнего проекта.','From the originating change to a line in a downstream patch.')}</p></div><div id="scores" class="scores" aria-live="polite"></div></section>
 <section class="filters"><label class="search">${icon('search',17)}<input type="search" id="search" aria-label="${t('Поиск','Search')}" value="${esc(filter.query)}" placeholder="${t('Найти проект, версию или PR','Search repositories, versions or PRs')}"></label>
 ${dropdown('eco','layers',t('Все экосистемы','All ecosystems'),systems)}${dropdown('level','filter',t('Все статусы','All statuses'),Object.fromEntries(levels.map(x=>[x,status(x)])))}
 ${icoButton('reset','reset',t('Сбросить фильтры','Reset filters'))}<div class="seg">${goButton('map',icon('map')+t('Граф','Graph'),map?'on':'')}${goButton('list',icon('table')+t('Таблица','Table'),map?'':'on')}</div></section><div id="focusFilter"></div>
 <div class="workspace">${map?mapView():'<section class="ledger" id="ledger"></section>'}<aside class="panel screen-detail" id="detail"></aside></div>
 <p class="caption">${icon('info',15)}${t('Точка — один внешний PR. В P24 входят точные версии в PR, принятых не раньше публикации релиза на GitHub. Это не доказывает запуск функции.','One dot is an external PR. P24 includes exact matches merged at or after the GitHub release. A reference does not prove execution.')}</p><div id="breakdown"></div>`;
 $('#search').oninput=e=>{filter.query=e.target.value;changed()};for(const k of ['level','eco'])$('#'+k).onchange=e=>{filter[k]=e.target.value;filter.seed='';changed()};
 if(map)connectPlot();render();
}
function dropdown(k,ic,title,items){return `<label class="select-wrap">${icon(ic)}<select id="${k}" aria-label="${title}"><option value="">${title}</option>${Object.entries(items).map(([id,v])=>`<option value="${id}" ${filter[k]===id?'selected':''}>${v}</option>`).join('')}</select>${icon('chev',14)}</label>`}
function changed(){zoom=1;offset=[0,0];pageNo=0;chosen=filter.seed||shown()[0]?.id||'';render()}
function render(){
 const rows=shown(),v=stats(rows),map=view==='map';
 const nums=[[v.n,t('Наблюдения','Observations')],[v.projects,t('Проекты','Projects')],[v.pin,t('Учтено в P24','Eligible pins')],[pct(v.index),t('Доля в отборе','Filtered share')]];
 $('#scores').innerHTML=nums.map(([n,s])=>`<div class="score"><b>${n}</b><span>${s}</span></div>`).join('');
 $('#focusFilter').innerHTML=filter.seed?`<button data-action="clearSeed" class="pill" style="margin:0 0 12px">${getSeed(filter.seed).name} ${getSeed(filter.seed).version} ${icon('close',14)}</button>`:'';
 if(!map&&chosen==='case')chosen=rows[0]?.id;
 if(map)draw(rows);else ledger(rows);
 details(rows);$('#breakdown').innerHTML=breakdown(rows);
}
function blank(){return `<div class="empty"><h3>${t('Ничего не найдено','No matching observations')}</h3><button class="outline" data-action="reset">${t('Сбросить фильтры','Reset filters')}</button></div>`}
function ledger(rows){
 if(!rows.length){$('#ledger').innerHTML=blank();return}
 const pageSize=10,start=pageNo*pageSize,visible=rows.slice(start,start+pageSize);
 $('#ledger').innerHTML=`<div class="block-title"><h3>${t('Внешние изменения','Downstream changes')} · ${rows.length}</h3><button class="btn-link" data-action="rows">${icon('download')} CSV</button></div><div class="scroll"><table><thead><tr><th>${t('Репозиторий','Recipient')}</th><th>${t('Выпуск','Release')}</th><th class="mobile-hide">${t('Принято','Merged')}</th><th>${t('Статус','Status')}</th></tr></thead><tbody>${visible.map(r=>`<tr class="${r.id===chosen?'picked':''}" data-row="${r.id}"><td><button class="repo-button" title="${esc(r.repo)}">${esc(r.repo)}</button></td><td><span class="inline"><i class="dot mobile-hide" style="--dot:${groups[r.ecosystem][2]}"></i><span class="mono">${r.version}</span></span></td><td class="mobile-hide mono">${r.at.slice(0,10)}</td><td>${badge(r.level)}</td></tr>`).join('')}</tbody></table></div><div class="pagenav"><button class="outline" data-action="prev" ${pageNo?'':'disabled'}>${icon('left',14)}${t('Назад','Prev')}</button><span class="mono">${start+1}–${start+visible.length} / ${rows.length}</span><button class="outline" data-action="next" ${start+visible.length>=rows.length?'disabled':''}>${t('Далее','Next')}${icon('right',14)}</button></div>`;
}
function breakdown(rows){const list=db.seeds.map(s=>[s,stats(select(rows,{seed:s.id}))]).filter(x=>x[1].n);if(!list.length)return '';
 return `<section class="block"><div class="block-title"><div><h2>${t('По исходным выпускам','Source releases')}</h2><p class="muted">${t('Нажмите на выпуск, чтобы рассмотреть его связи. Доли рассчитаны для текущего отбора.','Choose a release to isolate its paths. Shares reflect the current filters.')}</p></div><button class="btn-link" data-action="case">${t('Разбор Home Assistant','Home Assistant case')} ${icon('arrow')}</button></div><div class="scroll"><table><thead><tr><th>${t('Выпуск','Release')}</th><th class="mobile-hide">${t('Изменение','Change')}</th><th class="mobile-hide">${t('Отметка соавтора','Coauthor marker')}</th><th class="num">${t('В P24 / всего','Eligible / all')}</th><th>${t('Доля','Share')}</th></tr></thead><tbody>${list.map(([s,m])=>`<tr data-row="${s.id}"><td><button class="inline"><i class="dot" style="--dot:${groups[s.eco][2]}"></i>${s.name} <span class="mono">${s.version}</span></button></td><td class="mobile-hide">${esc(s[lang])}</td><td class="mobile-hide muted">${esc(s.agent.replace(' (1M context)',''))}</td><td class="num">${m.pin} / ${m.n}</td><td><div class="bar"><div class="rail"><span style="width:${100*m.index}%"></span></div><b class="mono">${pct(m.index)}</b></div></td></tr>`).join('')}</tbody></table></div></section>`
}
