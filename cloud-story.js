(()=>{
 const root=document.querySelector('.story-layout'),aside=root.querySelector('aside')
 const current=location.pathname.split('/').pop().split('.')[0]
 const next=root.querySelector('#next')
 if(next){
  if(!['Cloud','VKS'].includes(current))root.querySelector('#impact').append(...next.querySelectorAll(':scope>p'))
  next.replaceChildren()
  next.className=''
  next.hidden=true
 }
 const motion=matchMedia('(prefers-reduced-motion:no-preference)').matches
 const title=document.createElement('h2')
 title.id='project-goals'
 title.textContent='Цели и задачи проекта'
 document.querySelector('#system-show, #catalog').before(title,root)
 const metrics=root.querySelector('#impact .ux-compare')
 if(metrics){
  const outcomes=document.querySelector('#outcomes')
  const value=(row,col)=>{
   const cell=metrics.tBodies[0].rows[row].cells[col]
   return parseFloat((cell.querySelector('.metric-en')||cell).textContent)
  }
  const facts=[
   [value(0,2)+'%','задач выполнено успешно','of tasks completed successfully'],
   ['−'+Math.round(100*(1-value(1,2)/value(1,1)))+'%','время выполнения задачи','time on task'],
   ['−'+(value(2,1)-value(2,2)),'доля ошибок, п. п.','error rate, percentage points']
  ]
  outcomes.replaceChildren()
  outcomes.classList.add('research-results')
  for(const [number,ru,en] of facts){
   const item=document.createElement('div'),b=document.createElement('b'),label=document.createElement('p')
   b.textContent=number
   label.innerHTML='<span class="metric-ru">'+ru+'</span><span class="metric-en">'+en+'</span>'
   item.append(b,label);outcomes.append(item)
  }
  const block=document.createElement('div')
  block.id='ux-results'
  block.append(metrics)
  title.before(block)
 }
 const names=['Задача','Моя роль','Результаты']
 const bar=document.createElement('div')
 bar.className='story-tabs'
 bar.setAttribute('role','tablist')
 bar.setAttribute('aria-labelledby',title.id)
 aside.replaceWith(bar)
 const article=root.querySelector('article')
 const panels=names.map((name,i)=>{
  const panel=document.createElement('div'),button=document.createElement('button')
  panel.id='story-panel-'+i
  panel.setAttribute('role','tabpanel')
  panel.tabIndex=0
  button.id='story-tab-'+i
  button.type='button'
  button.textContent=name
  button.setAttribute('role','tab')
  button.setAttribute('aria-controls',panel.id)
  panel.setAttribute('aria-labelledby',button.id)
  bar.append(button);article.append(panel)
  return panel
 })
 for(const chapter of article.querySelectorAll(':scope>.chapter')){
  const index=chapter.id==='challenge'?0:chapter.id==='impact'?2:1
  const heading=chapter.querySelector(':scope > h2')
  if(heading){
   const label=heading.cloneNode(true)
   label.querySelector('.folio')?.remove()
   const text=label.textContent.trim()
   if(text===names[index] || (index===2 && text==='Результат')) heading.hidden=true
  }
  panels[index].append(chapter)
 }
 // Keep the evidence, demos and original anchors alongside the short project summaries.
 const summaries={
  "Cloud": [
    [
      "Упростить поиск по части названия и работу с фильтрами.",
      "Показывать, кому открыт доступ к файлу и что разрешено каждому участнику.",
      "Дать возможность вернуть предыдущую версию документа без потери последних правок."
    ],
    [
      "Make it easier to find files by part of a name and narrow the results.",
      "Show who has access to a file and what each person can do.",
      "Let people restore an earlier version without losing recent edits."
    ],
    [
      "Наняла дизайнера и руководила редизайном от аудита до передачи макетов в разработку.",
      "Вместе с владельцами продукта определила приоритеты для поиска, доступа и истории версий.",
      "На ревью проверяла, как пользователь поймёт последствия изменения прав или восстановления файла."
    ],
    [
      "Hired a designer and led the redesign from audit to engineering handoff.",
      "Set priorities for search, sharing and version history with product owners.",
      "Reviewed how clearly the interface explained permission changes and file recovery."
    ],
    [
      "В поиске можно изменить фильтры, сохранив исходный запрос.",
      "В журнале доступа видно, кто и когда изменил права.",
      "В истории версий можно выбрать нужную редакцию и восстановить её."
    ],
    [
      "People can adjust filters without retyping the search query.",
      "The access log shows who changed permissions and when.",
      "Version history lets people select and restore an earlier revision."
    ]
  ],
  "VKS": [
    [
      "Сократить путь от приглашения до входа во встречу.",
      "Помочь участнику проверить камеру и микрофон до звонка.",
      "Дать организатору возможность управлять доступом во время разговора."
    ],
    [
      "Shorten the path from invitation to meeting.",
      "Help participants test their camera and microphone before joining.",
      "Let hosts manage access during a call."
    ],
    [
      "Наняла дизайнера и руководила редизайном сервиса.",
      "Проверяла путь участника и организатора от приглашения до завершения встречи.",
      "Координировала перенос экранов на новую дизайн-систему."
    ],
    [
      "Hired a designer and led the redesign.",
      "Reviewed host and participant flows from invitation to hang-up.",
      "Coordinated the move to a new design system."
    ],
    [
      "Гость видит, что запрос на вход отправлен.",
      "Организатор может впустить гостя, оставаясь в разговоре.",
      "Перед звонком участник видит изображение с камеры и может выбрать микрофон."
    ],
    [
      "Guests see confirmation that their request was sent.",
      "Hosts can admit guests without leaving the call.",
      "Participants can preview their video and select a microphone before joining."
    ]
  ],
  "Store": [
    [
      "Упростить поиск приложения на двух платформах.",
      "Помочь пользователю оценить приложение до установки.",
      "Сделать понятными состояния загрузки и обновления."
    ],
    [
      "Make apps easier to find on both platforms.",
      "Help people evaluate an app before installing it.",
      "Clarify download and update states."
    ],
    [
      "Согласовала задачи редизайна с владельцем продукта.",
      "Руководила проработкой каталога и карточек приложений для двух платформ.",
      "Проверяла макеты перед передачей в разработку."
    ],
    [
      "Agreed on redesign priorities with the product owner.",
      "Led the design of the catalogue and app pages for both platforms.",
      "Reviewed designs before engineering handoff."
    ],
    [
      "В каталоге проще сравнить приложения и перейти к описанию.",
      "В карточке видно, можно ли установить или обновить приложение.",
      "В исследовании пользователи положительно оценили удобство магазина."
    ],
    [
      "Users can compare apps in the catalogue and open their details.",
      "App pages show whether installation or an update is available.",
      "Study participants rated the redesigned store positively for ease of use."
    ]
  ],
  "ECM": [
    [
      "Показать автору, где документ находится на маршруте согласования.",
      "Помочь подписанту проверить редакцию перед подписанием.",
      "Упростить возврат документа на доработку."
    ],
    [
      "Show authors where a document is in the approval process.",
      "Help signers verify the revision before signing.",
      "Make it easier to return a document for changes."
    ],
    [
      "Руководила редизайном и сама проектировала интерфейс.",
      "Разобрала маршрут документа с точки зрения автора и подписанта.",
      "Проверяла переходы между согласованием, доработкой и подписанием."
    ],
    [
      "Led the redesign and contributed directly to the interface.",
      "Mapped the document journey for authors and signers.",
      "Reviewed transitions between approval, revision and signing."
    ],
    [
      "Автор видит, на каком этапе находится документ.",
      "Подписант может сравнить редакции до подписания.",
      "После возврата автор видит, что нужно исправить."
    ],
    [
      "Authors can see the current approval stage.",
      "Signers can compare revisions before signing.",
      "Authors can see what to change when a document is returned."
    ]
  ],
  "Landing": [
    [
      "Объединить продукты разных команд на одном сайте.",
      "Объяснить, чем отличаются сервисы и кому они подходят.",
      "Помочь посетителю выбрать оборудование."
    ],
    [
      "Bring products from different teams together on one site.",
      "Explain how services differ and who they serve.",
      "Help visitors choose equipment."
    ],
    [
      "Руководила дизайном сайта экосистемы.",
      "Согласовала с командами общую структуру продуктовых страниц.",
      "Проверяла путь от главной страницы до конкретного сервиса."
    ],
    [
      "Led design for the product ecosystem website.",
      "Aligned teams on a common product page structure.",
      "Reviewed the path from the homepage to each service."
    ],
    [
      "С главной страницы можно сразу перейти к нужному направлению.",
      "На страницах сервисов удобно сопоставить их назначение.",
      "Для выбора оборудования есть отдельный раздел."
    ],
    [
      "Visitors can jump to a product area from the homepage.",
      "Service pages make it easier to compare use cases.",
      "Equipment has its own section."
    ]
  ],
  "LimOn": [
    [
      "Помочь специалисту сопоставить расходы по договору с доступным лимитом.",
      "Показывать общие суммы рядом с деталями расчёта.",
      "Упростить подготовку ведомостей."
    ],
    [
      "Help specialists compare contract spending with available limits.",
      "Keep totals visible alongside the calculation details.",
      "Simplify statement preparation."
    ],
    [
      "Совмещала руководство дизайном с проектированием финансового сервиса.",
      "Определила, какие показатели нужны для проверки лимитов.",
      "На ревью разбирала путь от договора до ведомости."
    ],
    [
      "Led design and worked directly on the finance interface.",
      "Identified the figures needed to check spending limits.",
      "Reviewed the workflow from contract to statement."
    ],
    [
      "Специалисты стали быстрее формировать ведомости.",
      "Общую сумму и остаток лимита можно сверить над таблицей.",
      "Детали расходов доступны в строках договора."
    ],
    [
      "Specialists prepared statements faster.",
      "Totals and remaining limits are visible above the table.",
      "Contract rows show the spending breakdown."
    ]
  ],
  "Onboarding": [
    [
      "Дать кандидату возможность оформить документы дистанционно.",
      "Показать, какие файлы уже проверены.",
      "Разрешить исправить один документ без повторной отправки всего пакета."
    ],
    [
      "Let candidates complete hiring paperwork remotely.",
      "Show which files have been checked.",
      "Allow a single file to be corrected without resubmitting everything."
    ],
    [
      "Наняла дизайнера и руководила проектированием сервиса.",
      "Разделила работу над сценариями кандидата и кадрового администратора.",
      "Проверяла, как меняются статусы файлов после проверки."
    ],
    [
      "Hired a designer and led the service design.",
      "Organised work around candidate and HR administrator flows.",
      "Reviewed how file statuses change after review."
    ],
    [
      "Кандидат может отправить документы без визита в офис.",
      "Администратор возвращает на исправление только нужный файл.",
      "Уже согласованные документы сохраняют свой статус."
    ],
    [
      "Candidates can submit documents without visiting the office.",
      "HR can send back just the file that needs changes.",
      "Approved documents retain their status."
    ]
  ],
  "Adaptation": [
    [
      "Собрать встречи и задачи нового сотрудника в одном плане.",
      "Разделить ответственность руководителя, куратора и сотрудника.",
      "Показать каждой роли ближайшие сроки."
    ],
    [
      "Bring meetings and tasks into a single onboarding plan.",
      "Clarify responsibilities for the manager, mentor and employee.",
      "Show upcoming deadlines for each role."
    ],
    [
      "Определила границы ответственности трёх ролей.",
      "Вместе с дизайнером разобрала, как решения руководителя меняют план сотрудника.",
      "Проверяла согласованность статусов в разных представлениях плана."
    ],
    [
      "Defined responsibilities for all three roles.",
      "Worked with the designer to trace how manager decisions affect the employee plan.",
      "Reviewed status consistency across views."
    ],
    [
      "Руководитель выбирает куратора из каталога.",
      "Новый сотрудник видит встречи и задачи в одном плане.",
      "Участники могут сверить сроки и статусы."
    ],
    [
      "Managers select a mentor from the directory.",
      "New employees see meetings and tasks in one plan.",
      "Everyone can check deadlines and progress."
    ]
  ],
  "Recruitment": [
    [
      "Упростить поиск кандидатов по требованиям вакансии.",
      "Помочь рекрутеру оценить профиль кандидата.",
      "Сделать условия вакансии удобными для редактирования."
    ],
    [
      "Make it easier to find candidates who match a vacancy.",
      "Help recruiters assess candidate profiles.",
      "Simplify editing job terms."
    ],
    [
      "Вместе с владельцем продукта определила приоритеты редизайна.",
      "Руководила проектированием поиска и работы с профилями.",
      "Проверяла изменения условий вакансии на примере зарплатной вилки."
    ],
    [
      "Set redesign priorities with the product owner.",
      "Led the design of search and profile workflows.",
      "Reviewed job edits using the salary range as a test case."
    ],
    [
      "Рекрутеры стали быстрее находить подходящих кандидатов.",
      "В профиле проще проверить данные перед следующим этапом отбора.",
      "Условия оплаты можно изменить в вакансии."
    ],
    [
      "Recruiters found suitable candidates faster.",
      "Profiles make it easier to check details before the next stage.",
      "Recruiters can update pay terms in the vacancy."
    ]
  ],
  "Samolet": [
    [
      "Создать общую библиотеку для S.LimOn и S.ECM.",
      "Согласовать поведение одинаковых элементов в разных продуктах.",
      "Поддержать запуск новых сервисов и редизайн существующих."
    ],
    [
      "Create a shared library for S.LimOn and S.ECM.",
      "Align common interactions across products.",
      "Support new services and redesigns."
    ],
    [
      "Курировала дизайнеров S.LimOn и S.ECM.",
      "На ревью проверяла сценарии от первого действия до подтверждения.",
      "Согласовывала, какие решения стоит вынести в общую библиотеку."
    ],
    [
      "Supervised the S.LimOn and S.ECM designers.",
      "Reviewed complete flows through confirmation.",
      "Decided with the team which solutions belonged in the shared library."
    ],
    [
      "Команды используют одни компоненты при запуске и обновлении продуктов.",
      "Для повторяющихся действий появились общие правила.",
      "Дизайнеры могут выбирать готовые состояния элементов из библиотеки."
    ],
    [
      "Teams reuse components for launches and redesigns.",
      "Recurring actions follow shared interaction rules.",
      "Designers can select predefined states from the library."
    ]
  ],
  "Assistant": [
    [
      "Помочь администратору понять, что произошло с устройством.",
      "Показать, какие устройства затронуты событием.",
      "Сохранить контекст журнала при просмотре подробностей."
    ],
    [
      "Help administrators identify what happened to a device.",
      "Show which devices an event affected.",
      "Keep the event log visible while reviewing details."
    ],
    [
      "Наняла продуктового дизайнера и руководила редизайном.",
      "Определила приоритеты для работы с журналом событий.",
      "Проверяла, как администратор переходит от события к устройству."
    ],
    [
      "Hired a product designer and led the redesign.",
      "Prioritised event log workflows.",
      "Reviewed the route from an event to the affected device."
    ],
    [
      "Подробности события открываются рядом с журналом.",
      "Администратор видит, какие устройства затронуты.",
      "При проверке события список остаётся перед глазами."
    ],
    [
      "Event details open beside the log.",
      "Administrators can identify affected devices.",
      "The event list stays visible during review."
    ]
  ],
  "System": [
    [
      "Создать дизайн-систему с нуля для нескольких продуктов.",
      "Согласовать состояния компонентов в Figma и коде.",
      "Сделать примеры использования доступными всей команде."
    ],
    [
      "Build a design system from scratch for several products.",
      "Align component states in Figma and code.",
      "Give the whole team access to usage examples."
    ],
    [
      "Наняла дизайнера дизайн-системы.",
      "Определяла очерёдность разработки компонентов по потребностям продуктов.",
      "Координировала работу дизайнеров и разработчиков."
    ],
    [
      "Hired a design systems designer.",
      "Prioritised components based on product needs.",
      "Coordinated designers and engineers."
    ],
    [
      "За год команда создала более 60 компонентов в Figma и коде.",
      "Разработчики получили документацию в Storybook.",
      "Для продуктовых команд появилась собственная витрина компонентов."
    ],
    [
      "The team built over 60 components in Figma and code in one year.",
      "Engineers gained access to Storybook documentation.",
      "Product teams gained a dedicated component showcase."
    ]
  ]
}
 const storyStyle=document.createElement('style')
 storyStyle.textContent=`
 #case .story-layout .project-points{display:grid;gap:10px;list-style:disc outside;margin:0;padding:0 0 0 1.3em;max-width:76ch}
 #case .story-layout article .project-points>li{display:list-item;margin:0;padding:0 0 0 .25em;text-wrap:pretty}
 #case .project-points li::marker{color:#4976bd}
 html[lang=en] .project-points [lang=ru],html:not([lang=en]) .project-points [lang=en]{display:none!important}`
 document.head.append(storyStyle)
 const summary=summaries[current]
 if(summary){
  for(const [id,n] of [['challenge',0],['role',2],['impact',4]]){
   const section=article.querySelector('#'+id)
   if(!section)continue
   const list=document.createElement('ul')
   list.className='project-points'
   function point(ru,en){
    const li=document.createElement('li')
    for(const [lang,text] of [['ru',ru],['en',en]]){
     const span=document.createElement('span')
     span.lang=lang;span.translate=false;span.textContent=text;li.append(span)
    }
    list.append(li)
   }
   if(id==='impact' && metrics){
    const row=metrics.tBodies[0].rows[0]
    const score=i=>(row.cells[i].querySelector('.metric-en')||row.cells[i]).textContent.trim()
    point('Доля успешно выполненных задач выросла с '+score(1)+' до '+score(2)+'.','Task success rose from '+score(1)+' to '+score(2)+'.')
   }
   summary[n].forEach((ru,i)=>point(ru,summary[n+1][i]))
   for(const el of [...section.children]){
    if(el.matches('h2,details,button,a,figure,table') || el.querySelector('button,a,details,figure,img,table'))continue
    el.remove()
   }
   section.querySelector('h2').after(list)
  }
  for(const section of article.querySelectorAll('#research,#quality,#decisions')){
   for(const el of section.querySelectorAll(':scope>p,:scope>div:not(:has(button,a,details,img,table)) p')){
    const list=document.createElement('ul'),li=document.createElement('li')
    list.className='project-points';el.replaceWith(list);li.append(...el.childNodes);list.append(li)
   }
  }
 }
 function select(index,manual=false){
  panels.forEach((panel,i)=>{
   const button=bar.children[i]
   button.tabIndex=i===index?0:-1
   button.setAttribute('aria-selected',String(i===index))
   panel.hidden=i!==index
  })
  if(manual){
   window.history.replaceState(window.history.state,'','#'+panels[index].firstElementChild.id)
   if(motion)panels[index].animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'ease-out'})
  }
 }
 Array.from(bar.children).forEach((button,i)=>{
  button.onclick=()=>select(i,true)
  button.onkeydown=e=>{
   const index={ArrowLeft:(i+names.length-1)%names.length,ArrowRight:(i+1)%names.length,Home:0,End:names.length-1}[e.key]
   if(index===undefined)return
   e.preventDefault();bar.children[index].focus();select(index,true)
  }
 })
 function restoreTab(){
  const target=document.getElementById(!next && location.hash==='#next'?'impact':location.hash.slice(1))
  const index=panels.findIndex(panel=>panel.contains(target))
  if(index>=0||!bar.querySelector('[aria-selected]'))select(Math.max(0,index))
  if(index>=0&&target===panels[index].firstElementChild)requestAnimationFrame(()=>title.scrollIntoView({behavior:'instant'}))
 }
 restoreTab()
 addEventListener('hashchange',restoreTab)
 const reader=document.getElementById('reader')
 const returnLink=document.createElement('button')
 returnLink.type='button'
 returnLink.className='story-return'
 returnLink.textContent='← Вернуться к описанию'
 root.addEventListener('click',event=>{
  const source=event.target.closest('a[data-demo],a[href^="#case-"]')
  if(!source||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  const offset=source.getBoundingClientRect().top
  const section=source.closest('.chapter')
  reader.prepend(returnLink)
  returnLink.onclick=()=>{
   returnLink.remove()
   const fold=source.closest('details')
   if(fold)fold.open=true
   window.history.replaceState(window.history.state,'','#'+section.id)
   source.focus({preventScroll:true})
   const top=Math.max(150,Math.min(offset,innerHeight-70))
   window.scrollBy({top:source.getBoundingClientRect().top-top,behavior:motion?'smooth':'instant'})
  }
 },true)
 const shots=[...root.querySelectorAll('.story-shot[data-flow]')]
 for(const button of shots){
  const k=+button.dataset.flow,list=flows[k],img=button.querySelector('img')
  img.src=assets[list.at(-1)[0]]
  button.onclick=()=>{
   const y=scrollY
   render(k,list.length-1)
   document.querySelector('#reader figure img').click()
   document.querySelector('dialog').addEventListener('close',()=>scrollTo({top:y,behavior:'instant'}),{once:true})
  }
 }
 function update(){
  if(motion)for(const img of document.querySelectorAll('.story-shot img')){
   const r=img.parentNode.getBoundingClientRect()
   img.style.translate='0 '+Math.max(-8,Math.min(8,(innerHeight/2-r.top-r.height/2)*.025))+'px'
  }
 }
 addEventListener('scroll',update,{passive:true});update()
 if(!motion)return
 const io=new IntersectionObserver(entries=>entries.forEach(({target:t,isIntersecting})=>{
  if(!isIntersecting)return
  io.unobserve(t)
  t.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:570,easing:'ease-out'})
  const b=t.querySelector('[data-count]')
  if(!b)return
  const start=performance.now(),n=+b.dataset.count
  function count(time){
   const f=Math.min(1,Math.max(0,(time-start)/1000)),v=n*(1-(1-f)**3)
   if(current==='Samolet')b.textContent=Math.round(v)+(n===50||n===40?'+':'')
   else if(current==='System')b.firstChild.data=n===60?Math.round(v)+'+':n===1?'≈ '+Math.round(v):String(Math.round(v))
   else b.textContent=b.dataset.count==='2'&&b.closest('#outcomes').firstElementChild===b.parentNode?'≈ '+(f===1?'2':v.toFixed(1).replace('.',','))+'×':Math.round(v)
   if(f<1)requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
 }))
 document.querySelectorAll('#outcomes>div,.duo>div,.story-shot,.story-layout blockquote').forEach(t=>io.observe(t))
 root.querySelectorAll('details').forEach(d=>d.querySelector('summary').onclick=e=>{
  e.preventDefault();if(d.busy)return
  const h=d.offsetHeight,closing=d.open;d.open=!closing
  const end=d.offsetHeight;d.open=true;d.busy=true
  d.animate([{height:h+'px'},{height:end+'px'}],{duration:370,easing:'ease-in-out'}).onfinish=()=>{d.open=!closing;d.busy=false}
 })
})()

;(()=>{
 const heading=document.querySelector('#catalog > :is(h2,h3)')
 if(!heading)return
 const mobile=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:500px)')
 const controls=document.querySelectorAll('#directory > details > :is(summary,.cards)')
 const observer=new ResizeObserver(entries=>{
  for(const {target} of entries){
   const key=target===heading?'catalog':target.matches('summary')?'summary':'cards'
   target.parentElement.style.setProperty('--'+key+'-height',target.getBoundingClientRect().height+'px')
  }
 })
 function sync(){
  observer.disconnect()
  if(mobile.matches){
   observer.observe(heading)
   controls.forEach(el=>observer.observe(el))
  }
 }
 mobile.addEventListener('change',sync)
 sync()
})()
