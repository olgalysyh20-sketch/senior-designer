(()=>{
 const host=document.createElement('div');
 host.id='portfolio-top';
 document.body.append(host);
 const visibility=document.createElement('style');
 visibility.textContent=`
  body:has(.scenario-select[aria-expanded="true"],.chapter-picker[aria-expanded="true"]) #portfolio-top,
  #portfolio-top[hidden]{display:none}
  @supports selector(select:open){
   body:has(select:open) #portfolio-top{display:none}
  }
 `;
 document.head.append(visibility);
 // The projects menu lives inside a separate shadow tree.
 function watchProjects(){
  const trigger=document.querySelector('portfolio-menu')?.shadowRoot?.querySelector('[aria-controls="project-links"]');
  if(!trigger)return;
  const update=()=>{host.hidden=trigger.getAttribute('aria-expanded')==='true'};
  new MutationObserver(update).observe(trigger,{attributes:true,attributeFilter:['aria-expanded']});
  update();
 }
 if(document.readyState==='complete')watchProjects();
 else addEventListener('DOMContentLoaded',watchProjects,{once:true});
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{position:fixed;bottom:32px;right:32px;z-index:500;pointer-events:none}
 button{display:grid;place-items:center;position:relative;width:48px;height:48px;border-radius:50%;border:0;padding:0;background:var(--top-bg,#ffffffbb);backdrop-filter:blur(14px);color:var(--top-fg,#082d75);cursor:pointer;opacity:0;visibility:hidden;transform:translateY(12px);transition:scale .18s,opacity .28s,visibility .28s,transform .28s,box-shadow .3s,color .2s}
 button.show{visibility:visible;pointer-events:auto;opacity:1;transform:translate(var(--x,0px),var(--y,0px))}
 button:before,.ring{position:absolute;inset:0;border-radius:50%}
 button:before{content:'';background:#0b419c;transform:scale(0);transition:transform .28s}
 span{height:24px;overflow:hidden;position:relative}
 span svg{display:block;transition:translate .24s}
 button:is(.near,:active,:focus-visible){color:white;box-shadow:0 6px 26px #145be64d}
 button:is(.near,:active,:focus-visible):before{transform:scale(1)}
 button:is(.near,:active) span svg{animation:fly .44s ease both}
 button:active{scale:.91}
 @keyframes fly{45%{transform:translateY(-110%)}46%{transform:translateY(110%)}100%{transform:none}}
 @media(max-width:700px){:host{bottom:max(16px,env(safe-area-inset-bottom));right:16px}}
 @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
 </style><button aria-label="Наверх"><svg class="ring" width="48" height="48" fill="none" style="stroke:var(--top-ring,#10469f)" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" opacity=".32"/><circle cx="24" cy="24" r="23" stroke-width="1.8" pathLength="1" stroke-dasharray="1" transform="rotate(-90 24 24)"/></svg><span><svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21V3M4 11L12 3L20 11"/></svg></span></button>`;
 const footer=document.querySelector('portfolio-footer')?.shadowRoot?.querySelector('footer') || document.querySelector('footer');
 const btn=root.querySelector('button'),ring=root.querySelector('circle:last-child'),arrow=root.querySelector('span svg');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function sync(){
  const top=footer?.getBoundingClientRect().top??document.documentElement.scrollHeight-scrollY;
  host.style.transform='translateY('+Math.min(0,top-innerHeight)+'px)';
  ring.style.strokeDashoffset=1-Math.min(1,scrollY/Math.max(1,scrollY+top-innerHeight));
  btn.classList.toggle('show',scrollY>=innerHeight*.95);
  btn.ariaLabel=document.documentElement.lang==='en'?'Back to top':'Наверх';
 }
 addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);
 new ResizeObserver(sync).observe(document.body);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches||!btn.classList.contains('show'))return;
  const r=host.getBoundingClientRect(),x=e.clientX-r.left-24,y=e.clientY-r.top-24;
  const f=Math.max(0,1-Math.hypot(x,y)/80);
  btn.style.setProperty('--x',x*f*.28+'px');btn.style.setProperty('--y',y*f*.28+'px');
  arrow.style.translate=x*f*.15+'px '+y*f*.15+'px';
 });
 btn.onpointerenter=e=>btn.classList.toggle('near',e.pointerType==='mouse');
 btn.onpointerleave=()=>btn.classList.remove('near');
 btn.onpointerdown=e=>{if(e.pointerType==="touch"){btn.classList.add("near");setTimeout(()=>btn.classList.remove("near"),440)}};
 btn.onclick=()=>{
  window.history.replaceState(window.history.state,'',location.pathname+location.search);
  window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
 };
 sync();
})();
