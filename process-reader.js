(()=>{
 const root=document.querySelector('#process-reader')
 const toc=root.querySelector('.chapters'),toggle=toc.querySelector('button'),links=toc.querySelector('.toc-links')
 const parts=[...root.querySelectorAll('.part')]
 const scene=document.querySelector('.scene')
 const motion=matchMedia('(prefers-reduced-motion:no-preference)').matches
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   observer.unobserve(entry.target)
   if(motion)entry.target.animate([{opacity:0,translate:'0 18px'},{opacity:1,translate:'0 0'}],{duration:540,easing:'ease-out'})
  }
 })
 parts.forEach((part,i)=>{
  const heading=part.querySelector('h2')
  observer.observe(heading)
  const a=document.createElement('a')
  a.href='#'+part.id
  a.textContent=({branches:'Ветки процесса',metrics:'Метрики'})[part.id]||heading.textContent
  a.dataset.num=String(i+1).padStart(2,'0')

  heading.textContent=a.textContent
  links.append(a)
 })

 const picker=document.createElement('button')
 picker.type='button'
 picker.className='chapter-picker'
 const caption=document.createElement('span')
 caption.className='chapter-label'
 caption.id='contents-heading'
 caption.textContent=toggle.textContent
 picker.id='chapter-choice'
 picker.setAttribute('aria-labelledby',caption.id+' '+picker.id)
 links.id='chapter-options'
 picker.setAttribute('aria-controls',links.id)
 toc.prepend(caption,picker)
 toc.classList.remove('collapsed')
 const mobile=matchMedia('(max-width:980px),(pointer:coarse) and (max-height:500px)')
 let active=0
 function label(){
   const value=links.children[active].textContent
   if(picker.textContent!==value)picker.textContent=value
 }
 new MutationObserver(label).observe(links,{characterData:true,childList:true,subtree:true})
 function openList(open){
   toc.classList.toggle('choosing',open)
   picker.setAttribute('aria-expanded',String(open))
   if(open){
     const space=innerHeight-picker.getBoundingClientRect().bottom
     if(space<160)toc.scrollIntoView({block:'start',behavior:'instant'})
     links.style.setProperty('--room',Math.max(90,innerHeight-picker.getBoundingClientRect().bottom-18)+'px')
     links.scrollTop=Math.max(0,links.children[active].offsetTop-50)
   }
 }
 openList(false)
 picker.onclick=()=>openList(!toc.classList.contains('choosing'))
 document.addEventListener('click',e=>{if(!toc.contains(e.target))openList(false)})
 toc.addEventListener('focusout',e=>{if(e.relatedTarget&&!toc.contains(e.relatedTarget))openList(false)})
 toc.addEventListener('keydown',e=>{
   if(!mobile.matches)return
   if(e.key==='Escape'){openList(false);picker.focus();return}
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
   e.preventDefault()
   if(!toc.classList.contains('choosing'))openList(true)
   const i=[...links.children].indexOf(e.target)
   const next=e.key==='Home'?0:e.key==='End'?parts.length-1:i<0?active:i+(e.key==='ArrowDown'?1:-1)
   links.children[(next+parts.length)%parts.length].focus()
 })
 links.addEventListener('click',e=>{
   const a=e.target.closest('a')
   if(!a||!mobile.matches)return
   e.preventDefault()
   openList(false)
   active=[...links.children].indexOf(a)
   label()
   history.pushState(null,'',a.hash)
   const part=parts[active]
   part.tabIndex=-1
   part.focus({preventScroll:true})
   measure()
   const offset=parseFloat(root.style.getPropertyValue('--reader-offset'))
   window.scrollBy({top:part.getBoundingClientRect().top-offset,behavior:'instant'})
 })
 function measure(){
   const nav=document.querySelector('portfolio-menu')
   const header=nav?.shadowRoot?.querySelector('nav')?.offsetHeight||64
   root.style.setProperty('--reader-top',header+'px')
   root.style.setProperty('--reader-offset',(header+toc.offsetHeight+12)+'px')
 }
 const resize=new ResizeObserver(measure)
 resize.observe(toc)
 const bar=document.querySelector('portfolio-menu')?.shadowRoot?.querySelector('nav')
 if(bar)resize.observe(bar)
 window.addEventListener('resize',()=>{openList(false);measure()})
 measure()
  for(const d of root.querySelectorAll('details')){
  d.classList.add('extra')
  if(!motion)continue
  d.querySelector('summary').addEventListener('click',e=>{
   e.preventDefault()
   if(d.busy)return
   const start=d.offsetHeight,closing=d.open
   const oldTop=d.getBoundingClientRect().top
   const previous=root.querySelector('details[name="example"][open]')
   d.open=!closing
   if(!closing&&d.name==='example'&&previous){
    d.append(root.querySelector('.stage-map'))
    if(oldTop>=0&&oldTop<innerHeight)window.scrollBy({top:d.getBoundingClientRect().top-oldTop,behavior:'instant'})
   }
   const end=d.offsetHeight
   d.open=true;d.busy=true
   d.animate([{height:start+'px'},{height:end+'px'}],{duration:390,easing:'cubic-bezier(.25,.65,.3,1)'}).onfinish=()=>{d.open=!closing;d.busy=false}
  })
 }
 function paint(){
  const limit=mobile.matches?toc.getBoundingClientRect().bottom+24:innerHeight*.38
  const idx=parts.reduce((v,s,i)=>s.getBoundingClientRect().top<limit?i:v,0)
  active=idx;label()
  if(!links.children[idx]?.hasAttribute('aria-current')){
    links.querySelector('[aria-current]')?.removeAttribute('aria-current')
    links.children[idx]?.setAttribute('aria-current','location')
  }
  if(motion&&scrollY<innerHeight)scene.style.setProperty('--shiftY',scrollY*.06+'px')
 }
 addEventListener('scroll',paint,{passive:true});paint()
 if(motion)document.querySelector('#intro').onpointermove=e=>scene.style.setProperty('--shiftX',(e.clientX/innerWidth-.5)*24+'px')
})()
