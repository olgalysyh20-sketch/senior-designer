(()=>{
const menu=document.querySelector('portfolio-menu')
document.addEventListener('DOMContentLoaded',()=>{
 const nav=menu.shadowRoot
 nav?.getElementById('portfolio')?.removeAttribute('aria-current')
 nav?.querySelector('[href="learning.html"]')?.setAttribute('aria-current','page')
})
const hero=document.querySelector('.course-hero'),story=hero.querySelector('.course-story')
function build(lesson){
const intro=lesson.querySelector('.lesson-intro'),second=lesson.id==='lesson7'
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n}
const cover=el('div','journal-cover')
cover.innerHTML=`<div><div class="kicker">Статьи   /   Проектирование</div><h1>От брифа<br>до макета</h1><p></p><div class="facts">Статья   ·   7 разделов   ·   Практика</div><div class="actions"><a href="#article-start">Читать материал ↓</a></div></div>
<div class="scene" aria-hidden="true">
<div class="sheet"><small>МОЙ ГОРОД　 /　 СЦЕНАРИЙ</small><b>Путь обращения</b><div class="route"><span>Заявка</span><i>→</i><span>Проверка</span><i>→</i><span>Ответ</span></div><div class="wire"></div></div>
<div class="ticket"><small>Обращение № 248</small><b>Освещение во дворе</b><div class="progress"></div><strong>В работе</strong><small>Заявка у исполнителя</small></div>
<div class="pin">✓　Бриф готов</div></div>`
const lead=intro?.querySelector('p');cover.querySelector('p').remove()
if(second){
 cover.querySelector('.kicker').textContent='Статьи   /   Исследования'
 cover.querySelector('h1').innerHTML='Проверка<br>гипотез'
 const labels=['ИССЛЕДОВАНИЕ','Проверка гипотезы','Вопрос','Метод','Вывод','Тест прототипа','Поиск обращения','Наблюдение','Как житель находит ответ?','✓　План готов']
 cover.querySelectorAll('.sheet small,.sheet b,.route span,.ticket small,.ticket b,.ticket strong,.pin').forEach((n,i)=>n.textContent=labels[i])
}
 intro.remove()
hero.append(cover)
const article=el('article','journal'),toc=el('nav','chapters'),toggle=el('button','toc-toggle','Содержание'),links=el('div','toc-links')
toc.append(toggle,links);toggle.setAttribute('aria-expanded','false')
toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(!toc.classList.toggle('collapsed')))
toc.classList.add('collapsed')
const motion=matchMedia('(prefers-reduced-motion:no-preference)').matches
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 observer.unobserve(target)
 if(motion)target.animate([{opacity:0,translate:'0 18px'}, {opacity:1,translate:'0 0'}],{duration:540,easing:'ease-out'})
}))
const headings=second?['Введение','Формулировка гипотезы','Проверка проблемы','Проверка решения','Практическое задание','Итог урока','Глоссарий']:['Введение','Бриф и входные данные','Дизайн-система','Уровни макетов','Практическое задание','Итог урока','Глоссарий']
function fold(title,body,hint){
 const d=el('details','extra'),s=el('summary',''),wrap=el('div','fold-body')
 s.append(el('span','',title));if(hint)s.firstChild.append(el('small','',hint))
 wrap.append(...body);d.append(s,wrap)
 s.onclick=e=>{
 e.preventDefault()
 if(d.busy)return
 const closing=d.open;d.open=true
 if(!motion){d.open=!closing;return}
 d.busy=true
 wrap.animate([{height:'0px',opacity:0,transform:'translateY(8px)'},{height:wrap.offsetHeight+'px',opacity:1,transform:'none'}],{duration:390,direction:closing?'reverse':'normal',easing:'cubic-bezier(.25,.65,.3,1)'}).onfinish=()=>{d.open=!closing;d.busy=false}
 }
 return d
}
const sections=[...lesson.querySelectorAll(':scope>details')].map((block,i)=>{
 const section=el('section','part'),num='0'+(i+1),link=el('a','',headings[i])
 section.id=(second?'hypothesis-':'chapter-')+num;link.href='#'+section.id;link.dataset.num=num;links.append(link)
 link.onclick=()=>{toc.classList.add('collapsed');toggle.setAttribute('aria-expanded','false')}
 const text=block.querySelector('.reading')||el('div','reading'),title=el('h2','',block.querySelector('summary').textContent)
 section.append(el('div','kicker',num+' / 0'+headings.length),title,text);article.append(section);block.remove()
 title.textContent=link.textContent
 observer.observe(title)
if(i===0&&lead)text.prepend(lead);if(i===1){
 const quote=el('blockquote','insight',second?'Какое поведение пользователя подтвердит гипотезу? До исследования решите, какой результат заставит вас пересмотреть решение.':'Дизайн начинается с понимания задачи. До первого макета определите, кому вы помогаете и какой результат нужен человеку.')
 text.firstElementChild.after(quote)
 const list=el('div','check')
 for(const t of second?['Аудитория определена','Проблема описана','Метод выбран','Критерий проверки понятен']:['Проблема понятна','Пользователь определён','Сценарий описан','Ограничения учтены']){
 const row=el('label',''),box=el('input','');box.type='checkbox';row.append(box,t);list.append(row)}
 text.append(fold(second?'Можно начинать проверку?':'Готовы ли вы к первому макету?',[list],second?'Сверьте план исследования':'Проверьте четыре пункта брифа'))
 }
 if(i===5)text.firstElementChild.classList.add('insight')
 for(const h of text.querySelectorAll(':scope>h3')){
 const name=h.innerText||h.textContent
 if(!/^(Рабочая ситуация|На практике|Кейс-тест|Связь с|Сквозно|Сквозные|Практическая логика)/.test(name))continue
 const group=[]
 for(let n=h.nextElementSibling;n&&n.tagName!=='H3'&&!n.matches('details,.lesson-art,.insight');n=n.nextElementSibling)group.push(n)
 if(group.length)h.replaceWith(fold(name,group,name.startsWith('Кейс')?'Примите решение и сверьте ответ':name==='Рабочая ситуация'?'Разберите пример из проектной работы':''))
 }
 for(const fig of text.querySelectorAll('figure')){
  observer.observe(fig)
  const title=fig.querySelector('button')?.dataset.title
  if(title&&!fig.querySelector('figcaption'))fig.append(el('figcaption','caption',title))
 }
 return section
})
lesson.prepend(toc,article)
 const picker=document.createElement('select')
 picker.className='chapter-picker'
 const caption=document.createElement('span')
 caption.className='chapter-label'
 caption.id=(toc.parentElement?.id||lesson.id)+'-contents'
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
 
const terms={'гипотеза':'Предположение, которое можно проверить.','прототип':'Модель интерфейса для проверки сценария.','бриф':'Краткое описание задачи, аудитории, цели и ограничений.','UI':'Визуальные элементы интерфейса.','UX':'Опыт человека при использовании продукта.','дизайн-система':'Общие правила и компоненты для создания интерфейсов.'}
for(const [term,desc] of Object.entries(terms)){
 const walker=document.createTreeWalker(article,NodeFilter.SHOW_TEXT)
 let n
 while(n=walker.nextNode()){
 if(!n.parentElement.matches('.reading>p'))continue
 const m=new RegExp('(?<![а-яa-z])'+term+'(?![а-яa-z])','i').exec(n.data)
 if(!m)continue
 const t=n.splitText(m.index);t.splitText(term.length)
 const btn=el('button','term',t.data);btn.dataset.tip=desc;btn.setAttribute('aria-label',t.data+'. '+desc)
 btn.onclick=()=>btn.focus();t.replaceWith(btn);break
 }
}
const scene=cover.querySelector('.scene')
function paint(){
 if(lesson.hidden)return
 const idx=sections.reduce((v,s,i)=>s.getBoundingClientRect().top<innerHeight*.38?i:v,0)
 if(document.activeElement!==picker)picker.selectedIndex=idx
 if(!links.children[idx]?.hasAttribute('aria-current')){
    links.querySelector('[aria-current]')?.removeAttribute('aria-current')
    links.children[idx]?.setAttribute('aria-current','location')
  }
 if(motion&&scrollY<innerHeight)scene.style.setProperty('--shiftY',scrollY*.06+'px')
}
addEventListener('scroll',paint,{passive:true});paint()
if(motion)hero.addEventListener('pointermove',e=>{if(!lesson.hidden)scene.style.setProperty('--shiftX',(e.clientX/innerWidth-.5)*24+'px')})
return {lesson,cover,paint}
}
const tabs=document.querySelector('.lesson-switch');tabs.id='article-start'
const pages=['lesson6','lesson7'].map(id=>build(document.getElementById(id)))
document.body.classList.add('first-lesson')
hero.querySelector('#materials-title').hidden=true
const compactArticle=matchMedia('(max-width:980px),(pointer:coarse) and (max-height:500px)')
const articleHeader=document.querySelector('portfolio-menu')?.shadowRoot?.querySelector('nav')
const lessonBar=document.createElement('div')
lessonBar.className='lesson-bar'
tabs.before(lessonBar)
lessonBar.append(tabs)
for(const page of pages){
 page.contents=page.lesson.querySelector('.chapters')
 page.anchor=document.createComment('contents')
 page.contents.before(page.anchor)
}
function placeContents(){
 for(const page of pages){
  if(compactArticle.matches&&!page.lesson.hidden)lessonBar.append(page.contents)
  else page.anchor.after(page.contents)
 }
 measureArticle()
}
compactArticle.addEventListener('change',placeContents)
function measureArticle(){
 const header=articleHeader?.offsetHeight||64
 const top=header+tabs.offsetHeight
 const contents=pages.find(page=>!page.lesson.hidden)?.contents
 const style=lessonBar.parentElement.style
 style.setProperty('--article-header',header+'px')
 style.setProperty('--article-toc',top+'px')
 style.setProperty('--article-offset',top+(contents?.offsetHeight||0)+12+'px')
}
const articleResize=new ResizeObserver(measureArticle)
for(const element of [articleHeader,tabs,...pages.map(p=>p.lesson.querySelector('.chapters'))]){
 if(element)articleResize.observe(element)
}
function show(id){
 chooseLesson(id)
 placeContents()
 for(const {lesson,cover,paint} of pages){
  cover.hidden=lesson.hidden
  if(!lesson.hidden){
   cover.querySelector('.facts').before(story)
   document.title=cover.querySelector('h1').innerText.replace(/\s+/g,' ')+ (document.body.hasAttribute('data-journal-preview') ? ' · Черновик' : ' · Статьи') + ' — Ольга Лысых'
   paint()
  }
 }
}
function route(){
 if(new URLSearchParams(location.search).get('topic')==='guides'||/^#guide(s|-)/.test(location.hash))history.replaceState(null,'',location.pathname)
 const hash=location.hash.slice(1),target=document.getElementById(hash)
 show(target?.closest('.lesson')?.id||new URLSearchParams(location.search).get('topic')||hash)
 if(target?.matches('.part'))target.scrollIntoView({behavior:'instant'})
}
choices.forEach(b=>b.onclick=()=>{
 const id=b.getAttribute('aria-controls')
 history.replaceState(null,'','?topic='+id+'#article-start')
 show(id);(compactArticle.matches?document.getElementById(id):tabs).scrollIntoView({behavior:'instant'})
})
route();addEventListener('popstate',route)
})()

// Use the current language of the column headers in narrow layouts.
for (const table of document.querySelectorAll('.lesson-table table')) {
  if (!table.tHead) continue
  const labelCells = () => {
    const headers = table.tHead.rows[0].cells
    for (const cell of table.querySelectorAll('tbody td')) {
      cell.dataset.column = headers[cell.cellIndex]?.textContent.trim() || ''
    }
  }
  labelCells()
  new MutationObserver(labelCells).observe(table.tHead, {subtree:true, characterData:true, childList:true})
}
