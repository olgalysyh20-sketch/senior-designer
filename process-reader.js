(()=>{
 const root=document.querySelector('#process-reader')
 const toc=root.querySelector('.chapters'),toggle=toc.querySelector('button'),links=toc.querySelector('.toc-links')
 const parts=[...root.querySelectorAll('.part')]
 const scene=document.querySelector('.scene')
 const motion=matchMedia('(prefers-reduced-motion:no-preference)').matches
 function expand(open){
  toc.classList.toggle('collapsed',!open)
  toggle.setAttribute('aria-expanded',String(open))
 }
 toggle.onclick=()=>expand(toc.classList.contains('collapsed'))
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
  a.onclick=()=>expand(false)
  heading.textContent=a.textContent
  links.append(a)
 })

 const picker=document.createElement('select')
 picker.className='chapter-picker'
 const caption=document.createElement('span')
 caption.className='chapter-label'
 caption.id=root.id+'-contents'
 caption.textContent=toggle.textContent
 picker.setAttribute('aria-labelledby',caption.id)
 for(const a of links.children){
   const option=new Option(a.textContent,a.hash)
   picker.add(option)
   new MutationObserver(()=>{if(option.textContent!==a.textContent)option.textContent=a.textContent}).observe(a,{subtree:true,characterData:true,childList:true})
 }
 toc.prepend(caption,picker)
 function syncChapter(){
   const selected=[...links.children].find(a=>a.hash===location.hash)
   if(selected)picker.value=selected.hash
 }
 syncChapter()
 addEventListener('hashchange',syncChapter)
 picker.onchange=()=>{
   const section=document.getElementById(picker.value.slice(1))
   if(!section)return
   history.pushState(null,'',picker.value)
   section.scrollIntoView({block:'start',behavior:'instant'})
 }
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
  const idx=parts.reduce((v,s,i)=>s.getBoundingClientRect().top<innerHeight*.38?i:v,0)
  if(document.activeElement!==picker)picker.selectedIndex=idx
  Array.from(links.children).forEach((a,i)=>i===idx?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
  if(motion&&scrollY<innerHeight)scene.style.setProperty('--shiftY',scrollY*.06+'px')
 }
 addEventListener('scroll',paint,{passive:true});paint()
 if(motion)document.querySelector('#intro').onpointermove=e=>scene.style.setProperty('--shiftX',(e.clientX/innerWidth-.5)*24+'px')
})()
