(()=>{
 const page=location.pathname.split('/').pop().split('.')[0]
 const get=s=>document.querySelector(s)
 const data=JSON.parse(get('#store-content')?.textContent||'null')
 const options={
 Onboarding:['Электронное оформление','assets/onboarding/8.png','start','sign','review'],
 VKS:['ВКС','assets/vks/81.svg',0,5],
 ECM:['S.ECM','assets/ecm/q30-4.png','compare','sign'],
 LimOn:['S.LimOn','assets/limon/limits-aligned.svg','statement','transfer'],
 Recruitment:['Подбор персонала','assets/recruitment/5-8.jpg','vacancy','offer'],
 Store:['Магазин','assets/store/os-home.png','search','install'],
 Assistant:['Ассистент','assets/assistant/2.png','overview','event'],
 Landing:['Лендинг об экосистеме','assets/landing/0-public.svg','overview','laptop'],
 System:['Дизайн-система MOS 3.5','assets/system/0.svg','button','table'],
 Cloud:['Облако','assets/Cloud0.webp']
 }
 const make=(tag,cls,txt)=>{const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el}
 const stats=make('section','');stats.id='outcomes';stats.setAttribute('aria-label','Проект в цифрах')
 const entries=data&&Object.values(data.examples).filter(example=>!example.supplement)
 const counts=data?[[entries.length,'Сценарии в демонстрации'],[entries.reduce((n,e)=>n+e.steps.length,0),'Шаги во всех сценариях'],[new Set(entries.flatMap(e=>e.steps.map(s=>s.frame))).size,'Уникальные макеты']]:[[16,'Основные сценарии'],[Object.values(JSON.parse(get('#walkthrough').dataset.lengths)).slice(0,16).reduce((a,b)=>a+b,0),'Шаги в основных сценариях']]
 const speed=[2,'быстрее участники исследования справлялись с задачами','≈ 2×']
 if(page==='Recruitment'||page==='VKS'){
  if(page==='Recruitment'){counts[0][1]='Сценарии подбора персонала';counts.pop()}
  counts.unshift(speed)
 }
 if(page==='Adaptation') counts.splice(0,3,[3,'Роли в сервисе'],[4,'Схемы пользовательских путей'],[entries.length,'Сценарии в кейсе'])
 if(page==='Onboarding') counts[0][1]='Роли в процессе оформления'
 if(page==='Landing') counts[0]=[9,'Страницы продуктов экосистемы']
 if(page==='Samolet') counts.splice(0,3,[40,'ИТ-продуктов','40+'],[50,'Компонентов в библиотеке','50+'])
 if(page==='System') counts.splice(0,3,[60,'Компонентов в Figma и коде','60+'],[1,'На создание дизайн-системы с нуля','≈ 1'],[10,'Компонентов в портфолио'])
 if(page==='Store') counts[2]=[2,'Платформы — браузер и операционная система']
 for(const [num,label,display] of counts){
  const box=make('div',''),b=make('b','',display||String(num));b.dataset.count=num
  if(page==='System'&&num===1)b.insertAdjacentHTML('beforeend',' <span>год</span>')
  box.append(b,make('p','',label));stats.append(box)
  if(page==='System'&&num===10){
   const link=get('#case nav a.figma-link').cloneNode(false)
   link.className='library-link'
   link.textContent='Полный список в Figma ↗'
   box.lastElementChild.append(link)
  }
 }
 get('#system-show, #catalog').before(stats)
 const layout=make('div','story-layout'),article=make('article','')
 layout.innerHTML='<aside><button aria-expanded="false">Разделы проекта</button><div></div></aside>'
 get('#challenge').before(layout);layout.append(article)
 const customTabs=['Samolet','Adaptation','System','Store','ECM','LimOn','Recruitment','Assistant','Landing'].includes(page)
 const ids=customTabs?['challenge','role','impact','next']:['challenge','role','decisions','research','quality','impact','next']
 ids.forEach((id,i)=>{
  const section=get('#'+id);if(!section)return;article.append(section)
  const title=section.querySelector('h2'),folio=title.querySelector('.folio')
  const heading=[null,'Моя роль','Дизайн-решения',null,page==='Recruitment'?'Как проверяла интерфейс':'Как проверяла качество','Результат'][i]
  if(!customTabs&&heading){title.textContent=heading;if(folio)title.prepend(folio)}
 })
 const role=get('#role .lines')
 if(role){
  const duo=make('div','duo')
  role.before(duo)
  Array.from(role.children).slice(0,2).forEach((item,i)=>{
   duo.append(item)
  })
  if(!role.children.length)role.remove()
 }
 if(customTabs)return
 const dlg=make('dialog','story-view'),zoom=make('img',''),close=make('button','','Закрыть ×')
 dlg.append(close,zoom);document.body.append(dlg)
 close.onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
 zoom.onclick=()=>dlg.classList.toggle('zoomed')
 dlg.onclose=()=>dlg.classList.remove('zoomed')
 for(const k of options[page].slice(2)){
  const example=data?.examples[k],scene=example?null:scenes[k]
  const frame=example?data.frames[example.steps[0].frame]:null
  const label=example?example.title:scene[1]
  const shot=make('button','story-shot'),img=make('img','')
  img.loading='lazy';img.decoding='async';img.alt=label;img.src=frame?(data.assetPath||'assets/store/')+frame.file:frames[scene[4][0]]
  shot.append(img,make('span','','Увеличить ↗'))
  shot.onclick=()=>{zoom.src=img.src;zoom.alt=label;dlg.showModal();dlg.scrollTop=0}
  const link=make('a','','Смотреть по шагам →')
  link.href='#case-'+(example?k:k+1)+'-0'
  if(!example)link.onclick=e=>{e.preventDefault();go(k)}
  get('#decisions').append(make('h3','',label),make('p','',example?example.decision:solutions[k]),shot,link)
 }
})()
