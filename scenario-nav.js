(()=>{
 const root=document.querySelector('#directory'),reader=document.querySelector('#reader')
 if(!root||!reader)return
 const project=location.pathname.split('/').pop().split('.')[0]
 const groups={
 Cloud:[
 'Поиск/Search:3|Информация/Information:3|Версии/Versions:2',
 'Доступ/Access:3|Управление/Management:4|Взаимодействие/Collaboration:2',
 'Создание/Creation:4|Действия/Actions:3|Корзина/Trash:3|Просмотр/Browsing:4|Метки/Labels:2|Настройки/Settings:4',
 'Архивы/Archives:2|Защита/Security:2',
 'Просмотр/Viewing:2|Редактирование/Editing:3',
 'Уведомления/Notifications:3|События/Events:2',
 'Файлы/Files:4|Управление/Management:3|Поиск/Search:3',
 'Файлы/Files:3|Действия/Actions:4|Поиск/Search:3|Информация/Information:3'],
 VKS:['Календарь/Calendar:2|Адаптивы/Layouts:1','Подключение/Joining:3|Устройства и ошибки/Devices and errors:2','Встреча/Meeting:2|Общение/Communication:2','','','Планирование/Planning:4|Личный кабинет/Account:3|Помощь/Help:4'],
 Store:['','Поиск/Search:2|Результаты/Results:2','Установка/Installation:2|Удаление/Removal:1','Система/System:2|Ошибки/Errors:2','','Платформы/Platforms:1|Темы/Themes:2'],
 ECM:['','','Поиск/Search:2|Действия/Actions:1','Отправка/Sending:2|Решение/Decision:3'],
 Landing:['','Продукты/Products:2|Сервисы/Services:3','Компьютеры/Computers:2|Другие устройства/Other devices:2'],
 Assistant:['Данные/Data:2|Организации/Organizations:1','','Поиск/Search:2|Импорт/Import:1']
 }
 const tr=s=>s.split('/')[document.documentElement.lang==='en'?1:0]
 const button=(cls,txt)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=txt;return b}
 const fold=button('scenario-fold','')
 fold.onclick=()=>{
  const title=reader.closest('details').querySelector('summary')
  title.click()
  title.focus({preventScroll:true})
  title.scrollIntoView({block:'center',behavior:'instant'})
 }
 const menus=[]
 root.querySelectorAll('details').forEach((topic,index)=>{
  const items=[...topic.querySelectorAll('a[href^="#case-"]')].filter(a=>!reader.contains(a)||a.closest('.roles'))
  if(items.length<2)return
  const list=items[0].parentElement
  if(!items.every(a=>a.parentElement===list))return
  const spec=groups[project]?.[index]
  const cols=spec?spec.split('|').map(s=>s.split(':')):[['',''+items.length]]
  if(cols.reduce((sum,c)=>sum+Number(c[1]),0)!==items.length)return
  list.classList.add('scenario-grid')
  list.style.setProperty('--cols',cols.length===4?4:Math.min(3,cols.length===1?items.length:cols.length))
  const pick=button('scenario-select','')

  list.before(pick)
  const divider=document.createElement("div")
  divider.className="scenario-divider"
  list.after(divider)
  let start=0
  const blocks=cols.map(([label,n],i)=>{
   const section=document.createElement('div')
   section.className='scenario-group'
   const title=document.createElement('small')
   if(label)section.append(title)
   const links=items.slice(start,start+Number(n));start+=Number(n)
   if(label){list.append(section);section.append(...links)}
   return {title,label,links}
  })
  const current=()=>items.find(a=>a.matches('.active,[aria-current=true],[aria-current=page],[aria-current=step],[aria-current=location]'))||items[0]
  const box=document.createElement('div'),sheet=document.createElement('div')
  box.className='scenario-picker'
  sheet.className='scenario-sheet'
  sheet.id='scenarios-'+index
  sheet.hidden=true
  pick.before(box)
  box.append(pick,sheet)
  pick.setAttribute('aria-controls',sheet.id)
  pick.setAttribute('aria-expanded','false')
  const summary=topic.querySelector('summary')
  const header=document.querySelector('portfolio-menu')?.shadowRoot?.querySelector('nav')
  function measure(){
   topic.style.setProperty('--summary-height',summary.getBoundingClientRect().height+'px')
   topic.style.setProperty('--sc-top',(header?.offsetHeight||64)+'px')
  }
  const size=new ResizeObserver(()=>{measure();topic.style.setProperty('--cards-height',box.offsetHeight+'px');if(heading)topic.style.setProperty('--catalog-height',heading.getBoundingClientRect().height+'px')})
  size.observe(summary)
  size.observe(box)
  const heading=root.parentElement.querySelector(':scope>h2,:scope>h3')
  if(heading)size.observe(heading)
  if(header)size.observe(header)
  measure()
  function close(){
   sheet.hidden=true
   pick.setAttribute('aria-expanded','false')
  }
  topic.addEventListener('toggle',close)
  document.addEventListener('pointerdown',e=>{if(!box.contains(e.target))close()})
  box.onfocusout=e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))close()}
  box.onkeydown=e=>{
   if(e.key==='Escape'){close();pick.focus({preventScroll:true})}
  }
  pick.onclick=()=>{
   if(!sheet.hidden)return close()
   sheet.replaceChildren()
   for(const {label,links} of blocks){
    if(label){let title=document.createElement('small');title.textContent=tr(label);sheet.append(title)}
    for(const a of links){
     const choice=button('sheet-choice',a.textContent)
     choice.setAttribute('aria-current',String(current()===a))
     choice.onclick=()=>{close();a.click();pick.focus({preventScroll:true})}
     sheet.append(choice)
    }
   }
   if(pick.getBoundingClientRect().bottom>innerHeight-160)summary.scrollIntoView({block:'start',behavior:'instant'})
   pick.setAttribute('aria-expanded','true')
   sheet.hidden=false
   sheet.style.maxHeight=Math.max(90,Math.min(innerHeight*.55,innerHeight-sheet.getBoundingClientRect().top-12))+'px'
   sheet.scrollTop=0
  }
  menus.push(()=>{for(const b of blocks)if(b.label)b.title.textContent=tr(b.label)
   const name=current().textContent;if(pick.textContent!==name)pick.textContent=name})
 })
 function update(){
  const figure=reader.querySelector('figure')
  if(figure&&fold.parentElement!==figure)figure.append(fold)
  const name=tr('Свернуть  ↑/Collapse  ↑')
  if(fold.textContent!==name)fold.textContent=name
  menus.forEach(render=>render())
 }
 update()
 const observer=new MutationObserver(update)
 observer.observe(reader,{childList:true,subtree:true,attributes:true,attributeFilter:['data-scene']})
 observer.observe(root,{subtree:true,attributes:true,attributeFilter:['open','aria-current']})
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
})()
