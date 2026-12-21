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
   [String(Math.round((value(2,2)-value(2,1))/value(2,1)*100)).replace('-', '−')+'%','доля ошибок','error rate']
  ]
  outcomes.replaceChildren()
  outcomes.classList.add('research-results')
  for(const [number,ru,en] of facts){
   const item=document.createElement('div'),b=document.createElement('b'),label=document.createElement('p')
   b.textContent=number
   b.dataset.count=number.match(/\d+/)[0]
   b.dataset.format=number
   b.setAttribute('aria-label',number)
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
 function formatProjectCopy(){
  const data=document.getElementById('project-points')
  const cover=document.querySelector('#intro')?.shadowRoot
  if(!data||!cover)return
  const copy=JSON.parse(data.textContent)
  const groups=[cover.querySelector('main .copy'),...panels]
  const css=`
   ul.case-points{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;list-style:none;padding:0;margin:16px 0;min-width:0}
   .copy ul.case-points>li>p{font-size:clamp(14px,1.1vw,16px)!important}
   .copy ul.case-points,.duo ul.case-points{margin:0}
   ul.case-points>li{display:block;list-style:none;margin:0!important;padding:0!important;min-width:0}
   ul.case-points>li::before{content:none!important}
   ul.case-points>li>p{position:relative;box-sizing:border-box;padding-inline-start:15px!important;margin:0!important;overflow-wrap:anywhere}
   ul.case-points>li>p::before{content:"";position:absolute;left:0;top:.76em;top:.5lh;transform:translateY(-50%);width:4px;height:4px;border-radius:50%;background:currentColor}
  `
  for(const container of [document.head,cover]){
   const style=document.createElement('style')
   style.textContent=css
   container.append(style)
  }
  const lists=new Map()
  groups.forEach((group,i)=>{
   const paragraphs=[...group.querySelectorAll('p')].filter(p=>!p.closest('details,figure,li,blockquote,table,.bars,.numbers,.speed'))
   if(paragraphs.length!==copy[i].length)return
   paragraphs.forEach((p,j)=>{
    let list=p.previousElementSibling
    if(!lists.has(list)){
     list=document.createElement('ul')
     list.className='case-points'
     list.setAttribute('role','list')
     p.before(list)
     lists.set(list,[])
    }
    lists.get(list).push({source:p,items:copy[i][j]})
    p.remove()
   })
  })
  function renderPoints(){
   const lang=document.documentElement.lang==='en'?1:0
   for(const [list,entries] of lists){
    const fragment=document.createDocumentFragment()
    for(const {source,items} of entries)for(const text of items[lang]){
     const item=document.createElement('li'),p=source.cloneNode(false)
     p.removeAttribute('id')
     p.classList.remove('ux-intro')
     p.textContent=text
     item.append(p)
     fragment.append(item)
    }
    list.replaceChildren(fragment)
   }
  }
  renderPoints()
  new MutationObserver(renderPoints).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 }
 formatProjectCopy()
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
   if(b.dataset.format)b.textContent=b.dataset.format.replace(/\d+/,String(Math.round(v)))
   else if(current==='Samolet')b.textContent=Math.round(v)+(n===50||n===40?'+':'')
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
