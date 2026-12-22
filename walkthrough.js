function initWalkthrough(){
    const reader = document.querySelector('#reader');
    const guide = document.querySelector('#walkthrough');
    const points = JSON.parse(guide.textContent);
    const targets=JSON.parse(guide.dataset.targets||'{}');
    const lengths = JSON.parse(guide.dataset.lengths);

    const figure = reader.querySelector('figure');
    const dialog = document.querySelector('#case dialog');
    const copy = reader.querySelector('.copycase');
    const toggle = document.createElement('button');
    toggle.type='button';
    toggle.className='walk-toggle';
    toggle.setAttribute('aria-controls','walk-loop');
    toggle.innerHTML='<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="9" stroke="currentColor"/><path fill="currentColor" d="M8 6.3L14 10 8 13.7Z"/></svg><span></span>';
    const stage = document.createElement('div');
    stage.id='walk-loop';
    stage.hidden=true;
    stage.setAttribute('aria-hidden','true');
    if(copy) figure.prepend(copy);

    const english=()=>document.documentElement.lang==='en';
    const arrow='<svg aria-hidden="true" width="24" height="28" viewBox="0 0 24 28"><path transform="translate(-2 -2)" d="M2 2L21 15L13 16L18 24L13 27L8 18L2 24Z" fill="#082d75" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg>';
    let catalog, timer, run=0;
    function screens(id){
      if(guide.dataset.project==='Cloud') return flows[id].map(a=>[assets[a[0]],a[2]]);
      if(guide.dataset.project==='VKS') return scenes[id].slice(4).map(a=>[frames[a[0]],a[2]]);
      catalog ??= JSON.parse(document.getElementById('store-content').textContent);
      return catalog.examples[id].steps.map(({frame})=>{
        const item=catalog.frames[frame];
        return [(catalog.assetPath||'assets/store/')+item.file,item.title];
      });
    }
    let paused=false, remaining=0, deadline=0, pending=null;
    function updateToggle(){
      const playing=!stage.hidden && !paused;
      toggle.querySelector('span').textContent=stage.hidden ?
        (english()?'Play walkthrough':'Смотреть сценарий') : paused ?
        (english()?'Resume':'Продолжить') : (english()?'Pause':'Приостановить');
      toggle.querySelector('path').setAttribute('d',playing?'M7 6H9V14H7Z M11 6H13V14H11Z':'M8 6.3L14 10 8 13.7Z');
    }
    function scheduleFrame(next,delay){
      pending=next;
      remaining=delay;
      if(paused){
        stage.getAnimations({subtree:true}).forEach(a=>a.pause());
        return;
      }
      deadline=performance.now()+delay;
      timer=setTimeout(()=>{pending=null;next()},delay);
    }
    let loopStep = -1;
    function closeLoop(){
      run++;
      clearTimeout(timer);
      pending=null;
      paused=false;
      figure.classList.remove('playing');
      stage.hidden=true;
      stage.replaceChildren();
      updateToggle();
    }
    toggle.onclick=()=>{
      if(!stage.hidden){
        paused=!paused;
        if(paused){
          clearTimeout(timer);
          if(pending) remaining=Math.max(0,deadline-performance.now());
        }else if(pending) scheduleFrame(pending,remaining);
        for(const animation of stage.getAnimations({subtree:true})){
          if(paused && animation.playState==='running') animation.pause();
          else if(!paused && animation.playState==='paused') animation.play();
        }
        updateToggle();
        return;
      }
      scene=reader.dataset.scene;
      if(!scene)return;
      const seq=screens(scene), token=++run;
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      figure.classList.add('playing');
      stage.hidden=false;
      updateToggle();
      const sheet=document.createElement('div');
      const pointer=document.createElement('div');
      pointer.className='walk-demo';
      pointer.innerHTML=arrow;
      sheet.append(pointer);
      stage.append(sheet);
      function play(i){
        if(token!==run)return;
        pointer.hidden=true;
        pointer.getAnimations().forEach(a=>a.cancel());
        loopStep=i;
        if (+reader.dataset.step !== i) figure.querySelectorAll('.steps button')[i].click();
        const next=()=>i+1<seq.length?play(i+1):closeLoop();
        // Keep the previous frame at its own size while the next file decodes.
        const image=new Image();
        image.alt='';
        image.style.setProperty('display','none','important');
        const ready=()=>{
          if(!image.complete||!image.naturalWidth||!image.hasAttribute('data-reviewed'))return;
          review.disconnect();
          image.onload=null;
          if(token!==run)return;
          for(const old of sheet.querySelectorAll('img'))if(old!==image)old.remove();
          image.style.removeProperty('display');
          const aspect=image.naturalWidth/image.naturalHeight;
          const longPage=aspect<.35;
          const tall=aspect<1.1;
          const ratio=stage.clientWidth/stage.clientHeight || 1.6;
          const scale=Number(figure.style.getPropertyValue('--layout-scale'));
          const width=figure.classList.contains('long-layout') ? scale :
            figure.classList.contains('size-comparison') ? Math.min(scale,aspect/ratio) :
            longPage ? Math.min(1,Math.max(.54,aspect*2.4)) : tall?Math.min(1,aspect*2.4):Math.min(1,aspect/ratio);
          const height=width*ratio/aspect;
          sheet.style.width=width*100+'%';
          sheet.style.height=height*100+'%';
          sheet.getAnimations().forEach(a=>a.cancel());
          const point=points[scene]?.[i];
          const target=point?.[0]!=null && i+1<seq.length;
          const duration=longPage ? Math.min(29000,Math.max(4500,height*1450)) : tall?4500:2650;
          const focus=target ? point[1]/100 : 1;
          const offset=height>1 ? Math.min(1-1/height,Math.max(0,focus-.5/height))*100 : 0;
          if(height>1)sheet.animate([{transform:'translateY(0)'},{transform:'translateY(-'+offset+'%)',offset:longPage ? 0.89 : 0.65},{transform:'translateY(-'+offset+'%)'}],{duration:reduced?0:duration,fill:'forwards',easing:longPage?'linear':'ease-in-out'});
          if(target){
            sheet.append(pointer);
      stage.append(sheet);
            const [x,y]=point;
            for(const marker of ["comment-menu","expand-upload","collapse-upload"])pointer.classList.toggle(marker,point[4]===marker);
            pointer.style.left=x+'%';
            pointer.style.top=y+'%';
            pointer.querySelector('svg').style.rotate=(x>85?(y>80?180:90):y>80?-90:0)+'deg';
            pointer.hidden=false;
            if(!reduced)pointer.animate([{opacity:0,transform:'translate('+(x>50?-55:55)+'px,35px)'},{opacity:1,transform:'none'}],{duration:760,delay:duration-1990,fill:'backwards',easing:'ease-out'});
          }
          scheduleFrame(next,duration);
        };
        const review=new MutationObserver(ready);
        review.observe(image,{attributes:true,attributeFilter:['data-reviewed']});
        image.onerror=()=>{review.disconnect();if(token===run)closeLoop()};
        image.onload=ready;
        image.src=seq[i][0];
        sheet.prepend(image);
      }
      const start=Number(reader.dataset.step)||0;
      play(start===seq.length-1 ? 0 : start);
    };
    const note = document.createElement('div');
    note.className = 'walk-note';
    let picture, mainPoint, scene;
    const mobile=matchMedia('(max-width:760px), (pointer:coarse) and (max-height:500px)');
    const dots=document.createElement('div');
    dots.className='frame-dots';
    dots.setAttribute('role','group');
    function stepBy(delta, zoom=false){
      if(!stage.hidden)closeLoop();
      const target=Number(reader.dataset.step)+delta;
      if(!zoom && figure.querySelectorAll('.steps button')[target]){
        figure.querySelectorAll('.steps button')[target].click();
        return;
      }
      const direction=delta>0?'last':'first';
      const arrow=zoom?dialog.querySelector(delta>0?'.nextZoom':'.prevZoom'):figure.querySelector('.bar button:'+direction+'-of-type');
      for(let i=0;i<Math.abs(delta);i++)arrow?.click();
    }
    function syncDots(){
      const count=lengths[reader.dataset.scene]||0;
      const index=Number(reader.dataset.step);
      for(const button of [figure.querySelector('.bar button:first-of-type'),dialog.querySelector('.prevZoom')])if(button)button.disabled=index===0;
      for(const button of [figure.querySelector('.bar button:last-of-type'),dialog.querySelector('.nextZoom')])if(button)button.disabled=index>=count-1;
      if(count<2){dots.remove();return}
      if(dots.parentNode!==figure)figure.append(dots);
      dots.setAttribute('aria-label',english()?'Screens':'Экраны');
      if(dots.childElementCount!==count){
        dots.replaceChildren();
        for(let i=0;i<count;i++){
          const dot=document.createElement('button');
          dot.type='button';
          dot.onclick=()=>stepBy(i-Number(reader.dataset.step));
          dots.append(dot);
        }
      }
      Array.from(dots.children).forEach((dot,i)=>{
        dot.setAttribute('aria-label',english()?'Screen '+(i+1)+' of '+count:'Экран '+(i+1)+' из '+count);
        dot.setAttribute('aria-current',String(i===Number(reader.dataset.step)));
      });
    }
    mobile.addEventListener('change',syncDots);
    // Share pointer tracking across touch and mouse input.
    const reduceSwipe=matchMedia('(prefers-reduced-motion: reduce)');
    for(const host of [figure,dialog]){
      let drag, skipClick=false, settling;
      const zoom=host===dialog;
      const surface=e=>!host.classList.contains('large') &&
        e.target.closest('img,.walk-point,#walk-loop,.viewport');
      // Keep native vertical scrolling, but bypass older per-image swipe handlers.
      for(const type of ['touchstart','touchend']){
        host.addEventListener(type,e=>{if(surface(e))e.stopPropagation()},{capture:true,passive:true});
      }
      host.addEventListener('dragstart',e=>{if(surface(e))e.preventDefault()},true);
      host.addEventListener('click',e=>{
        if(skipClick && e.detail){
          skipClick=false;
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },true);
      host.addEventListener('pointerdown',e=>{
        skipClick=false;
        if(!e.isPrimary || e.button!==0 || !surface(e) || window.visualViewport?.scale>1)return;
        settling?.finish();
        const count=lengths[reader.dataset.scene];
        if(!(count>1))return;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,count};
        e.target.setPointerCapture(e.pointerId);
      },true);
      function startSlide(d){
        if(!stage.hidden)closeLoop();
        const img=zoom?dialog.querySelector('img'):picture;
        const view=zoom?null:img.closest('.viewport');
        const box=(view||img).getBoundingClientRect();
        const layer=document.createElement('div');
        layer.className='screen-slide';
        layer.style.cssText='position:fixed;overflow:hidden;pointer-events:none;z-index:11;background:var(--night,white);'+
          'left:'+box.left+'px;top:'+box.top+'px;width:'+box.width+'px;height:'+box.height+'px;border-radius:'+getComputedStyle(img).borderRadius;
        layer.setAttribute('aria-hidden','true');
        const track=document.createElement('div');
        track.style.cssText='display:flex;width:100%;height:100%;will-change:transform';
        const seq=screens(reader.dataset.scene),index=Number(reader.dataset.step);
        for(const offset of [-1,0,1]){
          const at=Math.max(0,Math.min(d.count-1,index+offset));
          const cell=document.createElement('div');
          cell.style.cssText='display:flex;flex:0 0 100%;height:100%;overflow:hidden;justify-content:center;align-items:flex-start';
          const slide=new Image();
          slide.src=offset?seq[at][0]:img.currentSrc||img.src;
          slide.style.cssText='flex:none;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;clip-path:inset(0 round 10px);margin:auto';
          // Match the resting layout, including scrollable, full-height pages.
          const compare=figure.classList.contains('size-comparison');
          const frame=catalog?.frames[catalog.examples[reader.dataset.scene].steps[at].frame];
          const long=compare?figure.classList.contains('long-layout'):
            frame?frame.height>frame.width*.95:reader.classList.contains('adaptive');
          if(!view){
            slide.style.width='100%';
            slide.style.height='100%';
            slide.style.objectPosition='center top';
          }else{
            if(long||compare){
              slide.style.width='100%';
              slide.style.margin='0 auto';
              slide.style.objectPosition='center top';
            }
            if(long)slide.style.maxHeight='none';
            if(compare){
              const sizes=[...figure.querySelectorAll('.steps button')].map(b=>Number(b.textContent.trim().match(/^(?:EN\s+|RU\s+)?(\d{3,4})(?:\s*px)?$/i)?.[1]));
              slide.style.width=(100*sizes[at]/Math.max(...sizes))+'%';
            }
            if(!offset){
              slide.style.width=img.clientWidth+'px';
              slide.style.height=img.clientHeight+'px';
              slide.style.maxHeight='none';
              slide.style.margin='0 auto';
              slide.style.transform='translateY('+(img.getBoundingClientRect().top-box.top)+'px)';
            }
          }
          cell.append(slide);
          track.append(cell);
        }
        // Never uncover a blank cell while WebKit decodes or masks its image.
        function revealTrack(){
          const next=track.children[d.dx<0?2:0].firstElementChild;
          const current=track.children[1].firstElementChild;
          const ready=[current,next].every(el=>el.naturalWidth && el.complete && el.hasAttribute('data-reviewed'));
          layer.style.opacity=ready?'1':'0';
        }
        layer.style.opacity='0';
        const review=new MutationObserver(revealTrack);
        review.observe(track,{subtree:true,attributes:true,attributeFilter:['data-reviewed']});
        track.addEventListener('load',revealTrack,true);
        d.revealTrack=revealTrack;
        d.review=review;
        layer.append(track);
        (zoom?dialog:document.body).append(layer);
        Object.assign(d,{layer,track,width:box.width,index,scene:reader.dataset.scene});
      }
      host.addEventListener('pointermove',e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!drag.track){
          if(Math.hypot(dx,dy)<6)return;
          skipClick=true;
          if(Math.abs(dx)<Math.abs(dy)*1.25){drag=null;return}
          const at=Number(reader.dataset.step);
          if((dx>0 && at===0)||(dx<0 && at===drag.count-1)){drag=null;return}
          startSlide(drag);
        }
        drag.dx=Math.max(drag.index===drag.count-1?0:-drag.width,Math.min(drag.index===0?0:drag.width,dx));
        if(drag.direction!==Math.sign(drag.dx)){
          drag.direction=Math.sign(drag.dx);
          drag.revealTrack();
        }
        drag.track.style.transform='translate3d('+(drag.dx-drag.width)+'px,0,0)';
      },true);
      function release(e){
        if(!drag||drag.id!==e.pointerId)return;
        const d=drag;
        drag=null;
        if(!d.track)return;
        const step=e.type==='pointerup'&&Math.abs(d.dx)>=36?-Math.sign(d.dx):0;
        const to='translate3d('+(-(1+step)*d.width)+'px,0,0)';
        const anim=settling=d.track.animate([{transform:d.track.style.transform},{transform:to}],
          {duration:reduceSwipe.matches?0:210,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards'});
        anim.onfinish=()=>{
          if(settling===anim)settling=null;
          const advance=step && d.scene===reader.dataset.scene && d.index===Number(reader.dataset.step);
          if(advance && !zoom){
            const target=d.track.children[1+step].firstElementChild;
            if(target.naturalWidth && target.hasAttribute('data-reviewed')){
              rememberFrame(target,picture.closest('.viewport'));
            }
          }
          d.review.disconnect();
          d.layer.remove();
          if(advance)stepBy(step,zoom);
        };
      }
      for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,release,true);
    }
    function advanceScreen(event){
      if(event.target!==picture || dialog.open || event.shiftKey) return;
      if(event.type==='keydown' && !['Enter',' '].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      figure.querySelector('.bar button:last-of-type')?.click();
    }
    figure.addEventListener('click',advanceScreen,true);
    figure.addEventListener('keydown',advanceScreen,true);
    const makePoint = (img, host) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'walk-point';
      button.style.display = 'none';
      button.hidden = true;
      button.innerHTML = arrow;
      host.append(button);
      button.onclick = () => {
        const nextFrame = dialog.open ? dialog.querySelector('.nextZoom') : figure.querySelector('.bar button:last-of-type');
        nextFrame.click();
        const expected = img.src;
        img.addEventListener('load', () => {
          if (img.src !== expected) return;
          update();
          if (button.hidden) return;
          const target = button;
          const box = target.getBoundingClientRect();
          if (box.top < 85 || box.bottom > innerHeight - 15) {
            target.scrollIntoView({block:'center', inline:'nearest', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
          }
        }, {once:true});
      };
      const update = () => {
        const step = points[reader.dataset.scene]?.[+reader.dataset.step];
        const en = document.documentElement.lang === 'en';
        const last = +reader.dataset.step === lengths[reader.dataset.scene]-1;
        for(const marker of ["comment-menu","expand-upload","collapse-upload"])button.classList.toggle(marker,step?.[4]===marker);
        const fallback = step?.[0] == null;
        const hint = step?.[en ? 3 : 2];
        if (img === picture) {

          note.hidden = !hint;
          const viewportBox = img.closest('.viewport')?.getBoundingClientRect();
          const area = viewportBox?.height ? viewportBox : img.getBoundingClientRect();
          figure.style.setProperty('--frame-center', (area.top - figure.getBoundingClientRect().top + area.height/2)+'px');
          if (note.textContent !== (hint || '')) note.textContent = hint || '';
        }
        button.hidden = fallback || last || !img.complete || !img.naturalWidth || !img.clientWidth || !img.clientHeight;
        if (button.hidden) return;
        const frame = {width:img.naturalWidth,height:img.naturalHeight};
        
        const rect = img.getBoundingClientRect(), box = host.getBoundingClientRect();
        const scale = Math.min(rect.width/frame.width,rect.height/frame.height);
        const left = rect.left - box.left + host.scrollLeft - host.clientLeft;
        const top = rect.top - box.top + host.scrollTop - host.clientTop;
        const x = left + rect.width/2 + ((step[0]/100-.5)*frame.width*scale);
        let y = top + rect.height/2 + ((step[1]/100-.5)*frame.height*scale);
        const viewport = img.closest('.viewport');
        if (viewport && viewport.clientHeight && viewport.scrollHeight > viewport.clientHeight) {
          const start = viewport.getBoundingClientRect().top - box.top;
          const end = start + viewport.clientHeight;

          if ((y<start || y>end) && button.dataset.position!==scene+'-'+reader.dataset.step) {
            viewport.scrollTop+=y-start-viewport.clientHeight/2;
            requestAnimationFrame(update);
          }
          button.hidden = y < start || y > end;
        }
        button.dataset.position=scene+'-'+reader.dataset.step;
        button.style.left = x+'px';
        button.style.top = y+'px';
        button.querySelector('svg').style.rotate = (x>left+rect.width-29?(y>top+rect.height-29?180:90):y>top+rect.height-29?-90:0)+'deg';
        button.setAttribute('aria-label',en ? 'Next screen' : 'Следующий экран');
      };
      const sizes = new ResizeObserver(update);
      sizes.observe(img);
      sizes.observe(host);
      const afterLayout = () => {
        update();
        requestAnimationFrame(() => requestAnimationFrame(update));
      };
      const observer = new MutationObserver(afterLayout);
      observer.observe(img,{attributes:true,attributeFilter:['src','style','data-reviewed']});
      img.addEventListener('load',afterLayout);
      update.destroy = () => { sizes.disconnect(); observer.disconnect(); img.removeEventListener('load',afterLayout); button.remove(); };
      return update;
    };

    const zoomPoint = makePoint(dialog.querySelector('img'),dialog);
    let measured, key;
    function fitCaption(){
      const cap=figure.querySelector('figcaption');
      let slot=cap.closest('.step-description');
      if(!slot){
        slot=document.createElement('div');
        slot.className='step-description';
        slot.style.cssText='display:flow-root;order:-5;grid-column:1/-1;width:100%;flex:none';
        cap.before(slot);
        slot.append(cap,note);
      }
      const width=slot.getBoundingClientRect().width;
      const next=[scene,width,english(),document.fonts.status].join('/');
      if(!width || (measured===cap && next===key))return;
      let rows;
      if(guide.dataset.project==='Cloud') rows=flows[scene].map(a=>a.slice(2,4));
      else if(guide.dataset.project==='VKS') rows=scenes[scene].slice(4).map(a=>a.slice(2,4));
      else {
        catalog ??= JSON.parse(document.getElementById('store-content').textContent);
        rows=catalog.examples[scene].steps.map(s=>{
          const f=catalog.frames[s.frame];
          return [f.title,s.note??f.note];
        });
      }
      const probe=slot.cloneNode(true);
      const hint=probe.querySelector('.walk-note');
      const caption=probe.querySelector('figcaption');
      caption.style.removeProperty('min-height');
      caption.removeAttribute('aria-live');
      probe.setAttribute('aria-hidden','true');
      probe.style.cssText='position:absolute!important;visibility:hidden!important;pointer-events:none;top:0;left:0;min-height:0!important;width:'+width+'px!important';
       const joinWord=/(?<=^|[\s(«“„"'—–])(?:а|и|но|да|или|либо|что|чтобы|как|если|когда|пока|хотя|зато|ведь|тоже|также|будто|словно|чем|поскольку|в|во|к|ко|с|со|о|об|обо|у|на|по|из|от|до|за|без|безо|для|при|про|под|подо|над|надо|перед|передо|после|между|через|из-за|из-под|вместо|около|вокруг|кроме|среди|вне|внутри|ради|помимо|вдоль|мимо|вопреки|благодаря|согласно|насчёт|сквозь|спустя|путём|and|or|but|nor|if|so|yet|as|when|while|than|that|because|though|unless|until|at|by|for|from|in|into|of|on|to|with|without|about|after|before|between|through|over|under|via|across|around|within|against|during|a|an|the) +(?=[^\s,.:;!?—–→↑↗])/giu;
      const local=(s='')=>(english()?window.portfolioEnglish?.[s.trim().replace(/\s+/g,' ')]||s:s).replace(joinWord,w=>w.trimEnd()+' ');
      const probes=[];
      for(const [i,[title,desc]] of rows.entries()){
        hint.textContent=local(points[scene]?.[i]?.[english()?3:2]||'');
        hint.hidden=!hint.textContent;
        probe.querySelector('b').textContent=local(title);
        caption.querySelector('div').textContent=local(desc);
        probes.push(probe.cloneNode(true));
      }
      figure.append(...probes);
      const height=Math.ceil(Math.max(0,...probes.map(el=>el.getBoundingClientRect().height)));
      if(mobile.matches)slot.style.display='flex',slot.style.flexDirection='column',slot.style.justifyContent='flex-end';
      probes.forEach(el=>el.remove());
      slot.style.setProperty('min-height',height+'px','important');
      measured=cap; key=next;
    }
    function sizeScreens(){
      if(figure.clientWidth)figure.style.setProperty('--shot-height',Math.round(figure.clientWidth*.64)+'px');
    }
    new ResizeObserver(()=>{sizeScreens();fitCaption()}).observe(figure);
    // A replacement may need both image decoding and the privacy overlay.
    // Paint only a previously reviewed frame during that interval.
    let lastFrame, pendingImage, pendingSrc, cancelFrame;
    function rememberFrame(img,view){
      const rect=img.getBoundingClientRect(),box=view.getBoundingClientRect();
      if(rect.width && rect.height){
        const url=img.style.content||'url("'+img.src+'")';
        const pos=(rect.left-box.left)+'px '+(rect.top-box.top)+'px';
        lastFrame={view,scene,paint:url+' '+pos+' / '+rect.width+'px '+rect.height+'px no-repeat'};
      }
    }
    function holdFrame(img){
      const view=img.closest('.viewport');
      const src=img.src;
      if(pendingImage===img && pendingSrc===src)return;
      cancelFrame?.();
      pendingImage=img;
      pendingSrc=src;
      if(lastFrame?.scene===scene && lastFrame.view===view && stage.hidden){
        view.style.setProperty('background',lastFrame.paint,'important');
      }
      img.style.opacity='0';
      function clear(){
        observer.disconnect();
        img.removeEventListener('load',finish);
        img.removeEventListener('error',clear);
        view.style.removeProperty('background');
        img.style.removeProperty('opacity');
        cancelFrame=null;
      }
      function finish(){
        if(pendingImage!==img || img.src!==src || !img.complete || !img.naturalWidth ||
           !img.hasAttribute('data-reviewed'))return;
        clear();
        rememberFrame(img,view);
      }
      const observer=new MutationObserver(finish);
      cancelFrame=clear;
      observer.observe(img,{attributes:true,attributeFilter:['data-reviewed']});
      img.addEventListener('load',finish);
      img.addEventListener('error',clear);
      queueMicrotask(finish);
    }
    // Use the same privacy processing as the actual slides before a drag starts.
    const warmFrames=document.createElement('div');
    warmFrames.hidden=true;
    warmFrames.setAttribute('aria-hidden','true');
    document.body.append(warmFrames);
    let warmKey='';
    let nearReader=false;
    const warmObserver=new IntersectionObserver(([entry])=>{
      nearReader=entry.isIntersecting;
      if(nearReader)refresh();
    },{rootMargin:'700px 0px'});
    warmObserver.observe(figure);
    function prepareScreens(img){
      if(!img.closest('.viewport')){
        const box=document.createElement('div');
        box.className='viewport';
        img.replaceWith(box);
        box.append(img);
      }
      sizeScreens();
      const index=Number(reader.dataset.step);
      const key=scene+'/'+index;
      if(!nearReader || key===warmKey || !figure.clientWidth)return;
      warmKey=key;
      warmFrames.replaceChildren();
      const seq=screens(scene);
      for(const i of [index+1,index-1]){
        if(!seq[i])continue;
        const adjacent=new Image();
        adjacent.fetchPriority='low';
        adjacent.src=seq[i][0];
        warmFrames.append(adjacent);
      }
    }
    document.addEventListener('toggle',e=>{
      if(e.target.open && e.target.contains(reader))refresh();
    },true);
    let touch;
    document.addEventListener('touchstart',e=>{
      const link=e.target.closest('#directory .cards a');
      touch=link && e.touches.length===1 ? {link,start:e.touches[0]} : null;
    },{passive:true});
    document.addEventListener('touchend',e=>{
      if(!touch)return;
      const {link,start}=touch,end=e.changedTouches[0];
      touch=null;
      if(!e.cancelable || Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>9)return;
      e.preventDefault();
      link.click();
    },{passive:false});
    function refresh(){
      const en = document.documentElement.lang === 'en';
      if(scene !== reader.dataset.scene || (!stage.hidden && +reader.dataset.step !== loopStep)){
        scene = reader.dataset.scene;
        closeLoop();
      }
      updateToggle();
      const img = figure.querySelector('img');
      prepareScreens(img);
      img.setAttribute('aria-label',en ? 'Next screen' : 'Следующий экран');
      if(picture !== img){
        if(copy && !figure.contains(copy)) figure.prepend(copy);
        mainPoint?.destroy();
        picture = img;
        figure.querySelector('figcaption').after(note);
        figure.append(stage);
        mainPoint = makePoint(img,figure);
      }
      let controls = figure.querySelector('.scenario-controls');
      if(!controls){
        controls = document.createElement('div');
        controls.className='scenario-controls';
        figure.prepend(controls);
      }
      const bar = controls.querySelector('.bar');
      if(bar) figure.append(bar);
      if(guide.dataset.project!=='Samolet' && !document.getElementById("system-show") && !controls.contains(toggle)) controls.prepend(toggle);
      const links = reader.querySelector('.flow-links');
      if(links && !controls.contains(links)) controls.append(links);
      if(!controls.querySelector('a')){
        const source = (guide.dataset.project==='Samolet' ? document.querySelector('#intro')?.shadowRoot : document)?.querySelector('a[href*="figma.com/design"]');
        if(source){
          const link = document.createElement('a');
          link.className='source-flow walk-source figma-link';
          link.href=source.href;
          link.target='_blank';
          link.rel='noopener';
          controls.append(link);
        }
      }
      const link = controls.querySelector('.walk-source');
      if(link){
        const project=guide.dataset.project;
        const index=Number(reader.dataset.step);
        const ids=targets[scene];
        if(ids){
          const id=ids[index]||ids[0];
          const prototype=project==='ECM' && (['route','tree','folder','version','compare','send','retry','sign','revise','reject'].includes(scene) || ["603:67695", "630:32178", "630:32095", "515:6753", "516:17250"].includes(id));
          const path=prototype?'design/pGOQBWSZt1WkBnuozvkpmj':'design/'+guide.dataset.key;
          link.href='https://www.figma.com/'+path+'/Portfolio?node-id='+id.replace(':','-');
        }else if(['Store','Assistant','Landing','Adaptation'].includes(project)){
          catalog ??= JSON.parse(document.getElementById('store-content').textContent);
          const example=catalog.examples[scene];
          const frame=example.steps[index].frame;
          const node=project==='Adaptation'?frame:catalog.frames[frame].node;
          const url=new URL(example.figma||link.href);
          url.searchParams.set('node-id',node.replace(':','-'));
          link.href=url.href;
        }
      }
      if(link && guide.dataset.project==='Samolet'){
        catalog ??= JSON.parse(document.getElementById('store-content').textContent);
        link.href=catalog.examples[scene].figma;
      }
      if(link){
        const audit=guide.dataset.project==='Store' && scene==='concept' && +reader.dataset.step===0;
        link.textContent=audit?(en?'UX audit in Figma':'UX-аудит в Figma'):(en?'Designs in Figma':'Макеты в Figma');
        const guest=controls.querySelector('.guest-prototype');
        if(link.href.includes('/design/pGOQBWSZt1WkBnuozvkpmj/')){
          const preview=guest||document.createElement('a');
          preview.className='source-flow guest-prototype';
          preview.href=link.href.replace('/design/','/proto/');
          preview.target='_blank';preview.rel='noopener';
          link.textContent=en?'Designs in Figma (sign in)':'Макеты в Figma (нужен вход)';
          preview.textContent=en?'Figma prototype':'Прототип в Figma';
          if(!guest)link.before(preview);
        }else guest?.remove();
      }

      const sizes=[...figure.querySelectorAll('.steps button')].map(b=>Number(b.textContent.trim().match(/^(?:EN\s+|RU\s+)?(\d{3,4})(?:\s*px)?$/i)?.[1]));
      const responsive=sizes.length>1&&sizes.every(n=>n>=320);
      figure.classList.toggle('size-comparison',responsive);
      figure.classList.toggle('long-layout',responsive && guide.dataset.project==='Landing');
      if(responsive){
        figure.style.setProperty('--layout-scale',Math.min(1,sizes[+reader.dataset.step]/Math.max(...sizes)));
      }
      holdFrame(img);
      fitCaption();
      syncDots();
      mainPoint(); zoomPoint();
      if(!img.complete) img.decode().then(mainPoint,()=>{});
    }
    new MutationObserver(()=>{
      const point=figure.querySelector('.walk-point');
      if(point)delete point.dataset.position;
      refresh();
      if(mobile.matches && dialog.open===false && !figure.classList.contains('playing')){
        const slot=figure.querySelector('.step-description');
        const edge=Math.max(...[reader.closest('details')?.querySelector('summary'),reader.closest('details')?.querySelector('.cards'),reader.querySelector('.roles')].filter(el=>el&&el.offsetHeight&&getComputedStyle(el).position==='sticky').map(el=>el.getBoundingClientRect().bottom),64);
        const top=slot?.getBoundingClientRect().top;
        if(top<edge && top>0 && edge-top<slot.offsetHeight+80)window.scrollBy({top:top-edge-8,behavior:'instant'});
      }
    }).observe(reader,{attributes:true,attributeFilter:['data-scene','data-step']});
    new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    new MutationObserver(zoomPoint).observe(dialog,{attributes:true,attributeFilter:['open','class']});
    figure.addEventListener('scroll',()=>mainPoint(),true);
    document.addEventListener('toggle',e=>{if(e.target.contains(reader)&&!e.target.open)closeLoop()},true);
    window.addEventListener('resize',refresh);
    document.fonts.ready.then(()=>{key=null;refresh()});
    document.fonts.addEventListener('loadingdone',()=>{key=null;fitCaption()});
    refresh();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initWalkthrough);
else initWalkthrough();
