(()=>{
 const icon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>'
 const dialog=document.createElement('dialog')
 dialog.className='flow-zoom'
 dialog.innerHTML='<header><button type="button">−</button><button type="button">+</button><button type="button">×</button></header><div tabindex="0"></div>'
 document.body.append(dialog)
 const area=dialog.querySelector('div'),[less,more,close]=dialog.querySelectorAll('button')
 const english=()=>document.documentElement.lang==='en'
 let width,limit
 function resize(factor){
  const before=width
  width=Math.min(limit,Math.max(area.clientWidth,width*factor))
  area.firstChild.style.width=width+'px'
  for(const [scroll,size] of [['scrollLeft','clientWidth'],['scrollTop','clientHeight']]){
   const mid=area[size]/2
   area[scroll]=(area[scroll]+mid)*width/before-mid
  }
  less.disabled=width<=area.clientWidth
  more.disabled=width>=limit
 }
 less.onclick=()=>resize(1/1.5)
 more.onclick=()=>resize(1.5)
 close.onclick=()=>dialog.close()
 dialog.onclose=()=>area.replaceChildren()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 let drag
 area.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button)return
  e.preventDefault()
  area.setPointerCapture(e.pointerId)
  drag=[e.clientX+area.scrollLeft,e.clientY+area.scrollTop]
 }
 area.onpointermove=e=>{if(drag)area.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)}
 area.onlostpointercapture=()=>drag=null
 for(const link of document.querySelectorAll('.flow-page .diagram,.flow-page .branch')){
  const btn=document.createElement('button')
  btn.type='button';btn.className='flow-lens';btn.innerHTML=icon+'<span>Увеличить схему</span>'
  if(!document.body.hasAttribute("data-inline-zoom")) link.nextElementSibling.prepend(btn)
  btn.onclick=()=>{
   const picture=link.firstElementChild.cloneNode(true)
   const svg=picture.tagName.toLowerCase()==='svg'
   limit=svg?picture.viewBox.baseVal.width:picture.naturalWidth||picture.width
   if(svg){
    const clip=picture.querySelector('clipPath')
    if(clip){clip.id+='-large';picture.querySelector('image').setAttribute('clip-path','url(#'+clip.id+')')}
   }
   const labels=english()?['Zoom out','Zoom in','Close']:['Уменьшить','Увеличить','Закрыть']
   ;[less,more,close].forEach((b,i)=>b.setAttribute('aria-label',labels[i]))
   dialog.setAttribute('aria-label',link.closest('article').querySelector('h3').textContent)
   area.append(picture);dialog.showModal()
   width=area.clientWidth
   limit=Math.max(limit,width*2)
   resize(Math.min(4,limit/width))
   area.scrollTo(0,0);area.focus()
  }
  link.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();btn.click()}}
  link.setAttribute('aria-haspopup','dialog')
 }
})()
