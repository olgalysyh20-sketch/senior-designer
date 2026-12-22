  const portfolioProjects=[
    ['Cloud','Облако','Cloud'],['VKS','ВКС','Video conferencing'],
    ['Store','Магазин приложений','App store'],['System','Дизайн-система MOS 3.5','MOS 3.5 design system'],
    ['Samolet','Дизайн-система «Самолёт»','Samolet design system'],['ECM','S.ECM','S.ECM'],
    ['LimOn','S.LimOn','S.LimOn'],['Adaptation','Адаптация','Employee onboarding'],
    ['Onboarding','Электронное оформление','Digital hiring'],['Recruitment','Подбор персонала','Recruitment'],
    ['Assistant','Ассистент','Assistant'],['Landing','Лендинг об экосистеме','Ecosystem landing page']
  ]
document.documentElement.style.setProperty(
  '--portfolio-menu-font',
  '500 clamp(12px, .675vw, 13px)/1.25 -apple-system, BlinkMacSystemFont, "Helvetica Neue", sans-serif'
);
const drawUnderline = selector => `
  :is(${selector}) {
    text-decoration:none;
    background-image:linear-gradient(currentColor,currentColor);
    background-repeat:no-repeat;
    background-position:left min(100%, calc(50% + .81em));
    background-size:0% 1px;
    transition:background-size .8s cubic-bezier(.33,0,.2,1);
  }
  :is(${selector})[aria-current]{background-size:33.333333% 1px}
  :is(${selector}):is(:hover,:focus-visible){background-size:calc(100% - var(--arrow-space,0px)) 1px}
  @media(prefers-reduced-motion:reduce){:is(${selector}){transition:none}}
`;
const menuRoot = document.querySelector('portfolio-menu').attachShadow({mode:'open'});
menuRoot.innerHTML = `<style>
    nav {
      --logo-edge:var(--case-menu-edge,var(--page-edge));
      position:fixed; z-index:50; inset:clamp(10px,1vw,20px) clamp(13px,3vw,58px) auto var(--logo-edge);
      display:flex; align-items:center; justify-content:space-between; gap:16px;
      box-sizing:border-box; padding:8px clamp(14px,1.1vw,22px);
      color:#fff; font:var(--portfolio-menu-font);
    }
    nav.on-light {color:#071a36}
    nav::before {
      content:""; position:absolute; z-index:-1; pointer-events:none;
      inset:-24px calc(-1 * clamp(13px,3vw,58px)) -40px calc(-1 * var(--logo-edge));
      -webkit-backdrop-filter:var(--menu-backdrop,blur(12px)); backdrop-filter:var(--menu-backdrop,blur(12px));
      background:rgba(0,20,56,var(--menu-dark-tint,.19));
      mask-image:linear-gradient(to bottom,#000 0%,#000 55%,rgba(0,0,0,.84) 66%,
        rgba(0,0,0,.45) 78%,rgba(0,0,0,.1) 92%,transparent 100%);
      opacity:0; transition:opacity .25s ease,background-color .25s ease;
    }
    nav.on-light::before {background:rgba(255,255,255,var(--menu-light-tint,.4))}
    nav.scrolled::before {opacity:1}
    @media(prefers-reduced-motion:reduce){nav::before{transition:none}}
    .menu-links {
      display:flex; flex:0 0 auto; align-items:center;
      gap:clamp(24px,2.2vw,42px);
    }
    nav a,nav button {color:inherit;text-decoration:none;white-space:nowrap}
    nav a:focus-visible,nav button:focus-visible {outline:2px solid #4587dd;outline-offset:4px}
    .home {
      font-size:clamp(15.75px,1.4625vw,28.5px);line-height:1.666667;font-weight:800;letter-spacing:.035em;
    }
    nav .home:hover{text-decoration:none;opacity:.86}
    .resume,.toggle {
      box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:.35em;
      min-height:44px;padding:.42em .86em;border:1px solid #e6ecfa;border-radius:var(--portfolio-button-radius);
      background:#fff;color:#101726;font:inherit;cursor:pointer;
    }
    nav .resume {padding-inline:.5em;gap:.2em;min-height:34px}
    nav .resume:hover,.toggle:hover {background:#e8f1ff;text-decoration:none}
    nav .toggle {display:none;color:#101726}
    @media(max-width:1180px){
      nav {gap:12px;padding:8px 14px}
      .home {font-size:clamp(13.5px,3.4125vw,19.5px)}
      nav .toggle {display:inline-flex}
      .menu-links {display:none}
      nav.open .menu-links {
        position:absolute;top:calc(100% + 4px);right:14px;
        display:grid;gap:4px;width:max-content;max-width:calc(100% - 28px);max-height:calc(100dvh - 96px);
        box-sizing:border-box;overflow:auto;padding:12px 16px;
        color:#071a36;background:rgba(248,251,255,.94);border:1px solid #ffffff85;border-radius:14px;
        box-shadow:0 8px 24px #071a3624;
      }
      @supports ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){
        nav.open .menu-links{
          background:rgba(248,251,255,.35);
          -webkit-backdrop-filter:blur(22px) saturate(125%);
          backdrop-filter:blur(22px) saturate(125%);
        }
      }
      @media(prefers-reduced-transparency:reduce){nav.open .menu-links{background:white}}
      .menu-links a {padding:10px 0}
      nav.open .menu-links .resume {padding:10px 0;min-height:0;border:0;background:transparent;color:inherit;justify-self:start}
    }
    @media(max-width:370px){nav{gap:7px;padding-inline:9px}.toggle{padding-inline:9px}}
    nav{padding-left:0}
    .menu-links a:not(.resume){width:fit-content;padding-block:6px;background-position:left calc(50% + .85em + 3px)}
    @media(max-width:1180px){nav.open .menu-links a:not(.resume){padding-block:10px}}
    .menu-links a[aria-current]{
      background-image:linear-gradient(currentColor,currentColor);
      background-size:33.333% 1px;background-repeat:no-repeat;
    }
    .roll{display:block;overflow:hidden;line-height:1.5}
    .roll span{display:block}
    @media (prefers-reduced-motion:no-preference){
      .roll span{position:relative;transition:transform .52s cubic-bezier(.22,1,.36,1)}
      .roll span::after{content:attr(data-copy);position:absolute;top:100%;left:0}
      a:focus-visible .roll span{transform:translateY(-100%)}
    }
    @media (hover:hover) and (prefers-reduced-motion:no-preference){
      a:hover .roll span{transform:translateY(-100%)}
    }
</style>
  <nav aria-label="Основное меню">
    <a class="home" href="index.html" aria-label="На главную">olga lysykh</a>
    <button class="toggle" type="button" aria-expanded="false" aria-controls="menu-links">Меню</button>
    <div class="menu-links" id="menu-links">
      <a href="about.html">Обо мне</a>
      <a id="portfolio" href="index.html#projects">Проекты</a>
      <a href="processes.html">Процессы</a>
      <a href="learning.html">Статьи</a>
      <a id="contacts" href="#contact">Контакты</a>
      <a class="resume" href="assets/Olga-Lysykh.pdf" download>Скачать резюме</a>
    </div>
  </nav>
`;
const menuNav = menuRoot.querySelector('nav');
for(const link of menuNav.querySelectorAll('.menu-links a:not(.resume)')){
  const mask=document.createElement('span');
  const label=document.createElement('span');
  mask.className='roll';
  link.setAttribute('aria-label',link.textContent);
  label.dataset.copy=label.textContent=link.textContent;
  mask.append(label);
  link.replaceChildren(mask);
}
const menuButton = menuNav.querySelector('.toggle');
const homeHero = document.querySelector('main:has(video)');
const homeGallery = homeHero?.querySelector('.display-clip');
const sky = document.querySelector('.portfolio-sky');
const contactSection = document.querySelector('portfolio-footer');
const currentPage = location.pathname.split('/').pop();
const projectCover = document.getElementById('intro')?.shadowRoot;
const backParent = projectCover?.querySelector('main .copy') ||
  document.querySelector('.profile-copy, .process #intro .pitch, .course-hero');
if (backParent) {
  const host = document.createElement('portfolio-back');
  const root = host.attachShadow({mode:'open'});
  root.innerHTML = `<style>
    :host{display:block;width:fit-content;margin:0 0 16px}
    a{display:inline-flex;align-items:center;gap:9px;min-height:36px;color:white;
      font:500 14px/1.4 Montserrat,M,sans-serif;text-decoration:none}
    svg{width:22px;height:20px;transition:transform .28s}
    @media(prefers-reduced-motion:no-preference){a:is(:hover,:focus-visible) svg{transform:translateX(-4px)}}
  </style><a href="${projectCover?'index.html#projects':'index.html'}">
    <svg viewBox="0 0 22 20" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10H2m7-7-7 7 7 7"/></svg>Назад</a>`;
  if (!projectCover && document.referrer) {
    const from = new URL(document.referrer);
    if (from.origin === location.origin && from.pathname !== location.pathname)
      root.querySelector('a').href = from.href;
  }
  const mobileBack=document.createElement('style');
  mobileBack.textContent='@media(max-width:760px),(pointer:coarse) and (max-height:500px){:host{margin-top:'+(currentPage==='about.html'?'-24px':currentPage==='learning.html'?'-12px':'-14px')+'}}';
  root.append(mobileBack);
  const projects=portfolioProjects
  const index=projects.findIndex(([page])=>page+'.html'===currentPage)
  if(projectCover && index>=0){
    const light=document.createElement('style')
    light.textContent='@font-face{font-family:ProjectLight;src:url("assets/montserrat-light98.woff2") format("woff2");font-weight:300;font-display:swap}'
    document.head.append(light)
    const previous=projects[(index+projects.length-1)%projects.length]
    const next=projects[(index+1)%projects.length]
    const arrow='<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18m-8-8 8 8-8 8"/></svg>'
    root.innerHTML=`<style>
      :host{display:block;position:relative;grid-column:1/-1;z-index:4;width:100%;margin-bottom:16px}
      @media(min-width:901px){:host{align-self:start;width:86vw;margin-top:calc(94px - var(--menu-height) - 5vw);margin-bottom:calc(24px - 3vw)}}
      nav{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:12px;color:white;font:300 14px/1.35 ProjectLight,Montserrat,M,sans-serif}
      a{display:flex;align-items:center;gap:10px;min-height:44px;text-decoration:none;color:inherit;width:fit-content}
      a:focus-visible{outline:2px solid currentColor;outline-offset:2px}
      a:hover{color:#c4e0ff}
      svg{flex:none}
      [rel=prev] svg{rotate:180deg}
      [rel=next]{justify-self:end;text-align:right}
      .position,.all{display:none}
      @media(min-width:901px) and (max-width:1020px){:host{margin-top:calc(74px - var(--menu-height) - 5vw)}}
      @media(max-width:900px){
        :host{margin-top:calc(74px - var(--menu-height) - 6vw)}
        nav{display:flex;justify-content:flex-end;gap:0;font:500 13px/1.35 Montserrat,M,sans-serif}
        .all{display:flex;order:-1;margin-right:auto;font-weight:600}
        span{display:none}
        .position,[rel]{display:flex;align-items:center;justify-content:center;box-sizing:border-box;height:44px;border:1px solid #ffffff80}
        .position{border-inline:0;min-width:52px;font-weight:500;font-variant-numeric:tabular-nums}
        [rel]{width:44px}
        [rel=prev]{border-right:0;border-radius:24px 0 0 24px}
        [rel=next]{border-left:0;border-radius:0 24px 24px 0}
      }
    </style><nav translate="no"><a rel="prev" href="${previous[0]}.html">${arrow}<span></span></a>
      <a class="all" href="index.html#projects"></a>
      <div class="position">${String(index+1).padStart(2,'0')} / ${projects.length}</div>
      <a rel="next" href="${next[0]}.html"><span></span>${arrow}</a></nav>`
    function localizeProjects(){
      const en=document.documentElement.lang==='en'
      root.querySelector('nav').ariaLabel=en?'Project navigation':'Навигация по проектам'
      root.querySelector('.all').textContent=en?'All projects':'Все проекты'
      for(const [rel,entry,label] of [['prev',previous,en?'Previous project':'Предыдущий проект'],['next',next,en?'Next project':'Следующий проект']]){
        const a=root.querySelector('[rel='+rel+']'),name=entry[en?2:1]
        a.querySelector('span').textContent=name
        a.setAttribute('aria-label',label+' — '+name)
        a.title=name
      }
    }
    localizeProjects()
    new MutationObserver(localizeProjects).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})
    backParent.closest('main').prepend(host)
  }else backParent.prepend(host);

  if(currentPage==='about.html'){
    const mobileHeader=document.createElement('style');
    mobileHeader.textContent='@media(max-width:620px){nav:not(.on-light)::before{opacity:1;background:#021e50}nav.night:not(.on-light)::before{background:#081323!important}}';
    menuRoot.append(mobileHeader);
  }
}
const sectionLink = menuRoot.querySelector(
  currentPage === 'about.html' ? '[href="about.html"]' :
  currentPage === 'learning.html' ? '[href="learning.html"]' :
  document.body.classList.contains('process') ? '[href="processes.html"]' : '#portfolio'
);
let activeLink;
function markMenuSection() {
  const atContact = scrollY > 0 && contactSection.getBoundingClientRect().bottom <= innerHeight + 2;
  const inIntro = homeGallery ? !homeGallery.matches('.tracking,.live') : homeHero && scrollY < 4.4 * innerHeight;
  const next = atContact ? menuRoot.getElementById('contacts') :
    inIntro ? null : sectionLink;
  if (activeLink === next) return;
  activeLink?.removeAttribute('aria-current');
  next?.setAttribute('aria-current', atContact || homeHero ? 'location' : 'page');
  activeLink = next;
}
let darkDepth = 0;

const introCopy = sky.querySelector('.about header p, .pitch p');
function measureSky() {
  if (sky.matches('#case #intro') && sky.shadowRoot) {
    darkDepth = sky.offsetHeight * .6;
    updateMenuColor();
    return;
  }
  if (introCopy) {
    const edge = introCopy.getBoundingClientRect().top - sky.getBoundingClientRect().top;
    sky.style.setProperty('--copy-top', Math.round(edge) + 'px');
    if (sky.matches('.about')) sky.style.setProperty('--sky-depth', sky.querySelector('header').offsetHeight + 'px');
  }
  const layer = getComputedStyle(sky, '::before');
  const start = parseFloat(layer.paddingTop);
  darkDepth = introCopy ? (introCopy.getBoundingClientRect().top - sky.getBoundingClientRect().top) * .76 : start + (parseFloat(layer.minHeight) - start) * .36;
  const boundary = sky.getBoundingClientRect().top + darkDepth;
  const labels = sky.querySelectorAll(
    ':is(h1,h2,h3,p,aside,header section div,small,.filters button,.editor summary,.editor li,.editor a):not(dialog *)'
  );
  // Read geometry before changing any labels to avoid repeated layouts.
  const ink=new Map();
  for (const label of labels) {
    if (label.matches('.pitch *, .about header p, .course .editor *')) continue;
    const box = label.getBoundingClientRect();
    const style = getComputedStyle(label);
    const top = parseFloat(style.paddingTop) + parseFloat(style.borderTopWidth);
    const height = box.height - top - parseFloat(style.paddingBottom) - parseFloat(style.borderBottomWidth);

    if (label.matches('.about header h2')) {
      const range = document.createRange();
      range.selectNodeContents(label);
      ink.set(label, [range.getBoundingClientRect().bottom > boundary ? 'black' : 'light']);
      continue;
    }
    const distance = boundary - box.top - top;
    const line = parseFloat(style.lineHeight);
    const split = Math.floor(distance / line + .1) * line;
    if (split > 0 && split < height - 1 && label.matches('.editor p,.editor li')) {
      ink.set(label, ['split', (top + split) + 'px']);
    } else if (height > 0 && distance >= height) ink.set(label,['light']);
    else if (height > 0 && distance > 0) ink.set(label,['black']);
    else ink.set(label,[]);
  }
  for(const [label,[color,split]] of ink){
    if(split)label.style.setProperty('--ink-break',split);
    if(label.dataset.skyInk===color)continue;
    if(color)label.dataset.skyInk=color;
    else delete label.dataset.skyInk;
  }
  updateMenuColor();
}

function updateMenuColor() {
  markMenuSection();
  const { top, height } = menuNav.getBoundingClientRect();
  menuNav.classList.toggle('scrolled', homeGallery ? homeGallery.getBoundingClientRect().top < -1 : window.scrollY > (homeHero ? innerHeight * 4.95 : 8));
  const menuCenter = top + height / 2;
  const onFooter = contactSection.getBoundingClientRect().top <= menuCenter;
  menuNav.classList.toggle('on-light', !onFooter && sky.getBoundingClientRect().top + darkDepth < menuCenter);
}
measureSky();
new ResizeObserver(measureSky).observe(sky);
sky.addEventListener('toggle', measureSky, true);
document.fonts.ready.then(measureSky);
window.addEventListener('scroll', updateMenuColor, {passive:true});
window.addEventListener('resize', measureSky);
window.addEventListener('load', measureSky);
if (homeHero) {
  menuRoot.querySelector('.home').onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo({top:0, behavior:'instant'});
  };
}
const footerRoot = document.querySelector('portfolio-footer').attachShadow({mode:'open'});
footerRoot.innerHTML = `<style>
:host{display:block;position:relative;font:400 16px PortfolioContact,sans-serif;text-align:left;letter-spacing:normal}
*{box-sizing:border-box}
footer:focus{outline:none}

a,button{color:inherit;text-decoration:none}
button{background:none;border:none;cursor:pointer;font:inherit;padding:10px}
footer{padding:5vw 6.66vw}
.intro{display:grid;grid-template-columns:55% 40%;justify-content:space-between}
footer{color:white;background:radial-gradient(ellipse at var(--x,22%) var(--y,0%),var(--footer-glow,#559fff55),transparent 58%),var(--footer-base,linear-gradient(165deg,#195cc1,#043581 49%,#00173e));padding-bottom:clamp(46px,5vw,90px);min-height:0;display:flex;flex-direction:column;justify-content:space-between;overflow:hidden}
h2{font-weight:700;font-size:clamp(28px,3.3vw,54px);margin:0;line-height:1.09;letter-spacing:-.015em}
p{max-width:51ch;font-size:16px;line-height:1.55;margin:22px 0 0;color:#e3efff}
.row{display:flex;align-items:center;border-bottom:1px solid #ffffff50;position:relative}
.row{font-size:clamp(15px,1.15vw,18px)}
.row a{display:flex;align-items:center;justify-content:space-between;transition:.3s}
.row a{flex:1;padding:max(14px,1.15vw) 0}
i{font-style:normal;display:flex;width:19px;height:19px;transition:transform .35s}
.row:after{content:'';position:absolute;bottom:-1px;height:1px;width:100%;background:white;transform-origin:left;transform:scaleX(0);transition:.4s}
.row:hover:after,.row:focus-within:after{transform:scaleX(1)}
.row:hover a{padding-left:9px}
.row:hover i{transform:translate(3px,-3px)}
.row button{position:absolute;right:38px;opacity:.8}
button svg{width:19px;vertical-align:middle}
output{position:absolute;right:0;top:100%;font-size:13px;padding-top:8px}
nav{position:relative;align-self:center}
h2,.row{opacity:0;transform:translateY(25px);transition:opacity .65s var(--delay,0s),transform .8s cubic-bezier(.16,1,.3,1) var(--delay,0s)}
.show :is(h2,.row){opacity:1;transform:none}
@media(max-width:720px){
.intro{grid-template-columns:100%}
footer{padding-top:46px}h2{font-size:7.4vw}p{font-size:14px;margin:16px 0 24px}.row a{padding:15px 0}.row{font-size:15px}
}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}</style>
<footer id="contact">
<div class="intro"><div><h2>Готова<br>к сотрудничеству</h2><p>Открыта к предложениям на позиции Head of Product Design и Product Design Lead. Буду рада познакомиться, узнать больше о вашем продукте и обсудить, как мой опыт может быть полезен вашей команде.</p></div>
<nav aria-label="Контакты">
<div class="row"><a href="https://t.me/olga_lysykh">Telegram<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 4M5 4H20V19"/></svg></i></a></div>
<div class="row"><a href="mailto:art@olysyh.ru">art@olysyh.ru<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 4M5 4H20V19"/></svg></i></a><button aria-label="Скопировать почту"></button></div>
<div class="row"><a href="https://www.linkedin.com/in/olgalysyh">LinkedIn<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 4M5 4H20V19"/></svg></i></a></div>
<div class="row"><a href="tel:+79166627237">+7 916 662-72-37<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20 20 4M5 4H20V19"/></svg></i></a><button aria-label="Скопировать телефон"></button></div>
<output aria-live="polite"></output></nav></div>
</footer>`;
{
  
  const footer=footerRoot.querySelector('footer'),motion=matchMedia('(prefers-reduced-motion: reduce)')
  footerRoot.querySelectorAll('.row').forEach((el,i)=>el.style.setProperty('--delay',(.15+i*.06)+'s'))
  new IntersectionObserver(([e])=>footer.classList.toggle('show',e.isIntersecting)).observe(footer)
  footer.onpointermove=e=>{
  if(motion.matches||e.pointerType!='mouse')return
  const r=footer.getBoundingClientRect()
  footer.style.setProperty('--x',(e.clientX-r.left)+'px')
  footer.style.setProperty('--y',(e.clientY-r.top)+'px')
  }
  let timer
  for(const b of footerRoot.querySelectorAll('button')){
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H3V5Q3 3 5 3H16V5"/></svg>'
  b.onclick=async()=>{
  const out=footerRoot.querySelector('output')
  try{await navigator.clipboard.writeText(b.previousElementSibling.href.split(':')[1]);out.textContent='Скопировано ✓'}catch{out.textContent='Не удалось скопировать'}
  clearTimeout(timer);timer=setTimeout(()=>out.textContent='',1800)
  }}
}
if(location.hash==='#contact')window.addEventListener('load',()=>requestAnimationFrame(()=>footerRoot.host.scrollIntoView({block:'end',behavior:'instant'})));
menuRoot.getElementById('contacts').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  footerRoot.host.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'end'
  });
  footerRoot.querySelector('footer').setAttribute('tabindex','-1');
  footerRoot.querySelector('footer').focus({preventScroll:true});
});

function setMenuOpen(open){
  menuNav.classList.toggle('open',open);
  menuButton.textContent=open?'Закрыть ×':'Меню';
  menuButton.setAttribute('aria-expanded',String(open));
}
menuButton.onclick=()=>setMenuOpen(!menuNav.classList.contains('open'));
document.addEventListener('click',e=>{if(menuNav.classList.contains('open')&&!e.composedPath().includes(menuButton))setMenuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuNav.classList.contains('open')){setMenuOpen(false);menuButton.focus()}});

const titleObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    titleObserver.unobserve(entry.target);
    revealHeading(entry.target);
  }
});
function revealHeading(element) {
  if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate([
    {clipPath:'inset(0)',translate:'0 4px'},
    {clipPath:'inset(0)',translate:'0 0'}
  ],{duration:180,easing:'cubic-bezier(.2,.7,.3,1)'});
}
document.querySelectorAll('.about header h1,.editor h1,#case .pitch h1').forEach(el=>titleObserver.observe(el));

// A manual popover keeps the pointer above native modal galleries.
(() => {
  if (!HTMLElement.prototype.showPopover) return;
  const fine = matchMedia('(hover:hover) and (pointer:fine) and (forced-colors:none)');
  const dot = document.createElement('div');
  dot.id = 'portfolio-pointer';
  dot.popover = 'manual';
  dot.setAttribute('aria-hidden','true');
  document.body.append(dot);
  const css = document.createElement('style');
  css.textContent = `
    #portfolio-pointer {
      position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;
      width:0;height:0;overflow:visible;background:none;pointer-events:none;
    }
    #portfolio-pointer::before {
      content:'';position:absolute;box-sizing:border-box;width:18px;height:18px;
      left:0;top:0;transform:translate(-50%,-50%);border-radius:50%;
      border:1px solid var(--ring-ink,#fff);background:transparent;
      transition:border-color .28s ease,width .32s cubic-bezier(.22,1,.36,1),height .32s cubic-bezier(.22,1,.36,1);
    }
    #portfolio-pointer.over::before {width:32px;height:32px}
    #portfolio-pointer.navy {--ring-ink:#002b76}
    @media(prefers-reduced-motion:reduce){#portfolio-pointer::before{transition:none}}
    html.ring-active,html.ring-active *,html.ring-active *::before,
    html.ring-active *::after,html.ring-active dialog::backdrop{cursor:none!important}
  `;
  document.head.append(css);
  for (const root of [menuRoot,footerRoot]) {
    const rule=document.createElement('style');
    rule.textContent=':host([data-ring]) *{cursor:none!important}';
    root.append(rule);
  }
  function toggle(on) {
    document.documentElement.classList.toggle('ring-active',on);
    for(const root of [menuRoot,footerRoot])root.host.toggleAttribute('data-ring',on);
  }
  function hide() {
    if(dot.matches(':popover-open'))dot.hidePopover();
    toggle(false);
  }
  const action='a[href],button,summary,select,input,label[for],[role=button],[role=tab],[role=link],[onclick],#case img,.switch,.lesson-art,.illustration,.course dialog img,.stage-map .jump-map';
  let x=0,y=0,frame=0;
  function lightSurface(el) {
    for(let n=el;n && n!==document.body;n=n.parentElement){
      if(n===sky)break;
      if(homeHero && (n===homeHero || n.matches('.opening,.intro-media,.letter-layer')))return y>innerHeight*.46;
      if(n.matches('footer,.graphic .band'))return false;
      if(n.matches('.graphic,.menu-links .resume,nav .toggle'))return true;
      if(n===menuNav)return n.classList.contains('on-light');
      if(n.matches('.menu-links') && menuNav.classList.contains('open'))return true;
      if(n instanceof HTMLImageElement && n.complete && n.naturalWidth){
        const rect=n.getBoundingClientRect();
        try {
          sample.clearRect(0,0,1,1);
          sample.drawImage(n,(x-rect.left)*n.naturalWidth/rect.width,(y-rect.top)*n.naturalHeight/rect.height,4,4,0,0,1,1);
          const [r,g,b,a]=sample.getImageData(0,0,1,1).data;
          if(a>150)return r*.21+g*.72+b*.07>140;
        }catch{}
      }
      const c=getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
      if(c && (c.length===3 || +c[3]>.65))return c[0]*.21+c[1]*.72+c[2]*.07>140;
    }
    if(y>=contactSection.getBoundingClientRect().top)return false;
    const top=sky.getBoundingClientRect().top;
    if(homeHero && y<top)return y>innerHeight*.46;
    return y>top+darkDepth*1.14;
  }
  const sample=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  function refresh(){
    frame=0;
    if(!dot.matches(':popover-open'))return;
    let el=document.elementFromPoint(x,y);
    if(el?.shadowRoot)el=el.shadowRoot.elementFromPoint(x,y)||el;
    dot.classList.toggle('navy',lightSurface(el));
    const target=el?.closest(action);
    dot.classList.toggle('over',!!target&&!target.matches(':disabled,[aria-disabled=true]'));
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
  document.addEventListener('scroll',schedule,{capture:true,passive:true});
  function move(e) {
    if(!fine.matches || e.pointerType!=='mouse')return hide();
    dot.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
    if(!dot.matches(':popover-open')){dot.showPopover();toggle(true)}
    x=e.clientX;y=e.clientY;
    schedule();
  }
  for(const name of ['pointermove','pointerover','pointerdown'])document.addEventListener(name,move,true);
  document.documentElement.addEventListener('pointerleave',hide);
  window.addEventListener('blur',hide);
  fine.addEventListener('change',hide);
  document.addEventListener('visibilitychange',hide);
  document.addEventListener('toggle',e=>{
    if(e.target instanceof HTMLDialogElement && e.target.open && dot.matches(':popover-open')){
      dot.hidePopover();dot.showPopover();
    }
  },true);
})();

// Match the footer light, keeping the layer local to each cover.
;(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const intro = document.getElementById('intro');
  const covers = [...document.querySelectorAll('#profile, .course-hero, .projects.portfolio-sky')];
  if (intro) covers.push(intro.shadowRoot?.querySelector('.stage') || intro);
  if (!covers.length) return;

  let point, frame;
  const lights = [];
  function hide() {
    point = null;
    for (const light of lights) light.style.opacity = '0';
  }
  function paint() {
    frame = 0;
    if (!point) return;
    if (!lights.length) for (const cover of covers) {
      const light = document.createElement('span');
      light.setAttribute('aria-hidden', 'true');
      light.className = 'hero-cursor-light';
      if (getComputedStyle(cover).position === 'static') cover.style.position = 'relative';
      cover.style.isolation = 'isolate';
      light.style.cssText = `
        position:absolute; inset:0; pointer-events:none; opacity:0;
        z-index:-1;
        background:radial-gradient(ellipse at var(--x) var(--y),#559fff55,transparent 24%);
        transition:opacity .25s ease;`;
      if (cover.matches('.course-hero, #intro.intro')) {
        light.style.zIndex = '0';
        if (cover.matches('.course-hero')) {
          light.style.left = 'calc(50% - 50vw)';
          light.style.right = 'calc(50% - 50vw)';
        }
        for (const content of cover.querySelectorAll('.journal-cover')) {
          content.style.position = 'relative';
          content.style.zIndex = '1';
        }
      }
      if (cover.matches('.projects')) light.style.height = 'min(100%, var(--sky-height, 100svh))';
      cover.append(light);
      lights.push(light);
    }
    for (const light of lights) {
      const r = light.getBoundingClientRect();
      const x = point.x - r.left, y = point.y - r.top;
      if (x < 0 || y < 0 || x >= r.width || y >= r.height) {
        light.style.opacity = '0';
        continue;
      }
      light.style.setProperty('--x', 100 * x / r.width + '%');
      light.style.setProperty('--y', 100 * y / r.height + '%');
      light.style.opacity = '0.5';
    }
  }
  function schedule() {
    if (point && !frame) frame = requestAnimationFrame(paint);
  }
  document.addEventListener('pointermove', e => {
    if (motion.matches || e.pointerType !== 'mouse') return hide();
    point = {x:e.clientX, y:e.clientY};
    schedule();
  }, {passive:true});
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  motion.addEventListener('change', hide);
})();
