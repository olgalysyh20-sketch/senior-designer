(() => {
  const modal = document.querySelector('#map');
  const area = modal.querySelector('.diagram');
  const select = modal.querySelector('select');
  const model = document.querySelector('#model').textContent.trim();
  const intro = document.querySelector('#intro');
  new ResizeObserver(() => {
    intro.style.setProperty('--sky-depth', Math.round(intro.offsetHeight * 1.46) + 'px');
  }).observe(intro);
  let canvas, registry, highlighted;
  function focusStep() {
    if (!canvas || !modal.open) return;
    if (highlighted) canvas.removeMarker(highlighted,'active-step');
    highlighted = null;
    if (select.value === 'all') return canvas.zoom('fit-viewport', 'auto');
    const [x,y] = select.value.split(',').map(Number);
    const id = select.selectedOptions[0].dataset.task;
    const candidates = registry.filter(e => !e.labelTarget && ['bpmn:UserTask','bpmn:SendTask','bpmn:ExclusiveGateway'].includes(e.type));
    const distance = e => Math.hypot(e.x+e.width/2-x,e.y+e.height/2-y);
    highlighted = id ? registry.get(id) : candidates.sort((a,b)=>distance(a)-distance(b)).find(e=>distance(e)<110);
    if (highlighted) canvas.addMarker(highlighted,'active-step');
    const scale = Math.min(1.45, Math.max(.96, area.clientWidth / 880));
    const width = area.clientWidth / scale, height = area.clientHeight / scale;
    canvas.viewbox({x:x-width/2,y:y-height/2,width,height});
  }
  document.querySelector('.view-flow').onclick = async () => {
    modal.showModal();
    if (!canvas) {
      const viewer = new BpmnJS({container:area});
      await viewer.importXML(model);
      registry = viewer.get('elementRegistry');
      canvas = viewer.get('canvas');
    }
    focusStep();
  };
  select.onchange = focusStep;
  modal.querySelector('.dismiss').onclick = () => modal.close();
  modal.querySelectorAll('[data-zoom]').forEach(button => {
    button.onclick = () => {
      if (canvas) canvas.zoom(Math.min(4,Math.max(.04,canvas.zoom()*Number(button.dataset.zoom))), 'auto');
    };
  });
  area.onkeydown = event => {
    const delta = {ArrowUp:[0,80],ArrowDown:[0,-80],ArrowLeft:[80,0],ArrowRight:[-80,0]}[event.key];
    if (!delta || !canvas) return;
    event.preventDefault();
    canvas.scroll({dx:delta[0],dy:delta[1]});
  };
  window.addEventListener('resize',focusStep);
})();

(async()=>{
 const system=location.pathname.includes('system')
 const indices=system?[0,1,3,4,5,7,8,3,11,10,12]:[0,3,5,7,8,11,13,15,16,17]
 const roles=system?['Продуктовый дизайнер и дизайнер дизайн-системы','Дизайнер дизайн-системы','Дизайнер компонента','Автор и участники дизайн-сессии','Дизайнер и веб-разработчик','Автор и ревьюер','Дизайнер и разработчик','Продуктовый дизайнер и дизайнер дизайн-системы','Дизайнер','Дизайнер','Дизайнер и веб-разработчик']:['Руководитель и дизайнер','Дизайнер и исследователь','Продуктовый дизайнер','Дизайнер и заказчик','Дизайнер и веб-разработчик','Дизайнер и заказчик','Автор и ревьюер','Дизайнер и разработчик','Продуктовые команды','Дизайнер']
 const select=document.querySelector('#map select')
 const names=system?['Анализ задачи','Данных достаточно','Создание/доработка','Проведение дизайн-сессии','Техническое ревью','Дизайн-чек','Фиксация итогов','Создание/доработка','Формирование глоссария','Фиксация причин','Проведение дизайн-ревью']:['Экспресс-анализ','Определение необходимости','Создание макетов','Проведение внешнего','Техническое ревью','Согласование целевого','Дизайн-чек','Проведение дизайн-ревью','Формирование запроса','Фиксация причин']
 const items=[...document.querySelectorAll('#catalog details,#branches details')]
 const block=document.createElement('div')
 block.className='stage-map'
 block.innerHTML='<div class="mini" inert></div><div class="mini-foot"><span></span><button type="button" class="jump-map">Открыть на схеме ↗</button></div>'
 items[0].append(block)
 const mini=block.firstChild
 const strip=document.createElement('div')
 strip.style.cssText='max-width:100%;min-width:0;overflow-x:auto'
 // Let the page paint before importing the diagram.
 if(!location.hash)await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 const viewer=new BpmnJS({container:mini})
 await viewer.importXML(document.querySelector('#model').textContent.trim())
 const canvas=viewer.get('canvas'),tasks=viewer.get('elementRegistry').filter(e=>!e.labelTarget && ['bpmn:UserTask','bpmn:SendTask','bpmn:SubProcess','bpmn:ExclusiveGateway'].includes(e.type))
 const registry=viewer.get('elementRegistry')
 const elements=registry.getAll()
 function isolateStep(task,left,top,width,height){
  const inside=({x,y,width:w=0,height:h=0})=>x>=left+4 && y>=top+4 && x+w<=left+width-4 && y+h<=top+height-4
  const visible=new Set([task])
  for(const node of visible){
   for(const edge of [...(node.incoming||[]),...(node.outgoing||[])]){
    if(edge.type!=='bpmn:SequenceFlow'||!edge.waypoints.every(inside)||!edge.labels.every(inside))continue
    const next=edge.source===node?edge.target:edge.source
    if(!next||!inside(next)||!next.labels.every(inside))continue
    visible.add(edge)
    visible.add(next)
   }
  }
  for(const el of elements){
   const gfx=registry.getGraphics(el)
   if(!gfx||el===canvas.getRootElement())continue
   const show=el.labelTarget?visible.has(el.labelTarget)&&inside(el):visible.has(el)
   const visual=gfx.querySelector(':scope > .djs-visual')
   if(visual)visual.style.display=show?'':'none'
  }
 }
 let current
 function show(i){
  if(i<0||!items[i].open)return
  if(block.parentNode!==items[i])items[i].append(block)
  block.querySelector('span').textContent=roles[i]
  const [x,y]=select.options[indices[i]].value.split(',').map(Number)
  const dist=t=>Math.hypot(t.x+t.width/2-x,t.y+t.height/2-y)
  const task=tasks.find(t=>t.businessObject.name?.startsWith(names[i]))||tasks.sort((a,b)=>dist(a)-dist(b))[0]
  if(current)canvas.removeMarker(current,'active-step')
  current=task;canvas.addMarker(task,'active-step')
  // Include the complete review loop, both outcomes and the incoming event.
  if(['Activity_1qyfhxw','Activity_0b8p48l'].includes(task.id)){
   const nodes=new Set([task]),parts=[]
   for(const node of nodes){
    parts.push(node,...node.labels)
    for(const edge of [...node.incoming,...node.outgoing]){
     if(edge.type!=='bpmn:SequenceFlow')continue
     nodes.add(edge.source)
     nodes.add(edge.target)
     parts.push(...edge.waypoints,...edge.labels)
    }
   }
   const x0=Math.min(...parts.map(p=>p.x)),y0=Math.min(...parts.map(p=>p.y))
   const dx=Math.max(...parts.map(p=>p.x+(p.width||0)))-x0
   const dy=Math.max(...parts.map(p=>p.y+(p.height||0)))-y0
   if(!strip.contains(mini)){
    mini.replaceWith(strip)
    strip.append(mini)
    strip.scrollLeft=0
   }
   const zoom=Math.max(.76,Math.min(1.45,(strip.clientWidth-40)/dx))
   mini.style.width=Math.ceil(Math.max(strip.clientWidth,dx*zoom+40))+'px'
   mini.style.minHeight=Math.ceil(dy*zoom+76)+'px'
   const w=mini.clientWidth/zoom,h=mini.clientHeight/zoom
   const left=x0+(dx-w)/2,top=y0+(dy-h)/2+16/zoom
   isolateStep(task,left,top,w,h)
   canvas.resized()
   canvas.viewbox({x:left,y:top,width:w,height:h})
  }else{
  if(strip.contains(mini)){
   strip.replaceWith(mini)
   mini.style.width=''
  }
  const width=mini.clientWidth,height=mini.clientHeight
  if(!width||!height)return
  const scale=Math.min(1.45,(width-32)/324,Math.max(1,(width-36)/700))
  mini.style.minHeight=Math.ceil(160*scale+44)+'px'
  const availableHeight=mini.clientHeight
  const bounds=[task,...task.labels]
  const fit=parts=>{
   const l=Math.min(...parts.map(p=>p.x)),r=Math.max(...parts.map(p=>p.x+(p.width||0)))
   const t=Math.min(...parts.map(p=>p.y)),b=Math.max(...parts.map(p=>p.y+(p.height||0)))
   const capacity=Math.min((width-32)/(r-l),(availableHeight-64)/(b-t))
   return [(l+r)/2,(t+b)/2,width/scale,availableHeight/scale,capacity]
  }
  for(const edge of [...task.outgoing,...task.incoming]){
   if(edge.type!=='bpmn:SequenceFlow')continue
   const other=edge.source===task?edge.target:edge.source
   const extra=[other,...other.labels,...edge.waypoints,...edge.labels]
   if(fit([...bounds,...extra])[4]>=scale)bounds.push(...extra)
  }
  const [cx,cy,w,h]=fit(bounds)
  const to=cx-w/2,top=cy-h/2
  isolateStep(task,to,top,w,h)
  // The fragment bounds are in diagram coordinates. Hidden SVG nodes can still
  // report screen rectangles in WebKit, so use only the selected model bounds.
  canvas.resized()
  canvas.viewbox({x:to,y:top,width:w,height:h})
  }
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
   mini.animate([{opacity:.4},{opacity:1}],{duration:280,easing:'ease-out'})
  const jump=block.querySelector('.jump-map')
  jump.setAttribute('aria-haspopup','dialog')
  jump.setAttribute('aria-label','Открыть на схеме — '+items[i].querySelector('summary').textContent)
  jump.onclick=()=>{
   select.selectedIndex=indices[i]
   const option=select.options[indices[i]]
   option.dataset.task=task.id
   option.value=[task.x+task.width/2,task.y+task.height/2].join(',')
   document.querySelector('.view-flow').click()
  }
 }
 items.forEach((item,i)=>item.addEventListener('toggle',()=>{if(item.open)show(i);else if(item.contains(block))show(items.findIndex(d=>d.open))}))
 show(items.findIndex(d=>d.open))
 let scheduled=false
 const refresh=()=>{
  if(scheduled)return
  scheduled=true
  requestAnimationFrame(()=>{scheduled=false;show(items.findIndex(d=>d.open))})
 }
 const observer=new ResizeObserver(refresh)
 observer.observe(mini)
 observer.observe(strip)
 window.addEventListener('pageshow',refresh)
 document.fonts.ready.then(refresh)
})()
