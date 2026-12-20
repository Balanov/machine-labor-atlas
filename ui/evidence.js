function routeEvidence(r){
 if(!r)return;
 const home=r.id==='C-001';
 const part=(first)=>{
   const title=first?r.source_repo:r.target_repo,when=first?r.source_at:r.target_at;
   const commit=first?r.upstream_commit:r.downstream_commit,release=first?r.source_release:r.target_release;
   const url=first?r.source_line:r.target_line,ref=first?r.source_patch_line:r.target_patch_line;
   const src=first?r.source_code:r.target_code;
   return `<div class="ev-stage"><div class="case-top"><b>${esc(title)}</b><span class="tag-text">${date(when)}</span></div><div class="small">${link(commit,(first?r.source_sha:r.target_sha).slice(0,12))} · ${link(ref,t('Строка коммита','Commit line'))}</div><div class="proof"><code>${esc(src)}</code></div><div class="small">${link(release,first?r.source_tag:r.target_tag)} · ${date(first?r.source_published:r.target_published)} · ${link(url,t('Код в релизе','Released code'))}</div></div>`;
 };
 const relation=receiptBridge(r);
 const example=receiptTail(r);
 modal(r.id+' · '+esc(routeGroup(r)),`<p class="small">${link(r.source_pr,'#'+r.issue)} · ${esc(changeTitle(r))}<br>Co-authored-by: ${esc(r.agent)}</p>${part(true)}${relation}${part(false)}${example}<div class="note">${traceNote(r)} ${t('Пометка ИИ относится ко всему исходному коммиту.','AI credit belongs to the whole upstream commit.')}</div>`)
}
function routeMethods(){const f=db.traceSet.funnel;
 return `<h2>${t('Разные исходные коммиты · 0.4','Distinct source commits · 0.4')}</h2><p>${t('В каждой новой паре уникальны и исходный SHA, и проект-получатель. SHA нет даже среди исключённых кандидатов и наблюдений P24 в снимке 0.3. В исходном коммите проверен трейлер соавторства ИИ, а с обеих сторон — добавление строки и её происхождение в опубликованном теге. Проверены импорты и версии зависимостей в момент правки и выпуска. Время публикации — метаданные GitHub, не время создания тега.','Every added pair has a unique source SHA and a different recipient. No new source SHA occurs in the 0.3 snapshot, including the screened-out candidates and P24. Checks cover the upstream credit trailer, newly added lines and release blame, imports and pinned revisions at both times. Publication times are GitHub metadata, not tag timestamps.')}</p><p>${t('Два интервала: от публикации исходного релиза до коммита получателя; от этого коммита до проверенного выпуска. Это не обязательно первый выпуск с такой строкой.','Two intervals: from upstream publication to downstream commit, then to the inspected release. This is not necessarily the earliest release containing that line.')}</p><pre>node evidence/verify-origins.mjs paths.json</pre><h2>${t('Получатели · 0.3','Recipients · 0.3')}</h2><p>${t('К исходной сотне добавлены 20 публичных репозиториев с разными идентификаторами владельцев GitHub. C-101 — подтверждённое исправление после обновления Ruff. В C-102…C-120 проверены обращения к API: строка до и после правки, импорт, версии зависимости в коммите и релизе и их связь с исходным кодом. Это не доказательство запуска или организационной независимости.','The original 100 are retained. Twenty new public repositories have distinct GitHub owner IDs. C-101 is a Ruff follow-up; C-102…C-120 document API references, including parent, code, imports, manifest versions and Git ancestry at edit and release. These do not prove execution or organizational independence.')}</p><h2>${t('Что считается цепочкой','What counts as a chain')}</h2><p>${t('Одна исходная правка и один внешний репозиторий считаются один раз. Простой переход на новую версию не подходит. C-001 — прежний случай Ruff → Home Assistant с диагностикой и совпавшими исправлениями. C-002…C-100 — переносы SQLFluff → Sqruff с полным хэшем в файле .sqlfluff-sha и сообщении коммита.','One original change and one external repository count once. A version bump is insufficient. C-001 is the prior Ruff → Home Assistant diagnostic case. C-002…C-100 are SQLFluff → Sqruff ports with a complete upstream SHA in both .sqlfluff-sha and the commit message.')}</p>
 <div class="statline">${f.linked} → ${f.code} → ${f.shared} → ${f.selected}</div><p>${t('Пары по SHA → строки реализации в обоих релизах → совпавший тестовый фрагмент → включённые переносы. Из 102 подходящих выбраны 99 с самыми длинными общими фрагментами, при равенстве — по SHA. Критерий применён после просмотра данных. Отдельный повтор проверил 198 строк через git blame. Внешние тестовые наборы не запускались.','SHA matches → retained code on both sides → matching new test fragment → included ports. Of 102 eligible pairs, 99 were selected by longest shared excerpt then SHA, after viewing the data. A second pass checked 198 lines with git blame. External test suites were not executed.')}</p>
 <p>${t('В полном графе есть оба слоя: цепочки и P24. Цепочки не изменяют ни одно из 240 наблюдений P24. Для повтора с локальными Git-историями:','The full graph contains two separate layers. Chains do not change any of the 240 P24 observations. Replay using two local Git histories:')}</p><pre>node cli.mjs chains --query C-018\nnode evidence/verify.mjs PATH_SQLFLUFF PATH_SQRUFF</pre>`
}
function chooseChain(id,scroll){const i=routeRows().findIndex(x=>x.id===id);if(i<0)return;routeState.id=id;routeState.page=Math.floor(i/10);renderRegister();if(scroll)$('#traceDetail').scrollIntoView({block:'nearest'})}
function routeAction(el){const d=el.dataset,k=d.route,rows=routeRows();
 if(d.choose)return chooseChain(d.choose,true);
 if(d.flow)return chooseChain(d.flow,innerWidth<940);
 if('cohort' in d){const mode=routeState.mode;Object.assign(routeState,initialRoutes(),{batch:d.cohort,mode,id:d.cohort==='v0.2'?'C-018':d.cohort==='v0.3'?'C-101':'C-131'});registerView();return}
 if(d.switch){routeState.mode=d.switch;registerView();return}
 if(d.sourceFilter){routeState.source=routeState.source===d.sourceFilter?'':d.sourceFilter;routeState.tag='';routeState.id='';registerView();return}
 if(d.originTag){const row=rows.find(q=>q.source_repo+'@'+q.source_tag===d.originTag);if(row)chooseChain(row.id,innerWidth<940);return}
 if(d.targetTag){routeState.tag=routeState.tag===d.targetTag?'':d.targetTag;routeState.page=0;routeState.id='';registerView();return}
 if(k==='reset')return resetRoutes();
 if(k==='home'){resetRoutes();return chooseChain('C-001',true)}
 if(k==='csv'||k==='allCsv'){return save('MLA-chains.csv','\uFEFF'+csv(k==='csv'?rows:registerRows),'text/csv')}
 if(k==='evidence')return routeEvidence(rows.find(r=>r.id===routeState.id));
 if(k==='method')return modal(t('Как проверены цепочки','How chains are checked'),'<div class="prose">'+routeMethods()+'</div>');
 if(k==='previous'||k==='following')return chooseChain(rows[rows.findIndex(r=>r.id===routeState.id)+(k==='previous'?-1:1)]?.id,false);
 if(k==='back'||k==='forward'){const i=(routeState.page+(k==='forward'?1:-1))*10;chooseChain(rows[i]?.id,false);$('#traceList').scrollIntoView({block:'start'})}
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-cohort],[data-switch],[data-source-filter],[data-choose],[data-route],[data-flow],[data-origin-tag],[data-target-tag]');if(a)routeAction(a)});
document.addEventListener('keydown',e=>{if(e.target.matches('.river-node,.project-end,.src-label')&&['Enter',' '].includes(e.key)){e.preventDefault();routeAction(e.target)}});