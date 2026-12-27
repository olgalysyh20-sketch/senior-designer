gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const player = document.querySelector('.intro-media video');
const touchFrames = matchMedia('(max-width:1024px), (pointer:coarse)').matches;
const video = touchFrames ? document.createElement('canvas') : player;
if(touchFrames){
  video.className='scroll-frames';
  video.setAttribute('aria-hidden','true');
  player.replaceWith(video);
}
let shots=[], painted=-1;
const buffer=new Map();
function drawBuffered(){
  // Show the furthest decoded frame in the scroll direction, even during a fast swipe.
  const forward=requestedFrame>=painted;
  for(let i=requestedFrame;i>=0 && (forward?i>painted:i<painted);i+=forward?-1:1){
    const img=buffer.get(i);
    if(!img?.naturalWidth || !img.complete)continue;
    if(video.width!==img.naturalWidth){
      video.width=img.naturalWidth;
      video.height=img.naturalHeight;
    }
    video.getContext('2d').drawImage(img,0,0);
    painted=i;
    media.classList.add('decoded');
    break;
  }
}
function paintShot(){
  const index=Math.max(0,Math.min(shots.length-1,Math.round(playhead.progress*(activeSource?.includes("mobile98-")?60:shots.length-1))));
  if(index===requestedFrame)return;
  requestedFrame=index;
  for(const [i,img] of buffer){
    if(Math.abs(i-index)>5){img.onload=null;buffer.delete(i)}
  }
  for(const offset of [0,1,-1,2]){
    const i=index+offset;
    if(!shots[i] || buffer.has(i))continue;
    const img=new Image();
    buffer.set(i,img);
    img.decoding='async';
    img.onload=()=>{if(buffer.get(i)===img && painted!==requestedFrame)drawBuffered()};
    img.src=shots[i];
  }
  drawBuffered();
}
// Each mobile bundle contains length-prefixed WebP frames from the original clip.
async function loadShots(src,signal){
  const res=await fetch(src,{signal});
  if(!res.ok)throw Error(res.status);
  if(src.includes('mobile98-') && res.body?.getReader){
    const reader=res.body.getReader();
    const urls=[];
    let tail=new Uint8Array();
    while(true){
      const {value,done}=await reader.read();
      if(signal.aborted)return;
      if(done)break;
      const data=new Uint8Array(tail.length+value.length);
      data.set(tail);data.set(value,tail.length);
      const view=new DataView(data.buffer);
      let offset=0;
      while(offset+4<=data.length){
        const size=view.getUint32(offset,true);
        if(offset+4+size>data.length)break;
        offset+=4;
        urls.push(URL.createObjectURL(new Blob([data.subarray(offset,offset+size)],{type:'image/webp'})));
        offset+=size;
      }
      tail=data.slice(offset);
      if(!urls.length)continue;
      if(shots!==urls){
        shots.forEach(url=>URL.revokeObjectURL(url));
        buffer.clear();painted=requestedFrame=-1;shots=urls;ready=true;
      }
      followScroll();renderFrame();
    }
    if(tail.length||!urls.length)throw Error('Incomplete frame bundle');
    return;
  }
  const bytes=await res.arrayBuffer(), view=new DataView(bytes);
  if(signal.aborted)return;
  const urls=[];
  for(let offset=0;offset<bytes.byteLength;){
    const size=view.getUint32(offset,true);
    offset+=4;
    urls.push(URL.createObjectURL(new Blob([new Uint8Array(bytes,offset,size)],{type:'image/webp'})));
    offset+=size;
  }
  shots.forEach(url=>URL.revokeObjectURL(url));
  buffer.clear();
  painted=-1;
  shots=urls;
  requestedFrame=-1;
  ready=true;
  if(sequence.time()>0 && sequence.time()<projectsStart && camera.time()===0){
    catchUp=0;
    const progress={value:0};
    gsap.to(progress,{value:1,duration:.45,onUpdate(){catchUp=progress.value;followScroll()}});
  }
  followScroll();
  renderFrame();
}
const media = video.closest('.intro-media');
const poster = media.querySelector('.opening img');
const fps = 48;
const playhead = {progress:0};
let ready = false, requestedFrame = -1;

// This clip contains only independently decodable frames. Keep one seek in flight
// and always use the latest scroll position when it finishes, including on reverse.
function renderFrame(){
  if(touchFrames)return ready && paintShot();
  if(!ready || video.seeking || video.readyState < 2)return;
  const last = Math.round(video.duration*fps)-1;
  const target = Math.round(playhead.progress*last);
  const delta = target-requestedFrame;
  if(!delta)return;
  // Ease through a temporary decoder backlog, but land immediately on a still
  // endpoint so a fast swipe never zooms a half-turned laptop.
  const step = Math.max(3, Math.ceil(Math.abs(delta)/3));
  requestedFrame = target===0 || target===last ? target
    : requestedFrame + Math.sign(delta)*Math.min(step,Math.abs(delta));
  video.currentTime = (requestedFrame+.5)/fps;
}

video.addEventListener('seeked',renderFrame);
video.addEventListener('canplay',renderFrame);

// Continue the first row of the cover behind the transparent menu.
function extendSky(){
  const sky=document.createElement('canvas');
  sky.width=poster.naturalWidth;
  sky.height=1;
  sky.setAttribute('aria-hidden','true');
  sky.style.cssText='position:absolute;inset:-8%;width:116%;height:116%;filter:blur(8px);pointer-events:none';
  sky.getContext('2d').drawImage(poster,0,0,sky.width,1,0,0,sky.width,1);
  media.querySelector("canvas:not(.scroll-frames)")?.remove();
  media.prepend(sky);
}
poster.addEventListener('load',extendSky);
if(poster.naturalWidth)extendSky();

let activeSource, request;
async function prepare(){
  const night=document.documentElement.dataset.theme==='dark';
  const src=touchFrames ? (innerWidth<=600?'assets/mobile98-':'assets/hd-')+(night?'dark':'light')+'.bin' : night?'assets/hero-night-98.mp4':video.dataset.src;
  if(activeSource===src)return;
  const switching=ready;
  activeSource=src;
  request?.abort();
  request=new AbortController();
  const {signal}=request;
  const still=night?'assets/hero-night98.webp':'assets/hero-77398.webp';
  if(switching)for(const image of openingImages)image.setAttribute('src',still);
  if(touchFrames){
    try{await loadShots(src,signal)}
    catch(err){
      if(signal.aborted)return;
      activeSource=null;
      window.addEventListener('online',prepare,{once:true});
      console.warn('Scroll frames unavailable',err);
    }
    return;
  }
  video.poster=still;
  // Fast-start MP4 supports native range requests and seeks before download completes.
  ready=false;
  video.src=src;
  if(video.readyState<2)await new Promise(resolve=>{
    video.addEventListener('loadeddata',resolve,{once:true,signal});
    video.addEventListener('error',resolve,{once:true,signal});
    signal.addEventListener('abort',resolve,{once:true});
  });
  if(signal.aborted||video.error||!Number.isFinite(video.duration))return;
  const start=Math.round(playhead.progress*(Math.round(video.duration*fps)-1));
  // Keep the full resolution photograph over the stationary first frame.
  const firstFrame=video.requestVideoFrameCallback && new Promise(resolve=>video.requestVideoFrameCallback(resolve));
  await new Promise(resolve=>{
    video.addEventListener('seeked',resolve,{once:true});
    video.currentTime=(start+.5)/fps;
  });
  if(firstFrame)await Promise.race([firstFrame,new Promise(resolve=>setTimeout(resolve,250))]);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  if(signal.aborted)return;
  requestedFrame=start;
  ready=true;
  media.classList.add('decoded');
  const elapsed=sequence.time();
  if(!switching && elapsed>.22 && elapsed<projectsStart){
    const loading={fraction:0};
    catchUp=0;
    gsap.to(loading,{fraction:1,duration:Math.min(1.3,elapsed*.55),ease:'sine.inOut',
      onUpdate(){catchUp=loading.fraction;followScroll()}
    });
  }else {followScroll();renderFrame()}
}

const hero = document.querySelector('main');
const portraitCover=matchMedia('(max-aspect-ratio: 6/5)');
// Never measure the animated compact header when restoring the opening frame.
const titleInset=()=>menuNav.offsetTop+(parseFloat(getComputedStyle(menuNav).getPropertyValue('--expanded-height')) || (innerWidth<=1020?68:88))-(innerWidth-hero.clientWidth)/2+9;
const startTop=()=>Math.round(portraitCover.matches?Math.max(hero.clientHeight*.15,media.querySelector(".opening span").offsetTop+media.querySelector(".opening span").offsetHeight+10):Math.min(hero.clientHeight*.21,titleInset()));
function framing(){
  const {clientWidth:w,clientHeight:h}=hero;
  const scale=Math.max(innerWidth/184,innerHeight/106)/Math.max(w/320,h/180);
  return {scale,y:-12*Math.max(innerWidth/184,innerHeight/106)};
}
const badge = document.querySelector('.badge');
function sizeRibbon() {
  const title = document.querySelector('.opening span');
  const bottom = (innerWidth - hero.clientWidth) / 2 + (portraitCover.matches
    ? title.offsetTop + title.offsetHeight
    : startTop()+.30*Math.max(hero.clientWidth*.564,hero.clientHeight-startTop()));
  // The card starts 390 px down in the 368 px wide source image.
  const width=badge.offsetWidth;
  const preferred=bottom+(portraitCover.matches?10:Math.max(22,width*.13))-width*390/368;
  // Shorten the strap first. Leave room for the signature and hover scale.
  const limit=media.querySelector('.scroll-cue').offsetTop-width*2.52-18;
  const extension=Math.max(0,Math.min(preferred,limit));
  badge.style.setProperty('--extension',extension+'px');
}
sizeRibbon();

ScrollTrigger.addEventListener('refresh', sizeRibbon);
// Fade the still layers together over the first two video frames.
const openingImages=document.querySelectorAll('.opening img');
const initialFraming={
  top:startTop, height:()=>hero.clientHeight-startTop(),
  objectPosition:()=>portraitCover.matches?'36% 0%':'50% 0%'
};
const camera=gsap.timeline({paused:true})
  .fromTo(poster,{opacity:1},{opacity:0,duration:.02,ease:'sine.inOut'},0)
  .fromTo(video,initialFraming,{
    top:0,height:()=>hero.clientHeight,
    objectPosition:()=>portraitCover.matches?'41% 0%':'50% 0%',
    duration:.46,ease:'sine.inOut'
  },0)
  .to(video,{objectPosition:()=>portraitCover.matches?'30% 0%':'50% 0%',duration:.52,ease:'sine.inOut'},.46)
  .to(video,{objectPosition:'50% 50%',duration:1.04,ease:'sine.inOut'},.98)
  .fromTo(playhead,{progress:0},{progress:1,duration:2.46,ease:'none',onUpdate:renderFrame},0)
  .fromTo(video,{scale:1,y:0},{
    scale:()=>framing().scale,y:()=>framing().y,duration:1.5,ease:'sine.inOut'
  },2.46);
function refreshCamera(){
  gsap.set(openingImages,initialFraming);
  camera.invalidate().time(camera.time(),false);
  if(camera.time()===0)gsap.set(video,initialFraming);
}
refreshCamera();
ScrollTrigger.addEventListener('refresh',refreshCamera);

const projectsVisible = camera.duration();
const projectsFade = touchFrames ? .10 : .38;
const projectsStart = projectsVisible - projectsFade;
const reveal = p => p*p*(3-2*p);
const sequence=gsap.timeline({
  scrollTrigger:{
    trigger:hero,
    start:0,
    end:()=>'+='+window.innerHeight*projectsVisible,
    pin:true,
    scrub:touchFrames?true:.42,
    invalidateOnRefresh:true
  }
})
  .fromTo('.intro-media .opening span',{opacity:1},{opacity:0,duration:.14,ease:'sine.inOut'},0)
  .fromTo([badge,document.querySelector('.scroll-cue')],{autoAlpha:1},
    {autoAlpha:0,duration:.32,ease:'sine.inOut'},0)
  // Keep the full camera timeline while the navigation stays visible.
  .to({}, {duration:projectsVisible}, 0);

// If the first scroll preceded the download, catch up from the photo instead
// of jumping directly to the middle of the clip. Never delay gallery navigation.
let catchUp=1;
function followScroll(){
  if(ready)camera.time(sequence.time()*catchUp);
  // Give immediate scroll feedback even on a cold connection.
  if(!ready)for(const img of openingImages)img.style.scale=String(1+sequence.progress()*.18);
  else if(poster.style.scale)for(const img of openingImages)img.style.removeProperty('scale');
}

const laptopDisplay=(()=>{
  const clip=document.querySelector('.display-clip');
  function paint(){
    followScroll();
    const t=sequence.time();
    const phase=t>=projectsVisible?'live':t>projectsStart?'tracking':'';
    const name=phase?'display-clip '+phase:'display-clip';
    if(clip.className!==name){
      clip.className=name;
      if(phase==='live')measureSky();
      updateMenuColor();
      if(phase)requestAnimationFrame(scheduleGallery);
    }
    const p=(t-projectsStart)/projectsFade;
    clip.style.opacity=phase==='tracking'?String(reveal(Math.min(1,Math.max(0,p)))):'';
    if(touchFrames){
      media.style.visibility=phase==='live'?'hidden':'';
      if(phase==='tracking')clip.style.background=getComputedStyle(document.body).backgroundColor;
    }
  }
  return {paint};
})();
sequence.eventCallback('onUpdate',laptopDisplay.paint);
laptopDisplay.paint();
function loadIntro(){
  if(location.hash==='#projects' && (scrollY>=sequence.scrollTrigger.end || document.documentElement.classList.contains('open-projects'))){
    const onReturn=()=>{
      if(scrollY>=sequence.scrollTrigger.end-1)return;
      window.removeEventListener('scroll',onReturn);
      prepare();
    };
    window.addEventListener('scroll',onReturn,{passive:true});
    return;
  }
  prepare();
}
loadIntro();
new MutationObserver(prepare).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
menuRoot.getElementById('portfolio').onclick = event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  window.scrollTo({
    top: sequence.scrollTrigger.end,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  });
};

function settleProjects(offset = 0) {
  window.scrollTo({top:sequence.scrollTrigger.end + offset,behavior:'instant'});
  ScrollTrigger.update();
  sequence.scrollTrigger.getTween()?.progress?.(1);
  sequence.progress(1);
  laptopDisplay.paint();
}
function openLinkedSection() {
  if (location.hash === '#learning') {
    location.replace('learning.html');
    return;
  }
  if (location.hash !== '#projects') return;
  const saved = history.state?.galleryReturn;
  const entry = entries.find(item => item.url === saved?.url);
  if (entry) {
    filterProjects(saved.filter, false);
    for (const {card} of entries) card.dataset.shown='true';
  }
  ScrollTrigger.refresh();
  const offset = entry ? Math.max(0,entry.card.offsetTop - (saved.width === innerWidth ? saved.top : 100)) : 0;
  settleProjects(offset);
}
// Keep the cover out of the first paint, including ScrollTrigger refreshes.
window.addEventListener('scroll', () => {
  const root = document.documentElement;
  if (root.classList.contains('open-projects') && scrollY < sequence.scrollTrigger.end - 2) {
    root.classList.remove('open-projects');
  }
}, {passive:true});
window.addEventListener('hashchange', openLinkedSection);
// The initial hash is handled below. Only restore again on a cache return.
window.addEventListener('pageshow', event => {
  if (event.persisted && location.hash === '#projects') requestAnimationFrame(openLinkedSection);
});
let previousEnd = sequence.scrollTrigger.end;
ScrollTrigger.addEventListener('refresh', () => {
  const end = sequence.scrollTrigger.end;
  if (Math.abs(scrollY - previousEnd) < 3 && Math.abs(end - previousEnd) > 2) {
    settleProjects();
  }
  previousEnd = end;
  // Refresh can restore timeline progress without firing onUpdate.
  if (!touchFrames) requestAnimationFrame(() => laptopDisplay.paint());
});

// Let the gallery continue in normal page scrolling after the pinned intro.
const gallery = document.querySelector('.projects');
const space = document.querySelector('.gallery-space');
function reserveGallerySpace() {
  const height = Math.max(0, gallery.offsetHeight - hero.offsetHeight) + 'px';
  if (space.style.height !== height) space.style.height = height;
}
if(touchFrames){
  const syncMobile=()=>{
    reserveGallerySpace();
    const trigger=sequence.scrollTrigger;
    if(trigger.end<=trigger.start)return;
    const value=Math.min(1,Math.max(0,(scrollY-trigger.start)/(trigger.end-trigger.start)));
    if(Math.abs(sequence.progress()-value)>.00001)sequence.progress(value);
    laptopDisplay.paint();
  };
  window.addEventListener('pageshow',syncMobile);
  ScrollTrigger.addEventListener('refresh',()=>requestAnimationFrame(syncMobile));
  window.addEventListener('scroll',()=>{if(scrollY>=sequence.scrollTrigger.end-1 && sequence.progress()<1)requestAnimationFrame(syncMobile)},{passive:true});
  window.addEventListener('scrollend',syncMobile);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(syncMobile)});
  window.addEventListener('load',syncMobile);
}
// Updating the spacer also resizes the observed body. Finish this resize cycle first.
let gallerySpaceFrame;
new ResizeObserver(() => {
  if (gallerySpaceFrame) return;
  gallerySpaceFrame = requestAnimationFrame(() => {
    gallerySpaceFrame = 0;
    reserveGallerySpace();
  });
}).observe(gallery);
reserveGallerySpace();
const filters = gallery.querySelectorAll('[data-filter]');
const cards = gallery.querySelector('.cards');
const entries = Array.from(cards.children, card => ({
  card, url: card.getAttribute('href'), description: card.querySelector('p').textContent
}));
cards.addEventListener('click', event => {
  const card = event.target.closest('a.project');
  if (!card || card.target === "_blank" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const galleryReturn = {
    url: entries.find(item => item.card === card).url,
    filter: gallery.querySelector('[data-filter][aria-pressed="true"]').dataset.filter,
    width: innerWidth,
    top: card.offsetTop - (scrollY - sequence.scrollTrigger.end)
  };
  history.scrollRestoration = 'manual';
  history.replaceState({...history.state,galleryReturn},'', '#projects');
  try { sessionStorage.setItem('galleryReturn', JSON.stringify(galleryReturn)); } catch {}
});
function filterProjects(filter, reset = true) {
  filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  const research = filter === 'research';
  for (const {card,url,description} of entries) {
    card.hidden = research ? !card.dataset.study : filter !== 'all' && filter !== card.dataset.kind;
    if (url) {
      card.href = url + (research ? '#research' : '');
      card.querySelector('p').textContent = research ? card.dataset.study : description;
    }
  }
  reserveGallerySpace();
  measureSky();
  if (reset) settleProjects();
}
// A menu link creates a new history entry. Back already has its own saved state.
if (location.hash === '#projects' && !history.state?.galleryReturn && document.referrer) {
  const from = new URL(document.referrer);
  const entry = entries.find(item => new URL(item.url,location.href).pathname === from.pathname);
  if (entry && from.origin === location.origin) {
    let saved;
    try { saved = JSON.parse(sessionStorage.getItem('galleryReturn')); } catch {}
    const galleryReturn = saved?.url === entry.url ? saved : {url:entry.url,filter:'all'};
    history.replaceState({...history.state,galleryReturn},'');
  }
}
openLinkedSection();
filters.forEach(button => button.addEventListener('click', () => filterProjects(button.dataset.filter)));


const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let pending = false;
const galleryHead=gallery.querySelector('.gallery-head')
const mobileGallery=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:500px)')
function syncGalleryPin(){
  if(galleryHead)galleryHead.style.setProperty('--pin-end',sequence.scrollTrigger.end+'px')
}
ScrollTrigger.addEventListener('refresh',syncGalleryPin)
syncGalleryPin()
function paintGallery() {
  if(galleryHead && mobileGallery.matches)galleryHead.classList.toggle('pinned',scrollY>=sequence.scrollTrigger.end+galleryHead.offsetTop-64)
  pending=false;
  if(sequence.time()<projectsStart)return;
  const height=innerHeight;
  const positions=entries.map(({card})=>card.getBoundingClientRect());
  entries.forEach(({card},i)=>{
    if(card.hidden)return;
    const rect=positions[i];
    const phase=Math.max(-1,Math.min(1,(height-rect.height-2*rect.top)/(height+rect.height)));
    const shift=reduced.matches?0:phase*Math.min(26,rect.width*.032);
    card.style.setProperty('--shift',shift+'px');
    if(rect.top<height*.98 && rect.bottom>0 && !card.dataset.shown) {
      card.dataset.shown='true';
      if(sequence.time()>=projectsVisible && !reduced.matches && !location.hash.includes('research')){
        card.animate([{opacity:1,translate:'0 8px'},{opacity:1,translate:'0 0'}],
          {duration:210,easing:'ease-out'});
      }
    }
  });
}
function scheduleGallery(){
  if(!pending){ pending=true;requestAnimationFrame(paintGallery) }
}
window.addEventListener('scroll',scheduleGallery,{passive:true});
window.addEventListener('resize',scheduleGallery);
reduced.addEventListener('change',scheduleGallery);
new ResizeObserver(scheduleGallery).observe(cards);
filters.forEach(button=>button.addEventListener('click',scheduleGallery));
scheduleGallery();
