(()=>{
 const root=menuRoot, nav=menuNav, logo=nav.querySelector('.home'), links=nav.querySelector('.menu-links')
 const small=matchMedia('(max-width:1020px)'),motion=matchMedia('(prefers-reduced-motion:no-preference)')
 const style=document.createElement('link')
 style.rel='stylesheet';style.href='signature-nav.css?v=touch28';root.append(style)
 if(location.pathname.endsWith('/signature-preview.html'))logo.href='signature-preview.html'
 const iconOnly=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:500px)')
 function menuLabel(){
  const label=document.documentElement.lang==='en'?'Menu':'Меню'
  menuButton.textContent=iconOnly.matches?'':label
  menuButton.setAttribute('aria-label',label)
 }
 menuLabel()
 iconOnly.addEventListener('change',menuLabel)
 new MutationObserver(menuLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
 const items=[...links.querySelectorAll('a')]
 const make=(tag,cls,parent)=>{const el=document.createElement(tag);el.className=cls;parent.append(el);return el}
 const group=make('div','cluster',links),tools=make('div','tools',links)
 group.append(...items.slice(0,4));tools.append(...items.slice(4))
 const svg=d=>'<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
 const down=svg('M10 2v16M4 12l6 6 6-6')
 items[5].textContent='Резюме';items[5].ariaLabel='Скачать резюме';items[5].insertAdjacentHTML('beforeend',down)
 const ink=make('i','indicator',nav)
 const ease='cubic-bezier(.22,1,.36,1)'
 function locate(el=links.querySelector('[aria-current]')){
  ink.style.opacity=el?'1':'0'
  if(!el)return
  ink.style.width=el.offsetWidth*.44+'px'
  ink.style.transform='translateX('+el.offsetLeft+'px)'
 }
 items.forEach((a,i)=>{
  if(motion.matches&&!small.matches&&location.hash!=='#projects')a.animate([{opacity:0,clipPath:'inset(0 0 100%)',transform:'translateY(12px)'},{opacity:1,clipPath:'inset(0)',transform:'none'}],{duration:570,delay:80+i*55,easing:ease,fill:'backwards'})
  a.onpointerenter=a.onfocus=()=>locate(a)
  a.onpointermove=e=>{
   if(!motion.matches||e.pointerType!=='mouse')return
   const r=a.getBoundingClientRect()
   a.style.translate=((e.clientX-r.left)/r.width-.5)*8+'px '+((e.clientY-r.top)/r.height-.5)*6+'px'
  }
  a.onpointerleave=a.onblur=()=>{a.style.translate='';locate()}
 })
 new MutationObserver(()=>locate()).observe(links,{attributes:true,subtree:true,attributeFilter:['aria-current']})
 function projectMenu(){
  const trigger=items[1],panel=make('div','project-links',group)
  trigger.after(panel)
  panel.hidden=true
  panel.id='project-links'
  const css=make('style','',root)
  css.textContent=`
   nav .project-links:not([hidden]){position:absolute;display:grid;z-index:9;top:calc(50% + 15px);max-height:calc(100dvh - 90px);overflow:auto;overscroll-behavior:contain;background:#fff;color:#0a2145;border-radius:12px;box-shadow:0 8px 32px #051c4326;padding:8px;min-width:245px}
   :host-context([data-theme=dark]) .project-links:not([hidden]),nav .project-links.night:not([hidden]){background:#122842;color:#edf4ff}
   nav .menu-links .project-links a{box-sizing:border-box;width:100%;padding:9px 14px;border-radius:6px;font-size:14px}
   nav .menu-links .project-links a:is(:hover,:focus-visible,[aria-current]){background:#7aabfa30!important}
  `
  let timer
  function close(){clearTimeout(timer);panel.hidden=true;trigger.setAttribute('aria-expanded','false')}
  function open(){
   if(small.matches)return
   clearTimeout(timer)
   panel.classList.toggle('night',document.documentElement.dataset.theme==='dark')
   panel.style.left=trigger.offsetLeft-22+'px'
   panel.hidden=false
   trigger.setAttribute('aria-expanded','true')
  }
  function render(){
   const en=document.documentElement.lang==='en'
   panel.replaceChildren()
   for(const [page,ru,label] of [['index', 'Все проекты','All projects'],...portfolioProjects]){
    const a=make('a','',panel)
    a.href=page+'.html'+(page==='index'?'#projects':'')
    a.textContent=en?label:ru
    if(page+'.html'===currentPage&&page!=='index')a.setAttribute('aria-current','page')
    a.onclick=close
   }
   const creative=make('a','',panel)
   creative.href='https://www.behance.net/jewel993e3ea'
   creative.target='_blank'
   creative.rel='noopener'
   creative.textContent=en?'Creative work':'Творческие работы'
   creative.onclick=close
   close()
  }
  render()
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang','data-theme']})
  trigger.setAttribute('aria-controls',panel.id)
  trigger.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')open()})
  panel.onpointerenter=()=>clearTimeout(timer)
  for(const el of [trigger,panel])el.addEventListener('pointerleave',()=>{timer=setTimeout(close,180)})
  trigger.addEventListener('click',e=>{if(!small.matches&&!e.ctrlKey&&!e.metaKey){e.preventDefault();open()}})
  trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'&&!small.matches){e.preventDefault();open();panel.firstChild.focus()}})
  root.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){close();trigger.focus()}})
  document.addEventListener('pointerdown',e=>{if(!e.composedPath().includes(panel)&&!e.composedPath().includes(trigger))close()})
  root.addEventListener('focusin',e=>{if(e.target!==trigger&&!panel.contains(e.target))close()})
  window.addEventListener('resize',close)
 }
 projectMenu()
 const navObserver=new ResizeObserver(()=>locate())
 navObserver.observe(nav)
 navObserver.observe(group)
 function compact(){nav.classList.toggle('compact',scrollY>45)}
 addEventListener('scroll',compact,{passive:true});compact()
 style.onload=()=>{locate();if(typeof sizeRibbon==="function")sizeRibbon();measureSky()}
 const panel=make('dialog','drawer',root)
 panel.id='mobile-nav';panel.ariaLabel='Навигация';menuButton.setAttribute('aria-controls',panel.id)
 panel.innerHTML='<div class="cap"><button autofocus>Закрыть '+svg('M3 3l14 14M17 3 3 17')+'</button></div><div class="list"></div><div class="showcase" aria-hidden="true"><figure><img class="idcard" alt="" src="assets/head-of-design.png"></figure><figure><img src="assets/cloud-adaptives/0.png" alt=""><img class="mini" src="assets/vks/81.png" alt=""></figure><figure><div class="route"><b>Бриф</b>→<b>Макет</b>→<b>Ревью</b></div></figure><figure><div class="sheet">Проектирование<i></i><i></i><i></i></div><div class="sheet">Гипотезы<i></i><i></i><i></i></div></figure></div><div class="tabs"></div><div class="bottom"><span></span><a download>Скачать резюме '+down+'</a></div>'
 const template=document.createElement('template')
 template.innerHTML=`<svg class="pass" viewBox="-56 -424 964 2096" role="img" aria-label="Olga Lysykh, Product Design Lead, Moscow, UX/UI">
<defs>
  <clipPath id="badge-outline">
    <path clip-rule="evenodd" d="M365 280H484L486 349C522 357 506 427 457 447L451 455L454 466L485 598H705Q742 598 742 636V1611Q742 1649 705 1649H147Q109 1649 109 1611V636Q109 598 147 598H367L381 546L363 547C345 546 346 523 359 520L388 515L401 468L398 454L393 447C348 429 323 362 364 347Z
    M365 367L367 375H485L487 368Q495 401 459 426L444 423V417Q426 405 407 416V424L393 428Q359 407 365 367Z
    M391 598Q402 536 427 536Q452 533 466 598Z
    M235 636H284A14 14 0 0 1 284 664H235A14 14 0 0 1 235 636Z
    M569 636H616A14 14 0 0 1 616 664H569A14 14 0 0 1 569 636Z
    M376 637C400 666 450 667 474 636Q490 635 490 651Q490 666 474 666H378C359 666 357 638 376 637Z"/>
  </clipPath>
  <image id="badge-art" href="assets/head-of-design.png" width="851" height="1848"/>
  <pattern id="ribbon-weave" width="119" height="60" patternUnits="userSpaceOnUse" x="365" y="280" viewBox="0 0 119 60">
    <svg width="119" height="30" viewBox="365 280 119 30" overflow="hidden"><use href="#badge-art"/></svg>
    <svg width="119" height="30" viewBox="365 280 119 30" overflow="hidden" transform="translate(0 60) scale(1 -1)"><use href="#badge-art"/></svg>
  </pattern>
</defs>
<path d="M365 -2200H484V282H365Z" fill="url(#ribbon-weave)" pointer-events="none"/>
<g>
  <use href="#badge-art" clip-path="url(#badge-outline)" pointer-events="visiblePainted"/>
  <g pointer-events="none">
    <path d="M176 1316H681V1378Q681 1394 665 1394H192Q176 1394 176 1378Z" fill="#111"/>
    <text x="428.5" y="1368" text-anchor="middle" fill="white" style="font:700 39px Arial,sans-serif;letter-spacing:0" textLength="460" lengthAdjust="spacingAndGlyphs">PRODUCT DESIGN LEAD</text> 
    <svg x="163" y="1410" width="523" height="184" viewBox="163 1404 523 16" preserveAspectRatio="none" overflow="hidden" aria-hidden="true"><use href="#badge-art"/></svg>
    <g lang="en" fill="#111" style="font:400 33px Arial,sans-serif;letter-spacing:0">
      <text x="178" y="1464">NAME</text><text x="362" y="1464" font-weight="700">OLGA LYSYKH</text>
      <text x="178" y="1520">CITY</text><text x="362" y="1520" font-weight="700">MOSCOW</text>
      <text x="178" y="1576">PROFILE</text><text x="362" y="1576" font-weight="700">UX/UI</text>
    </g>
  </g>
</g>
</svg>`
 const pass=template.content.firstElementChild
 pass.setAttribute('class','idcard')
 pass.setAttribute('viewBox','0 170 850 1560')
 panel.querySelector('.idcard').replaceWith(pass)
 const brand=logo.cloneNode(true)
 brand.onclick=e=>{e.preventDefault();close(()=>logo.click())}
 panel.querySelector('.cap').prepend(brand)
 const list=panel.querySelector('.list'),pics=[...panel.querySelectorAll('figure')],tabs=panel.querySelector('.tabs')
 const names=items.map(a=>a.ariaLabel||a.textContent)
 const resume=panel.querySelector('.bottom a');resume.href=items[5].href
 let pos=0,timer,closing=false,previousOverflow
 function preview(i){
  pos=i
  pics.forEach((pic,k)=>{pic.classList.toggle('active',k===i);tabs.children[k].setAttribute('aria-pressed',String(i===k))})
  panel.querySelector('.bottom span').textContent=names[i]
 }
 pics.forEach((pic,i)=>{
  const btn=make('button','',tabs);btn.ariaLabel='Превью — '+names[i]
  btn.onclick=()=>{clearInterval(timer);preview(i)}
 })
 function close(after){
  if(closing||!panel.open)return
  closing=true;clearInterval(timer)
  const finish=()=>{
   panel.close();list.getAnimations({subtree:true}).forEach(a=>a.cancel());document.documentElement.style.overflow=previousOverflow;closing=false
   menuButton.setAttribute('aria-expanded','false')
   if(after)after()
  }
  if(!motion.matches)return finish()
  ;[...list.children].reverse().forEach((row,i)=>row.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-12px)'}],{duration:150,delay:i*21,fill:'forwards'}))
  panel.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 100% 0)'}],{duration:330,easing:'ease-in'}).onfinish=finish
 }
 items.slice(0,5).forEach((a,i)=>{
  const link=make('a','',list);link.href=a.getAttribute('href');link.textContent=names[i]
  if(i===4){
   const route=()=>link.href=iconOnly.matches?'contacts.html':a.getAttribute('href')
   route()
   iconOnly.addEventListener('change',route)
  }
  if(i<4)link.onfocus=link.onpointerenter=()=>{clearInterval(timer);preview(i)}
  link.onclick=e=>{
   if(e.metaKey||e.ctrlKey)return
   if(i===4&&iconOnly.matches){
    if(location.pathname.endsWith('/contacts.html'))e.preventDefault()
    close()
    return
   }
   e.preventDefault()
   close(()=>{if(i===1||i===4)a.click();else location.assign(a.href)})
  }
 })
 resume.onclick=()=>close()
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.querySelector('.cap button').onclick=()=>close()
 menuButton.onclick=()=>{
  if(panel.open)return
  previousOverflow=document.documentElement.style.overflow
  document.documentElement.style.overflow='hidden';panel.showModal()
  menuButton.setAttribute('aria-expanded','true');preview(0)
  if(!motion.matches)return
  panel.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],{duration:470,easing:ease})
  ;[...list.children,panel.querySelector('.showcase'),tabs].forEach((row,i)=>row.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:470,delay:110+i*54,easing:ease,fill:'backwards'}))
  if(!iconOnly.matches)timer=setInterval(()=>preview((pos+1)%4),3200)
 }
 small.onchange=()=>{if(!small.matches)close()}
})()

;(()=>{
 const key='portfolio-language'
 const button=document.createElement('button')
 button.className='language'
 button.type='button'
 const styles=document.createElement('style')
 styles.textContent=`
 nav button.language{display:inline-flex;justify-content:center;align-items:center;color:inherit;font:inherit;font-weight:600;letter-spacing:.03em;min-width:40px;height:44px;background:transparent;border:0;padding:0;cursor:pointer}
 nav button.language:hover{text-decoration:underline;text-underline-offset:5px}
 @media(max-width:1020px){nav button.language{margin-left:auto;margin-right:12px;font-size:13px}}
 `
 menuRoot.append(styles)
 function place(){
  if(small.matches)menuNav.insertBefore(button,menuButton)
  else menuNav.querySelector('.tools').append(button)
 }
 const small=matchMedia('(max-width:1020px)')
 place()
 small.addEventListener('change',place)
 const attrs=['aria-label','alt','placeholder','title','data-copy','aria-description','aria-valuetext']
 const originals=new WeakMap()
 const roots=new Set()
 let english=false,loading
 function label(){
  button.textContent=english?'RU':'EN'
  button.lang=english?'ru':'en'
  button.title=english?'Переключить на русский':'Switch to English'
  button.setAttribute('aria-label',button.title)
 }
 // Keep function words with the next word, including runs such as “и в команде”.
 const joinWord=/(?<=^|[\s(«“„"'—–])(?:а|и|но|да|или|либо|что|чтобы|как|если|когда|пока|хотя|зато|ведь|тоже|также|будто|словно|чем|поскольку|в|во|к|ко|с|со|о|об|обо|у|на|по|из|от|до|за|без|безо|для|при|про|под|подо|над|надо|перед|передо|после|между|через|из-за|из-под|вместо|около|вокруг|кроме|среди|вне|внутри|ради|помимо|вдоль|мимо|вопреки|благодаря|согласно|насчёт|сквозь|спустя|путём|and|or|but|nor|if|so|yet|as|when|while|than|that|because|though|unless|until|at|by|for|from|in|into|of|on|to|with|without|about|after|before|between|through|over|under|via|across|around|within|against|during|a|an|the) +(?=[^\s,.:;!?—–→↑↗])/giu
 function typeset(node,value){
  if(!node.parentElement||node.parentElement.closest('svg,script,style,pre,code,textarea,[contenteditable]'))return value
  const next=node.nextSibling
  const tail=next?.matches?.('strong,b,i,em,a,span,small,mark')&&next.textContent.trim()?'x':''
  const result=(value+tail).replace(joinWord,word=>word.trimEnd()+' ')
  return tail?result.slice(0,-1):result
 }
 function localize(el,attr){
  let value=attr?el.getAttribute(attr):el.data
  if(!value)return
  const saved=originals.get(el)?.[attr]
  if(saved&&saved.output===value){
   if(english)return
   if(attr)el.setAttribute(attr,saved.input)
   else el.data=saved.input
   return
  }
  if(!attr){
   value=typeset(el,value)
   if(el.data!==value)el.data=value
  }
  if(!english||!/[а-яё]/i.test(value))return
  const source=value.trim().replace(/\s+/g,' ')
  const dict=window.portfolioEnglish
  const target=attr?el:el.parentElement
  const gallery=window.galleryEnglish && target?.closest('.ds-library,.ds-popup')
  let text=target?.id==='creative-title'?'Creative work':
   target?.id==='creative-description'?'Illustration, graphic design and web design on Behance.':
   (gallery && window.galleryEnglish[source]) || dict[source]
  // BPMN splits words across tspans. Translate each label as a whole.
  if(!attr && el.parentElement?.localName==='tspan'){
   const parts=[...el.parentElement.parentElement.querySelectorAll('tspan')]
   const label=parts.map(part=>{
    const old=originals.get(part.firstChild)?.['']
    return (old?.output===part.textContent ? old.input : part.textContent).trim()
   }).join('|')
   text=window.portfolioDiagramEnglish?.[label]?.split('|')[parts.indexOf(el.parentElement)] || text
  }
  if(!text){
   const count=source.match(/^(\d+) из (\d+)$/)
   const link=source.match(/^(Адаптивы|К сценарию) · (.+) →$/)
   if(count)text=count[1]+' of '+count[2]
   else if(link&&dict[link[2]])text=(link[1]==='Адаптивы'?'Screen sizes':'Workflow')+' · '+dict[link[2]]+' →'
   else if(source.startsWith('Увеличить макет. '))text='Enlarge design. '+(dict[source.slice('Увеличить макет. '.length)]||source.slice('Увеличить макет. '.length))
   else if(source.startsWith('Открыть на схеме — '))text='Show on diagram — '+source.split(' — ').slice(1).join(' — ')
   else if(source.endsWith(' · Статьи — Ольга Лысых'))text=source.split(' · ')[0]+' · Articles — Olga Lysykh'
  }
  if(!text||text===source)return
  const output=value.replace(value.trim(),()=>attr?text:typeset(el,text))
  const map=originals.get(el)||{}
  map[attr]={input:value,output}
  originals.set(el,map)
  if(attr)el.setAttribute(attr,output)
  else el.data=output
 }
 function walk(node){
  if(node.nodeType===3){localize(node,'');return}
  if(node===button||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(node.nodeName))return
  if(node.nodeType===1){
   for(const name of attrs)if(node.hasAttribute(name))localize(node,name)
   if(node.shadowRoot){roots.add(node.shadowRoot);walk(node.shadowRoot)}
  }
  node.childNodes.forEach(walk)
 }
 const changes=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='attributes'){if(r.target!==button)localize(r.target,r.attributeName)}
   else if(r.type==='characterData'){if(!r.target.parentElement?.matches('script,style'))localize(r.target,'')}
   else if(!r.target.matches?.('style,script'))r.addedNodes.forEach(walk)
  }
 })
 function apply(en){
  changes.disconnect()
  english=en
  for(const link of menuRoot.querySelectorAll('a.resume, #mobile-nav .bottom a[download]')){
   link.href=en?'assets/Olga-Lysykh-EN.pdf':'assets/Olga-Lysykh.pdf'
  }
  document.documentElement.lang=en?'en':'ru'
  label()
  roots.clear()
  roots.add(document)
  walk(document)
  for(const root of roots)changes.observe(root,{childList:true,subtree:true,characterData:true,attributeFilter:attrs})
  try{localStorage.setItem(key,en?'en':'ru')}catch{}
  requestAnimationFrame(()=>{measureSky()})
 }
 async function switchTo(en){
  if(en&&!window.portfolioEnglish){
   button.disabled=true
   try{
    loading??=new Promise((resolve,reject)=>{
     const script=document.createElement('script')
     script.src=/\/(Cloud|VKS|Store|ECM|Recruitment|Onboarding|LimOn)\.html$/.test(location.pathname)?'english.js?v=flow70':location.pathname.endsWith('/Landing.html')?'english.js?v=landing92':location.pathname.endsWith('/Assistant.html')?'english.js?v=access95':location.pathname.endsWith('/Recruitment.html')?'english.js?v=rec65':location.pathname.endsWith('/LimOn.html')?'english.js?v=limon64':location.pathname.endsWith('/ECM.html')?'english.js?v=ecm63':location.pathname.endsWith('/Store.html')?'english.js?v=store61':'english.js?v=ops79'
     script.onload=resolve
     script.onerror=reject
     document.head.append(script)
    })
    await loading
   }catch{loading=null;button.title='Could not load English. Try again.';return}
   finally{button.disabled=false}
  }
  apply(en)
 }
 label()
 button.onclick=()=>{
  const url=new URL(location.href)
  if(url.searchParams.has('lang')){
   url.searchParams.delete('lang')
   history.replaceState(history.state,'',url)
  }
  switchTo(!english)
 }
 function syncLanguage(){
  try{const en=localStorage.getItem(key)==='en';if(en!==english)switchTo(en)}catch{}
 }
 const requested=new URLSearchParams(location.search).get('lang')
 if(requested==='en'||requested==='ru')switchTo(requested==='en')
 else {
  let en=false
  try{en=localStorage.getItem(key)==='en'}catch{}
  switchTo(en)
 }
 window.addEventListener('pageshow',e=>{if(e.persisted)syncLanguage()})
})()

;(()=>{
 const html=document.documentElement
 const toggle=document.createElement('button')
 toggle.className='theme-switch'
 toggle.type='button'
 toggle.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.9 14.1A9.2 9.2 0 1 1 9.9 3.1A8 8 0 0 0 20.9 14.1Z"/><g><circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>'
 const css=document.createElement('style')
 css.textContent=`
 nav button.theme-switch{display:grid;place-items:center;cursor:pointer;background:none;border:0;padding:0;width:42px;height:42px;border-radius:50%;color:inherit;flex:none;margin-inline:-9px}
 nav button.theme-switch:hover{background:#83acfa30}
 .theme-switch svg>g,.theme-switch[aria-pressed=true] svg>path{opacity:0}
 .theme-switch[aria-pressed=true] svg>g{opacity:1}
 @media(prefers-reduced-motion:no-preference){.theme-switch svg,.theme-switch svg>*{transition:transform .35s,opacity .22s}.theme-switch[aria-pressed=true] svg{transform:rotate(90deg)}}
 nav.night.on-light,nav.night{color:white!important}
 nav.night::before{background:#081323!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
 dialog.night{background:var(--twilight)}
 @media(max-width:1020px){nav button.theme-switch{margin:0 0 0 auto}nav button.language{margin-left:0;margin-right:8px}}
 @media(min-width:1021px) and (max-width:1230px){nav .tools{gap:14px}nav .cluster{gap:17px}}
 `
 menuRoot.append(css)
 const compact=matchMedia('(max-width:1020px)')
 function place(){menuNav.querySelector('.language').before(toggle)}
 place();compact.addEventListener('change',place)
 const cover=document.querySelector('#intro')?.shadowRoot
 if(cover){
  const skin=document.createElement('style')
  skin.textContent=':host([data-night]) .stage{background:var(--twilight)!important}:host([data-night]){background:var(--night)!important}:host([data-night]) .stage .cta{background:#1856b5!important;color:#fff!important;-webkit-text-fill-color:white!important}'
  cover.append(skin)
 }
 function update(){
  const dark=html.dataset.theme==='dark'
  toggle.title=toggle.ariaLabel=html.lang==='en'?'Dark mode':'Тёмная тема'
  toggle.setAttribute('aria-pressed',String(dark))
  menuNav.classList.toggle('night',dark)
  menuRoot.querySelector('dialog')?.classList.toggle('night',dark)
  cover?.host.toggleAttribute('data-night',dark)
 }
 function set(value){html.dataset.theme=value==='dark'?'dark':'light';update()}
 toggle.onclick=()=>{set(html.dataset.theme==='dark'?'light':'dark');try{localStorage.setItem('portfolio-theme',html.dataset.theme)}catch{}}
 new MutationObserver(update).observe(html,{attributes:true,attributeFilter:['lang']})
 addEventListener('storage',e=>{if(e.key==='portfolio-theme')set(e.newValue)})
 addEventListener('pageshow',()=>{try{set(localStorage.getItem('portfolio-theme'))}catch{}})
 update()
})()

// Keep mobile Figma previews in the browser, including links inside shadow roots.
document.addEventListener('click',event=>{
  if(!matchMedia('(pointer:coarse),(max-width:760px)').matches || event.metaKey || event.ctrlKey)return;
  const link=event.composedPath().find(node=>node instanceof HTMLAnchorElement);
  if(!link || link.closest('dialog')?.querySelector('iframe[title=Figma]') || !/^https:\/\/www\.figma\.com\/(design|proto|file)\//.test(link.href))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const url=new URL(link.href);
  url.hostname='embed.figma.com';
  url.pathname=url.pathname.replace(/^\/file\//,'/design/').replace(/\/$/,'/Portfolio');
  url.searchParams.set('embed-host','share');
  const viewer=document.createElement('dialog');
  const en=document.documentElement.lang==='en';
  viewer.style.cssText='position:fixed;inset:0;margin:0;padding:0;width:100%;height:100dvh;max-width:none;max-height:none;border:0;background:#081323;color:white;display:flex;flex-direction:column';
  viewer.innerHTML='<header style="display:flex;align-items:center;justify-content:space-between;padding:12px 16px;font:500 14px Montserrat,sans-serif"><a style="background:transparent!important;color:white!important;box-shadow:none!important;border:0!important;padding:8px 0!important" target="_blank" rel="noopener"></a><button type="button" style="border:0;background:none;color:white;padding:10px;font:inherit"></button></header><iframe title="Figma" allowfullscreen style="width:100%;flex:1;min-height:0;border:0"></iframe>';
  const open=viewer.querySelector('a'),close=viewer.querySelector('button');
  open.href=link.href;
  open.textContent=en?'Open in Figma':'Открыть в Figma';
  close.textContent=en?'Close ×':'Закрыть ×';
  close.onclick=()=>viewer.close();
  viewer.onclose=()=>viewer.remove();
  document.body.append(viewer);
  viewer.showModal();
  close.focus();
  viewer.querySelector('iframe').src=url.href;
},true);
