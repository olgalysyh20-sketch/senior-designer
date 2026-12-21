(() => {
  const {frames, examples, assetPath = 'assets/store/'} = JSON.parse(document.getElementById('store-content').textContent);
  const directory = document.getElementById('directory');
  const topics = Array.from(directory.querySelectorAll('details'));
  const reader = document.getElementById('reader');
  const heading = document.getElementById('titlecase');
  const steps = reader.querySelector('.steps');
  const viewport = reader.querySelector('.viewport');
  const picture = document.getElementById('store-frame');
  const caption = reader.querySelector('figcaption');
  const position = reader.querySelector('.position');
  const dialog = document.querySelector('#case dialog');
  const enlarged = dialog.querySelector('img');
  const zoomButton = dialog.querySelector('.zoomCtl');
  const entries = Array.from(directory.querySelectorAll('[data-example]'), link => ({
    id:link.dataset.example,
    example:examples[link.dataset.example],
    topic:link.closest('details'),
    link
  }));
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const lastInTopic = new Map();
  let active;
  let currentStep = 0;


  function readSelection(hash) {
    const match = /^#case-([a-z0-9-]+)-(\d+)$/.exec(hash);
    if (match && byId.has('statement') && !byId.has(match[1]) && ['groups','limits'].includes(match[1])) {
      match[2] = Number(match[2]) + (match[1] === 'groups' ? 4 : 8);
      match[1] = 'statement';
    }
    const entry = match && byId.get(match[1]);
    if (!entry) return null;
    return {entry, step:Math.min(Number(match[2]), entry.example.steps.length - 1)};
  }

  function fitDialog() {
    dialog.classList.remove('large');
    zoomButton.textContent = 'Увеличить';
    zoomButton.setAttribute('aria-pressed', 'false');
    dialog.scrollTo(0, 0);
  }

  function renderFrame(index) {
    const {steps:sequence} = active.example;
    currentStep = Math.max(0, Math.min(index, sequence.length - 1));
    const frame = frames[sequence[currentStep].frame];
    picture.width = frame.width;
    picture.height = frame.height;
    picture.alt = frame.title;
    picture.setAttribute('aria-label', 'Увеличить макет «' + frame.title + '»');
    picture.src = assetPath + frame.file;
    reader.dataset.scene = active.id;
    reader.dataset.step = currentStep;
    const tall = frame.height > frame.width * 0.95;
    reader.classList.toggle('tall-screen', tall);
    dialog.classList.toggle('long-sheet', tall);
    viewport.scrollTop = 0;
    for (const [i, button] of Array.from(steps.children).entries()) {
      button.setAttribute('aria-current', String(i === currentStep));
    }
    caption.querySelector('b').textContent = frame.title;
    caption.querySelector('div').textContent = sequence[currentStep].note ?? frame.note;
    position.textContent = (currentStep + 1) + ' из ' + sequence.length;
    if (dialog.open) {
      enlarged.src = picture.src;
      enlarged.alt = frame.title;
      fitDialog();
    }
  }

  function display(entry, step) {
    if (entry !== active) {
      active = entry;
      const {example, topic} = entry;
      if (reader.parentElement !== topic) topic.append(reader);
      for (const item of entries) {
        item.link.classList.toggle('active', item === entry);
        if (item === entry) item.link.setAttribute('aria-current', 'true');
        else item.link.removeAttribute('aria-current');
      }
      heading.textContent = example.title;
      steps.replaceChildren(...example.steps.map((item, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = item.label;
        button.addEventListener('click', () => moveTo(entry, index, 'replaceState'));
        return button;
      }));
      lastInTopic.set(topic, entry);
    }
    for (const topic of topics) topic.open = topic === entry.topic;
    renderFrame(step);
  }

  function moveTo(entry, step, historyMethod, scroll = false) {
    display(entry, step);
    const hash = '#case-' + entry.id + '-' + currentStep;
    if (location.hash !== hash) {
      try {
        history[historyMethod](null, '', hash);
      } catch {
        location.hash = hash;
      }
    }
    if (scroll) reader.scrollIntoView({block:'start'});
  }

  document.getElementById('case').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#case-"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const selection = readSelection(link.hash);
    if (!selection) return;
    event.preventDefault();
    moveTo(selection.entry, selection.step, 'pushState', !directory.contains(link));
    if (!directory.contains(link)) {
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
    }
  });
  for (const topic of topics) {
    topic.querySelector('summary').addEventListener('click', event => {
      if (topic.open) return;
      event.preventDefault();
      const entry = lastInTopic.get(topic) || entries.find(item => item.topic === topic);
      moveTo(entry, 0, 'pushState');
      topic.querySelector('summary').scrollIntoView({block:'nearest'});
    });
  }

  function moveFrame(direction) {
    moveTo(active, currentStep + direction, 'replaceState');
  }
  const [previousCase, nextCase] = reader.querySelectorAll('.arrows button');
  function moveCase(direction, control) {
    const index = (entries.indexOf(active) + direction + entries.length) % entries.length;
    moveTo(entries[index], 0, 'pushState', true);
    control.focus({preventScroll:true});
  }
  previousCase.onclick = () => moveCase(-1, previousCase);
  nextCase.onclick = () => moveCase(1, nextCase);
  const [previousFrame, nextFrame] = reader.querySelectorAll('.bar button');
  previousFrame.onclick = () => moveFrame(-1);
  nextFrame.onclick = () => moveFrame(1);

  function openDialog() {
    enlarged.src = picture.src;
    enlarged.alt = picture.alt;
    dialog.showModal();
    fitDialog();
  }
  function changeZoom() {
    const large = dialog.classList.toggle('large');
    zoomButton.textContent = large ? 'Вписать' : 'Увеличить';
    zoomButton.setAttribute('aria-pressed', String(large));
    dialog.scrollTo(0, 0);
  }
  picture.addEventListener('click', openDialog);
  picture.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDialog();
    }
  });
  dialog.querySelector('.closeZoom').onclick = () => dialog.close();
  zoomButton.onclick = changeZoom;
  enlarged.onclick = changeZoom;
  dialog.querySelector('.prevZoom').onclick = () => moveFrame(-1);
  dialog.querySelector('.nextZoom').onclick = () => moveFrame(1);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => picture.focus({preventScroll:true}));
  document.addEventListener('keydown', event => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (!dialog.open && !reader.contains(event.target)) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveFrame(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let touchStart;
  picture.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  picture.addEventListener('touchend', event => {
    if (!touchStart) return;
    const {clientX, clientY} = event.changedTouches[0];
    const dx = clientX - touchStart.clientX;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(clientY - touchStart.clientY) * 1.5) {
      moveFrame(dx < 0 ? 1 : -1);
    }
    touchStart = null;
  }, {passive:true});

  function restoreSelection() {
    const selected = readSelection(location.hash);
    if (!selected) return;
    display(selected.entry, selected.step);
    reader.scrollIntoView({block:'start'});
  }
  display(entries[0], 0);
  restoreSelection();
  window.addEventListener('hashchange', restoreSelection);

  const contents = document.querySelector('.contents');
  const toggle = contents.querySelector('.selectSection');
  const chapters = Array.from(contents.querySelectorAll('a'), link => ({
    link, section:document.querySelector(link.hash)
  }));
  function expandContents(expanded) {
    contents.classList.toggle('expanded', expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Свернуть ↑' : 'Разделы ↓';
  }
  toggle.onclick = () => expandContents(!contents.classList.contains('expanded'));
  document.addEventListener('click', event => {
    if (contents.classList.contains('expanded') && event.target !== toggle) expandContents(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && contents.classList.contains('expanded')) {
      expandContents(false);
      toggle.focus();
    }
  });
  function markChapter() {
    const threshold = parseFloat(getComputedStyle(contents).top) + toggle.offsetHeight + 44;
    const visible = chapters.filter(item => item.section.getBoundingClientRect().top <= threshold);
    const current = visible.at(-1) || chapters[0];
    for (const item of chapters) {
      if (item === current) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll', markChapter, {passive:true});
  window.addEventListener('resize', markChapter);
  markChapter();
})();
