(()=>{
const root=document.querySelector('#ds-library');
const {examples,frames,assetPath}=JSON.parse(document.querySelector('#store-content').textContent);
const mos=!!examples.button;
const info={
 input:'Однострочное поле для короткого значения. При вводе подпись остаётся на месте, а текст ошибки появляется под полем и не заменяет введённое значение.',
 text:'Подпись называет данные, пример уточняет формат, а подсказка объясняет требование. Для проверки формы важно различать поле только для чтения и недоступное поле.',
 select:mos?'Для короткого справочника достаточно списка. Если выбор обязателен, сообщение под полем уточняет, что нужно выбрать, а рамка указывает место ошибки.':'При выборе одного значения в поле остаётся его название. Для нескольких значений предусмотрены теги. Пустое поле и поле с ошибочным выбором требуют разных подсказок.',
 textarea:'Поле для развёрнутого ответа. В многострочном тексте важно сохранить видимый фокус и оставить место для подсказки под нижней границей поля.',
 search:'Поиск помогает сузить список по запросу. Сравните пустое поле с введённым запросом и обратите внимание, что при ошибке текст можно прочитать и исправить.',
 timepicker:'Время можно ввести с клавиатуры или выбрать из списка. Формат ЧЧ:ММ виден до ввода, а при ошибке пользователь видит, какое значение нужно исправить.',
 range:'Два поля задают границы одного диапазона. Фокус показывает, какую границу редактирует пользователь. При переходе между полями первое значение остаётся видимым.',
 dropdown:'В коротком списке видны все варианты. В длинном скроллбар показывает положение пользователя, а поиск и кнопки в нижней части помогают уточнить и подтвердить выбор.',
 context:'Контекстное меню объединяет действия над выбранным объектом. Галочка отмечает выбор, переключатель меняет настройку, а недоступный пункт сохраняет своё место.',
 tree:'Иерархия папок и вложенных элементов. При переносе строки подсветка показывает, куда её можно поместить. Для переименования поле открывается на месте названия.',
 steps:'Индикатор разделяет процесс на этапы. Номер показывает текущую позицию, галочка отмечает завершение, а отдельный значок ошибки помогает найти шаг, который требует внимания.',
 card:'Карточка объединяет содержимое одного объекта. На ревью важно отличать краткую реакцию на нажатие от устойчивого состояния выбора. Для добавления объекта есть отдельный вариант.',
 accordion:'Заголовок остаётся видимым в обоих положениях блока. Для открытого и закрытого состояний отдельно показаны наведение и недоступность.',
 dialog:'Диалог запрашивает решение перед продолжением работы. Сравните простой вопрос, подтверждение с флажком и вариант, в котором нужно ввести причину.',
 modal:mos?'В длинном окне меняется положение содержимого. На ревью я проверяю, остаются ли доступны заголовок, закрытие и основные действия при прокрутке.':'Размер окна и площадь иллюстрации можно выбирать независимо. При сравнении вариантов важно проверить, сколько места остаётся для текста и основных действий.',
 table:mos?'Заголовок задаёт смысл столбца. Закрепление помогает сохранить контекст при прокрутке, а состояния ячейки разделяют наведение и выбор.':'В строках с длинными названиями текст переносится. Цветовая отметка строки сохраняет смысл и при наведении, поэтому пользователь видит статус во время работы с таблицей.',
 button:'В группе действий основная кнопка выделяет следующий шаг. Во время загрузки индикатор показывает, что запрос уже отправлен. Недоступное действие выглядит иначе.',
 checkbox:'Флажок поддерживает три значения. Если отмечена только часть вложенных пунктов, у родительского флажка вместо галочки появляется горизонтальная черта.',
 calendar:'Один месяц подходит для выбора даты. Два соседних месяца помогают задать период на стыке месяцев. Фокус, наведение и дни внутри диапазона показаны отдельно.',
 tabs:'Вкладки переключают разделы одного уровня. Подчёркивание отмечает открытый раздел, а рамка показывает, куда переместился фокус клавиатуры.',
 pages:'Полная версия позволяет перейти сразу к нужному номеру. В компактной версии остаются текущая страница, общее количество страниц и стрелки перехода.',
 alert:'Сообщение объясняет результат действия или предупреждает о последствиях. Помимо цвета, смысл передают иконка и заголовок.',
 palette:'Шкалы оттенков позволяют сравнить насыщенность и светлоту внутри каждой цветовой группы.',
 semantic:'Семантические цвета связывают оттенок с назначением. Здесь можно сравнить роли цвета для ошибки и успешного действия.',
 writing:'Принципы работы с текстом интерфейса. В начале сообщения стоит назвать результат, а затем объяснить следующий шаг.'
};
const groups=mos?{'Ввод и действия':'button text select checkbox calendar','Навигация и данные':'tabs table pages','Обратная связь':'modal alert','Цвета и семантика':'palette semantic','Редполитика':'writing'}:{'Поля формы':'input select textarea search timepicker range','Меню':'dropdown context','Окна':'dialog modal','Данные и навигация':'table tree steps card accordion'};
const all=mos?'text button select calendar checkbox tabs table pages modal alert palette semantic writing':'input dropdown table modal steps select tree search accordion context dialog timepicker card range textarea';
const el=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
function tabs(items,change){
 const bar=el('div','story-tabs');bar.setAttribute('role','tablist');
 function choose(i){Array.from(bar.children).forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});change(i)}
 items.forEach((name,i)=>{
  const b=el('button','',name);b.setAttribute('role','tab');b.onclick=()=>choose(i);
  b.onkeydown=e=>{
   const n=items.length;
   const next={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
   if(next!==undefined){e.preventDefault();choose(next);bar.children[next].focus()}
  };bar.append(b);
 });
 choose(0);return bar
}
const grid=el('div','ds-grid');
function popup(id){
 const box=el('dialog','ds-popup '+id),top=el('div','ds-head'),title=el('h2'),close=el('button','ds-close');
 title.id=id+'-title';box.setAttribute('aria-labelledby',title.id);
 close.setAttribute('aria-label','Закрыть');close.onclick=()=>box.close();
 box.onclick=e=>{if(e.target===box)box.close()};
 top.append(title,close);box.append(top);document.body.append(box);
 return {box,title}
}
const detail=popup('ds-detail');
function keyboardMode(enabled){
 for(const area of [root,detail.box])area.classList.toggle('ds-keyboard',enabled);
}
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'||e.key.startsWith('Arrow'))keyboardMode(true);
},true);
document.addEventListener('pointerdown',()=>keyboardMode(false),true);
const link=el('a','','Макеты в Figma ↗');link.target='_blank';link.rel='noopener';detail.title.after(link);
const body=el('div','ds-body');detail.box.append(body);
function picture(step){
 const f=frames[step.frame],img=new Image(),art=el('span','ds-art');
 img.src=assetPath+f.file;img.alt='';img.loading='lazy';
 if(/^(card[0-3]|context[01]|dropdown.|modal.|dialog[67]|timepicker3|mosmodal.|moscalendar[01])$/.test(step.frame))img.dataset.margin='';
 img.style.maxWidth=Math.max(f.width/2,Math.min(f.width,160))+'px';
 if(f.file.endsWith('.svg')||f.file==='21.png')img.style.maxWidth='100%';
 if(step.lines&&f.contentWidth){
  art.classList.add('ds-scheme');
  art.style.aspectRatio=f.contentWidth+'/'+f.height;
  art.style.width=Math.min(560,440*f.contentWidth/f.height)+'px';
  img.style.width=(100*f.width/f.contentWidth)+'%';
 }
 art.append(img);return art;
}
function show(k,index){
 const ex=examples[k];detail.title.textContent=ex.name;link.href=ex.figma;
 body.replaceChildren(el('div','ds-info',info[k]));
 function section(steps){
  const cards=el('div','ds-states');body.append(cards);
  if(steps===ex.docs)cards.classList.add('ds-docs');
  for(const step of steps){
   const name=step.label.split(' · ').pop(),btn=el('div','ds-state');
   btn.append(el('b','',name));
   if(step.lines){
    for(const line of step.lines)btn.append(el(line==='Когда использовать'?'strong':'p','',line));
    if(step===steps[1])btn.append(picture(step));
   }else btn.append(picture(step));
   cards.append(btn);
  }
  return cards;
 }
 const list=section(ex.steps);
 if(ex.docs){body.append(el('h3','','Документация'));section(ex.docs);
  if(ex.docLink){
   const source=el('a','ds-source',document.documentElement.lang==='en'?'Documentation in Figma ↗':'Документация в Figma ↗');
   source.href=ex.docLink;source.target='_blank';source.rel='noopener';body.append(source)
  }
 }
 detail.box.showModal();detail.box.scrollTop=0;
 if(index>0&&list.children[index])list.children[index].scrollIntoView({block:'nearest'});
}
const filters=tabs(['Все',...Object.keys(groups)],i=>{
 const keys=(i?Object.values(groups)[i-1]:all).split(' ');
 grid.replaceChildren(...keys.map((k,n)=>{
  const ex=examples[k],wide=keys.length%3===2&&n<2||keys.length%3===1&&n<4||!i&&keys.length===15&&[0,1,5,6,10,11].includes(n);
  const btn=el('button','ds-tile'+(wide?' wide':''));
  const cover=(mos?{select:1,checkbox:1,table:0,alert:2}:{input:3,select:3,textarea:2,range:3,timepicker:4,steps:1,dropdown:4,dialog:3,card:5})[k]||0;
  btn.append(el('b','',ex.name),el('span','ds-info',ex.steps.length+(ex.steps.length>4?' вариантов':' примера')),picture(ex.steps[cover]));
  btn.dataset.component=k;btn.onclick=()=>show(k);return btn
 }));
});
root.append(filters,grid);
function restore(){
 const m=location.hash.match(/^#case-([a-z]+)-(\d+)$/);
 if(m&&examples[m[1]]){root.scrollIntoView();show(m[1],Number(m[2]))}
}
window.addEventListener('hashchange',restore);
if(location.hash.startsWith('#case-'))requestAnimationFrame(restore);
})();
