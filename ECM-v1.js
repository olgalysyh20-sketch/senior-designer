(()=>{
const find=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const page='ECM'
const shots={ECM:['ecm/2-2.png'],Cloud:['Cloud1.webp','Cloud0.webp'],VKS:['VKS1.png','VKS0.png'],Store:['store/app-detail.png','store/collection.png'],Assistant:['assistant/3.png','assistant/4.png'],Landing:['landing/3.png','landing/4.png'],System:['system/0.png','system/4.png']}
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
 if(page!=='VKS'&&page!=='ECM')picture(cover,shots[page][1],'float-shot back')
 if(page!=='VKS'&&page!=='ECM')picture(cover,shots[page][0],'float-shot')
 const nav=find('.contents')
 if(!nav.querySelector('[href="#catalog"]'))nav.querySelector('[href="#intro"]').insertAdjacentHTML('afterend','<a href="#catalog">Сценарии</a>')
 function update(){
  if(motion)cover.querySelectorAll('.float-shot').forEach((el,i)=>el.style.translate='0 '+Math.min(scrollY,innerHeight)*(i?.055:-.04)+'px')
 }
 addEventListener('scroll',update,{passive:true});update()
 const figure=find('#reader figure'),btn=document.createElement('button')
 btn.className='play-demo';btn.type='button'
 figure.prepend(btn)
 let timer
 const mask=document.createElement('span'),label=document.createElement('span')
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
 icon.setAttribute('viewBox','0 0 16 16')
 icon.setAttribute('aria-hidden','true')
 mask.append(label);btn.append(icon,mask)
 function setPlaying(playing){
  const text=playing?'Остановить показ':'Смотреть видео сценария'
  icon.innerHTML=playing?'<rect x="2" y="2" width="12" height="12" rx="2"/>':'<path d="M3 2.5Q3 1 4.4 1.8L14 7.2Q15.3 8 14 8.8L4.4 14.2Q3 15 3 13.5Z"/>'
  btn.setAttribute('aria-pressed',String(playing))
  btn.setAttribute('aria-label',text)
  label.dataset.copy=label.textContent=text
 }
 // Coordinates in percent of the original frame. For comparisons use the actual next tab.
 const targets={
 ECM:{1:[[8,24],[13,32],[14,45],[55,41]],2:[[9,18],[15,33],null,[55,41]],3:[[11,17]],4:[[96,36],[85,39]],5:[null,null],6:[[80,54],[80,54]],7:[[80,54],[80,54],[80,54]],8:[[10,36]],9:[[9,26]],10:[[9,26],[9,26]],11:[[29,31],[10,26]],12:[[19,31],[19,31],[10,26]],13:[[7,31],[7,31],[10,26]],14:[[33,20],[53,25],[48,31]],15:[[68,71]],16:[[10,31],null,null],17:[[97,19],[96,3]]},
 Cloud:{
  1:[[73,4.5],[74,12],[88.5,4.5]],2:[[46,34],null,[44,47],null,[43,42],[61,69],[65,84]],
  3:[[46,21],[88,18]],4:[[94,32],[77,47],[81,41]],5:[[77,47],[82,25]],6:[[82,25],[80,25]],
  7:[[94,34],[89,42]],8:[[94,34],[93,36],null],9:[[82,25],[81,31]],10:[[81,31],[59,51]],
  11:[[80,39],[62,52],[61,72]],12:[[61,68],[57,53],[60,70]],13:[[43,49],[60,48],[60,70]],14:[[60,51],null],15:[[66,40]],
  16:[[94,94],[93,49],[85,65]],17:[[62,52],[57,57]],18:[[60,65],[85,65],null],19:[[89,65]],
  20:[[10,11],[29,19]],21:[[72,37]],22:[[72,42],null],23:[[24,26],[28,34]],24:[[38,21],[45,48],[60,76]],25:[[74,76],[59,56]],
  26:[[25,28]],27:[[86,27],[60,57]],28:[[29,34],null,[94,19]],29:[[18,48],[30,42]],30:[[93,19],[9,36],[9,42]],
  31:[[72,30]],32:[[73,38],[42,50],[62,65],[93,19]],33:[[15,71],[44,50],null],34:[[10,50],[62,65]],35:[[10,50]],
  36:[[8,48],[28,25],[24,27]],37:[[24,28],[35,27],[94,31]],38:[[24,28],[38,20]],39:[[76,60],[47,51]],
  40:[[82,44],[82,32],[83,62],null],41:[[71,33],[43,45],[60,69]],42:[[52,5],[54,6],[94,6]],
  43:[[73,49],[92,5]],44:[[52,94],[42,94]],45:[[49,92],[50,93]],46:[[56,94]],
  47:[[85,21],[80,72],null],48:[[41,9],[45,31]],49:[[22,32],null],50:[[88,5],[57,26]],51:[[94,32]],
  52:[[9,8],[42,94]],53:[[26,79],null,[44,16]],54:[[88,61],null,[84,51]],55:[[44,94],[37,32],[46,94]],
  56:[[35,17],null],57:[[53,62],null],58:[[90,17],[72,94],[78,17],null],
  59:[[86,7],[37,7],null,[43,7]],60:[[46,25],null,null,null],61:[[52,20],null,[54,88],[46,91],null]
 },
 VKS:{1:[[36,82],[35,86]],2:[[11,10],[60,68]],4:[[45,65],null,[47,80]],5:[[47,68],[47,68],null],
  6:[null,[91,9]],9:[[55,94],[54,94]],10:[[53,94],[52,94],null],11:[[3,94],[96,94]],14:[[60,82],[59,81]],15:[[58,82],null]},
 Store:{1:[[51,4],[54,4],[51,15]],2:[[35,4],[22,22],[36,44]],3:[[82,42],[45,36]],4:[[47,4]],5:[[23,34],null],6:[[55,14],[62,59]],7:[[36,26],[62,57],null],8:[[45,43],null,null],13:[null,[46,12],[50,5]]},
 Assistant:{2:[[95,44]],3:[null,[91,6]],4:[[58,58]],5:[[94,19],[85,36]],6:[[26,12]],7:[[51,73]],8:[[93,14]],10:[[26,26]],11:[[24,14]],12:[[22,51]]}
 }[page]||{}
 const cue=document.createElement('div')
 cue.className='demo-cue'
 cue.setAttribute('aria-hidden','true')
 cue.innerHTML='<svg viewBox="0 0 24 28" width="22" height="26"><path d="M2 2L21 16L12 17L8 25Z" stroke="white" stroke-width="1.7" stroke-linejoin="round" fill="#002b76"/></svg>'
 document.body.append(cue)
 let frameId,point,nextTab,began
 const duration=2600/1.5
 function stop(){
  clearInterval(timer);timer=null;cancelAnimationFrame(frameId);cue.hidden=true;setPlaying(false)
 }
 stop()
 const steps=()=>all('#reader .steps button')
 function refresh(){
  const bar=figure.querySelector('.bar')
  if(!bar)return
  let controls=figure.querySelector('.scenario-controls')
  if(!controls){
   controls=document.createElement('div')
   controls.className='scenario-controls'
   figure.prepend(controls)
   controls.append(btn,bar)
  }
  controls.hidden=steps().length<2
  btn.hidden=controls.hidden
 }
 new MutationObserver(refresh).observe(figure,{childList:true,subtree:true})
 refresh()
 function animate(now){
  if(!timer||document.hidden||!nextTab.isConnected)return stop()
  const t=Math.max(0,(now-began)/duration)
  const img=figure.querySelector('img')
  const box=img.getBoundingClientRect()
  const viewport=img.closest('.viewport')?.getBoundingClientRect()
  let x=box.left+box.width*(point?.[0]||0)/100,y=box.top+box.height*(point?.[1]||0)/100
  if(!point||y<85||y>innerHeight-12||x<0||x>innerWidth||viewport?.height&&(y<viewport.top||y>viewport.bottom)){
   const r=(nextTab.clientWidth ? nextTab : figure.querySelector('.bar button:last-child')).getBoundingClientRect()
   x=r.left+r.width/2;y=r.top+r.height*.66
  }
  const drift=motion?Math.pow(1-Math.min(1,t/.65),3):0
  cue.style.transform='translate3d('+(x-52*drift)+'px,'+(y+40*drift)+'px,0)'
  cue.style.opacity=String(Math.max(0,Math.min(1,t*8,(1-t)*9)))
  cue.classList.toggle('tap',t>.67)
  frameId=requestAnimationFrame(animate)
 }
 btn.onclick=()=>{
  if(timer)return stop()
  const scenario=all('#directory .cards a').findIndex(a=>a.classList.contains('active'))+1
  let idx=0
  function play(){
   const tabs=steps()
   if(!tabs[idx]||document.hidden)return stop()
   tabs[idx].click()
   nextTab=steps()[idx+1]
   if(!nextTab)return stop()
   point=targets[scenario]?.[idx]
   idx++
   began=performance.now()
   cue.hidden=false
   cue.classList.remove('tap')
  }
  setPlaying(true)
  const top=btn.getBoundingClientRect().top
  if(top>innerHeight*.28||top<82)window.scrollBy({top:top-148,behavior:motion?"smooth":"instant"})
  timer=setInterval(play,duration)
  play()
  if(timer)frameId=requestAnimationFrame(animate)
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 figure.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Escape'].includes(e.key))stop()})
 document.addEventListener('click',e=>{if(e.isTrusted&&!btn.contains(e.target))stop()},true)
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(figure)
}
all('#case .chapter:not([hidden])>h2,.projects>h2').forEach((el,i)=>{
 const n=document.createElement('span');n.className='folio';n.ariaHidden='true';n.textContent=String(i+1).padStart(2,'0')+' /';el.prepend(n)
})
if(motion) all('.chapter>h2,.about article>div').forEach(e=>titleObserver.observe(e))
})()

;(()=>{
const root=document.getElementById('intro').shadowRoot,nav=root.querySelector('nav'),btn=root.querySelector('.toggle')
function show(open){nav.classList.toggle('open',open);btn.setAttribute('aria-expanded',String(open))}
btn.onclick=()=>show(!nav.classList.contains('open'))
nav.onclick=()=>show(false)
root.addEventListener('keydown',e=>{if(e.key==='Escape'){show(false);btn.focus()}})
})()
