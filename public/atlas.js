'use strict';
(() => {
 const ru=document.documentElement.lang==='ru', t=(en,rus)=>ru?rus:en;
 const home='https://balanov.github.io/machine-labor-atlas/'+(ru?'ru/':'');
 const $=id=>document.getElementById(id);
 const escape=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const link=(href,txt)=>href?.startsWith('https://github.com/')?'<a href="'+escape(href)+'" target="_blank" rel="noopener noreferrer">'+escape(txt)+' ↗</a>':'';
 let timer;
 async function copy(value,ok){
  try{await navigator.clipboard.writeText(value);$('status').textContent=ok;$('status').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('status').hidden=true,2400)}
  catch{const d=$('manual'),f=d.querySelector('textarea');f.value=value;d.showModal();f.focus();f.select()}
 }
 $('copy').addEventListener('click',()=>copy($('citation').textContent,t('Citation copied','Ссылка для статьи скопирована')));
 document.addEventListener('click',e=>{const share=e.target.closest('[data-share]');if(share)copy(home+'#'+share.dataset.share,t('Case link copied','Ссылка на пример скопирована'))});
 if(!Array.isArray(window.MLA)||window.MLA.length!==131){$('rows').textContent=t('The case list could not load. Try the CSV above.','Реестр не загрузился. Используй CSV выше.');$('query').disabled=true;return}
 const all=window.MLA,byId=new Map(all.map(r=>[r.id,r]));
 const order=['C-131','C-018','C-001','C-103','C-125','C-127','C-129'];
 const ordered=[...order.map(id=>byId.get(id)),...all.filter(r=>!order.includes(r.id)).reverse()];
 const kinds={'direct-port':t('Code port','Перенос кода'),'api-use':t('API use','Обращение к API'),'diagnostic-followup':t('Lint fix','По диагностике')};
 const highlights={
  'C-131':t('The Vercel AI SDK exported a streaming transcription function. The code in vxasr calls it using the same experimental name.','В Vercel AI SDK появилась функция распознавания речи. Программа vxasr вызывает её под тем же экспериментальным именем.'),
  'C-018':t('SQLFluff learned to parse a MySQL expression in Python. Sqruff implemented the same fix in Rust and recorded the original commit ID.','В SQLFluff исправили разбор выражения MySQL на Python. В Sqruff перенесли исправление на Rust и записали номер исходного коммита.'),
  'C-001':t('Ruff reported a string-splitting pattern in Home Assistant. A tool upgrade and a matching edit later appeared together. This is not proof of causation.','Ruff отметил способ разделения строки в Home Assistant. Затем обновление инструмента и соответствующая правка появились вместе. Причинная связь не доказана.'),
  'C-103':t('Navidrome passes a newly released Chi handler to its web server. The same Chi change appears in 16 other projects.','Navidrome передаёт новый обработчик Chi веб-серверу. Та же правка Chi встречается ещё в 16 проектах.')
 };
 const label=r=>highlights[r.id]||r.symbol||r.topic;
 const pretty=repo=>({'vercel/ai':'Vercel AI SDK','home-assistant/core':'Home Assistant','PrefectHQ/fastmcp':'FastMCP','modelcontextprotocol/go-sdk':'MCP Go SDK','astral-sh/ruff':'Ruff','sqlfluff/sqlfluff':'SQLFluff','quarylabs/sqruff':'Sqruff'}[repo]||repo.split('/')[1]);
 const path=r=>escape(pretty(r.source_repo))+' <span aria-hidden="true">→</span> '+escape(r.target_repo==='dtinth/vxbeamer'?'vxasr (vxbeamer)':pretty(r.target_repo));
 const chips=Array.from(document.querySelectorAll('[data-type]'));
 let mode='all',page=0;const step=6;
 function render(){
  const q=$('query').value.trim().toLowerCase();
  const filtered=ordered.filter(r=>(mode==='all'||r.kind===mode||mode==='double'&&r.target_credit&&r.batch==='v0.4')&&(!q||[r.id,r.topic,r.source_repo,r.target_repo,r.target_repo==='dtinth/vxbeamer'?'vxasr':'',pretty(r.source_repo),pretty(r.target_repo),r.source_sha,r.source_tag,r.target_tag,r.symbol,r.agent,r.target_credit,label(r)].join(' ').toLowerCase().includes(q)));
  const count=filtered.length;page=Math.max(0,Math.min(page,Math.ceil(count/step)-1));
  chips.forEach(c=>c.setAttribute('aria-pressed',String(mode===c.dataset.type)));
  const hits=new Set(filtered.map(r=>r.id));
  document.querySelectorAll('.series i').forEach((bar,k)=>bar.classList.toggle('off',!hits.has(all[k].id)));
  $('credit-scope').hidden=mode!=='double';
  const denominator=mode==='double'?all.filter(r=>r.batch==='v0.4').length:all.length;
  $('count').textContent=count+' / '+denominator;
  $('rows').innerHTML=filtered.slice(page*step,page*step+step).map(r=>'<a class="row" href="#'+r.id+'"><small>'+r.id+'</small><strong>'+path(r)+'</strong><span class="topic">'+escape(r.symbol||r.topic)+'</span><span class="kind '+r.kind+'">'+kinds[r.kind]+'</span><span class="right">↗</span></a>').join('')||'<div class="empty">'+t('No matching cases.','Таких примеров не нашлось.')+' <button id="reset">'+t('Show all','Показать все')+'</button></div>';
  $('pageno').textContent=(page+1)+' / '+Math.ceil(count/step);document.querySelector('.pager').hidden=count<=step;
  $('prev').disabled=page===0;$('next').disabled=(page+1)*step>=count;
 }
 const day=s=>new Date(s).toLocaleDateString(ru?'ru-RU':'en-GB',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 const stage=(r,from)=>{const k=from?'source':'target',url=from?r.upstream_commit:r.downstream_commit;return '<div class="stage"><small>'+ (from?t('Source release','Исходный релиз'):t('Recipient release','Релиз получателя'))+' · '+day(r[k+'_published'])+'</small><h4>'+escape(r[k+'_repo'])+' <span>'+escape(r[k+'_tag'])+'</span></h4><pre><code>'+escape(r[k+'_code'])+'</code></pre><div class="links">'+link(url,t('Commit','Коммит'))+link(r[k+'_line'],t('Released line','Строка релиза'))+'</div></div>'};
 const localLink=location.protocol==='file:'?$('locale').getAttribute('href'):(ru?'../':'ru/');
 function route(){
  const id=location.hash.slice(1).toUpperCase();const r=byId.get(id);const focus=$('focus');focus.innerHTML='';$('locale').href=localLink+(r?'#'+r.id:['CASES','CITE','LAB'].includes(id)?'#'+id.toLowerCase():'');
  if(!r)return;
  const proof=r.kind==='api-use'?link(r.source_definition,t('Declaration','Объявление'))+link(r.pointer,t('Import','Импорт'))+link(r.shipped_manifest,t('Pinned version','Версия зависимости')):link(r.pointer,r.kind==='direct-port'?t('Commit pointer','Ссылка на оригинал'):t('Diagnostic report','Отчёт инструмента'));
  const credit=r.target_credit?t('Credits on both commits: ','Отметки в обоих коммитах: ')+r.agent+' → '+r.target_credit:t('Source credit: ','Отметка у источника: ')+r.agent;
  focus.innerHTML='<article class="detail"><div class="dtop"><small>'+r.id+' · '+kinds[r.kind]+'</small><button data-share="'+r.id+'">'+t('Copy link','Скопировать ссылку')+'</button><a href="#cases" aria-label="'+t('Close case','Закрыть пример')+'">×</a></div><h3 tabindex="-1">'+path(r)+'</h3><p>'+escape(label(r))+'</p><div class="stages">'+stage(r,true)+stage(r,false)+'</div><div class="links">'+proof+'</div><p class="minor">'+escape(credit)+'. '+t('This identifies a credit, not who wrote each line.','Это отметка в коммите, а не доказательство авторства каждой строки.')+'</p></article>';
  focus.querySelector('h3').focus({preventScroll:true});focus.scrollIntoView({block:'start'});
 }
 function clearCase(){if(byId.has(location.hash.slice(1).toUpperCase())){history.replaceState(null,'','#cases');route()}}
 function filter(value){clearCase();mode=value;page=0;render()}
 $('query').addEventListener('input',()=>filter(mode));chips.forEach(x=>x.addEventListener('click',()=>filter(x.dataset.type)));
 $('rows').addEventListener('click',e=>{if(e.target.id==='reset'){$('query').value='';filter('all');$('query').focus()}});
 for(const [id,diff] of [['prev',-1],['next',1]])$(id).onclick=()=>{page+=diff;clearCase();render();$('rows').scrollIntoView({block:'start'});$('rows').querySelector('a')?.focus({preventScroll:true})};
 function compare(){const sample=all.filter(r=>!$('exclude').checked||r.target_repo!=='quarylabs/sqruff');const n=k=>new Set(sample.map(r=>r[k])).size;
  $('counts').innerHTML=[[sample.length,t('Cases','Примеры')],[n('source_sha'),t('Changes','Правки')],[n('target_repo'),t('Recipients','Получатели')]].map(([n,k])=>'<div><strong>'+n+'</strong><span>'+k+'</span></div>').join('');}
 $('exclude').onchange=compare;$('chi').onclick=()=>{$('query').value='go-chi/chi';filter('all');location.hash='cases';$('cases').scrollIntoView({block:'start'})};
 window.addEventListener('hashchange',route);render();compare();route();
})();
