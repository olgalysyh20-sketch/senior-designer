(()=>{
 const root=document.getElementById('intro')?.shadowRoot || document
 const enabled=matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
 const touch=matchMedia('(hover:none) and (prefers-reduced-motion:no-preference)')
 const frames=[]
 for(const cover of root.querySelectorAll('.projects a.project, .v1 .screen')){
   const frame=cover.querySelector('.case-preview') || cover
   frames.push(frame)
   const axis=v=>Math.max(-1,Math.min(1,2*v-1))
   function clear(){frame.style.removeProperty('--dx');frame.style.removeProperty('--dy')}
   cover.addEventListener('pointermove',event=>{
     if(!enabled.matches || event.pointerType==='touch')return
     const rect=frame.getBoundingClientRect()
     frame.style.setProperty('--dx',axis((event.clientX-rect.left)/rect.width))
     frame.style.setProperty('--dy',axis((event.clientY-rect.top)/rect.height))
   })
   cover.addEventListener('pointerleave',clear)
   cover.addEventListener('pointercancel',clear)
   enabled.addEventListener('change',clear)
 }

 let pending=false
 function paint(){
   pending=false
   if(!touch.matches)return
   const height=window.innerHeight
   const bounds=frames.map(frame=>frame.getBoundingClientRect())
   bounds.forEach(({top,bottom,height:h},i)=>{
     if(!h || bottom < -60 || top > height+60)return
     const phase=(height-top-bottom)/(height+h)
     frames[i].style.setProperty('--travel',Math.max(-1,Math.min(1,phase)).toFixed(4))
   })
 }
 function schedule(){
   if(!pending && touch.matches){pending=true;requestAnimationFrame(paint)}
 }
 const sizes=new ResizeObserver(schedule)
 function sync(){
   if(touch.matches){
     frames.forEach(frame=>sizes.observe(frame))
     window.addEventListener('scroll',schedule,{passive:true})
     window.addEventListener('resize',schedule)
     schedule()
   }else{
     sizes.disconnect()
     window.removeEventListener('scroll',schedule)
     window.removeEventListener('resize',schedule)
     frames.forEach(frame=>frame.style.removeProperty('--travel'))
   }
 }
 touch.addEventListener('change',sync)
 sync()
})()
