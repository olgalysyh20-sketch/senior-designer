(()=>{
const find=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const page=location.pathname.split('/').pop().split('.')[0]
const shots={Adaptation:['adaptation/861-121143.svg'],Onboarding:['onboarding/8.png'],Recruitment:['recruitment/5-8.jpg'],LimOn:['limon/133.png'],ECM:['ecm/2-2.png'],Cloud:['Cloud1.webp','Cloud0.webp'],VKS:['VKS1.png','VKS0.png'],Store:['store/app-detail.png','store/collection.png'],Assistant:['assistant/3.png','assistant/4.png'],Landing:['landing/3.png','landing/4.png'],System:['system/0.png','system/4.png']}
const picture=(parent,file,cls)=>{
 const img=new Image();img.alt='';img.className=cls;img.src='assets/'+file;parent.append(img)
}
for(const a of all('a.project')){
 const key=a.getAttribute('href').split('.')[0],box=a.querySelector('figure')
 if(!shots[key]||!box)continue
 box.style.viewTransitionName='work-'+key
 picture(box,shots[key][0],'second')
}
const hero=find('.intro-media .opening')
if(hero){
 hero.insertAdjacentHTML('beforeend','<svg class="signature" viewBox="0 0 310 96" aria-hidden="true"><path pathLength="1" d="M56 26C49 3 6 46 12 68S73 50 71 20C70 4 41 28 40 42S66 54 85 32C113 -7 94 0 83 21S58 87 90 53C112 27 109 40 98 54S107 59 115 42C102 87 76 101 81 82Q84 73 121 54C148 20 123 38 119 51S130 56 137 42Q126 67 157 47 M177 38C221 -2 210 4 192 35Q178 65 159 68C190 52 207 72 222 48Q207 65 213 47L218 40Q195 93 187 86T229 50Q246 31 230 42Q224 47 233 51T222 61Q249 52 268 12Q272 3 254 30L241 60Q270 30 255 54L251 61Q278 44 274 40Q248 58 289 55L303 49"/></svg>')
 if(motion&&!location.hash){
  hero.animate([{clipPath:'inset(0 0 95% 0)'},{clipPath:'inset(0)'}],{duration:900,easing:'cubic-bezier(.22,.7,.25,1)'})
  hero.animate([{scale:'1.035'},{scale:'1'}],{duration:1400,easing:'ease-out'})
  find('portfolio-menu').animate([{opacity:0},{opacity:1}],{delay:400,duration:550,fill:'backwards'})
  if(matchMedia('(pointer:fine)').matches)window.addEventListener('pointermove',e=>{
   const dx=e.clientX/innerWidth-.5
   find('.pendulum').style.transform='rotate('+dx*3+'deg)'
   find('.signature').style.translate=dx*15+'px 0'
  })
 }
}
const cover=document.getElementById('intro')
if(cover&&shots[page]){
 cover.style.viewTransitionName='work-'+page


 const nav=find('.contents')
 if(!nav.querySelector('[href="#catalog"]'))nav.querySelector('[href="#intro"]').insertAdjacentHTML('afterend','<a href="#catalog">Сценарии</a>')
 function update(){
  if(motion)cover.querySelectorAll('.float-shot').forEach((el,i)=>el.style.translate='0 '+Math.min(scrollY,innerHeight)*(i?.055:-.04)+'px')
 }
 addEventListener('scroll',update,{passive:true});update()
 const figure=find('#reader figure')
 const bar=figure?.querySelector('.bar')
 const steps=figure?.querySelector('.steps')
 if(bar&&steps){
  const controls=document.createElement('div')
  controls.className='scenario-controls'
  controls.style.justifyContent='flex-end'
  controls.append(bar)
  figure.prepend(controls)
  const refresh=()=>{controls.hidden=steps.querySelectorAll('button').length<2}
  new MutationObserver(refresh).observe(steps,{childList:true})
  refresh()
 }
}
all('#case .chapter:not([hidden])>h2,.projects>h2').forEach((el,i)=>{
 const n=document.createElement('span');n.className='folio';n.ariaHidden='true';n.textContent=String(i+1).padStart(2,'0')+' /';el.prepend(n)
})
if(motion) all('.chapter>h2,.about article>div').forEach(e=>titleObserver.observe(e))
})()
