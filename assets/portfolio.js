(() => {
  'use strict';
  const hero = document.getElementById('top');
  const stories = [...hero.querySelectorAll('[data-story]')];
  const pins = hero.querySelectorAll('.pin');
  const panels = hero.querySelectorAll('[data-foot]');

  // Without JavaScript the same links go straight to the full stories.
  for (const link of hero.querySelectorAll('[data-explore]')) {
    link.href = '#island-' + link.hash.slice(1);
  }

  function showStory(id, focus) {
    const current = stories.find(el => el.dataset.story === id);
    if (!current) return;
    hero.dataset.view = id;
    for (const story of stories) story.hidden = story !== current;
    for (const panel of panels) panel.hidden = panel.dataset.foot !== id;
    for (const pin of pins) {
      const link = pin.querySelector('a');
      pin.classList.toggle('mainpin', pin.dataset.id === (id === 'home' ? 'dod' : id));
      if (pin.dataset.id === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    if (focus) {
      const heading = current.querySelector('h1,h2');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      hero.scrollIntoView({behavior:'instant'});
    }
  }

  // Each page has a shareable fragment. Load its image only when the reader opens.
  const selections = {
    dod: {
      title: 'DoD 值班 Agent',
      pages: [
        [9, '三代架构', '最初我把调查步骤写进提示词，后来由程序切分阶段。现在模型根据证据决定下一步，程序负责权限、校验与交付。'],
        [39, '预读实验', '提前读入高频资料后，平均工具回合从 20.5 增至 26，我把预读默认关闭。每组只跑了两次，结果仅用于选择后续实验方向。']
      ]
    },
    checkout: {
      title: 'Checkout 大促稳定性保障',
      pages: [
        [13, '大促分级', '我按流量冲击安排准备时间和压测次数。最高级别的 P0 大促提前八周启动，做三轮容量评估和三轮压测。'],
        [21, '压测案例', '一次全链路压测中，服务内存超限，导致下单中断。团队先停止压测，再调整内存容量，为大促高峰做准备。']
      ]
    },
    mysql: {
      title: 'MySQL 存储治理',
      pages: [
        [17, '成本拆解', '我把存储占用拆成五个变量，让各团队能分别评估归档、字段优化、副本调整、压缩和碎片整理的收益。'],
        [22, '空间回收', '归档减少了在线数据，磁盘空间仍可能被碎片占用。每周验收时，我把归档进度和实际释放的空间分开看。']
      ]
    }
  };
  const slides = document.getElementById('slides');
  const shelf = slides.querySelector('.shelf');
  const reader = slides.querySelector('.reader');
  const pageLinks = reader.querySelectorAll('.page-picker a:not(.zoom)');
  const previews = new Map();
  let lastCover;
  for (const card of shelf.querySelectorAll('[data-deck]')) {
    const id = card.dataset.deck;
    const {title, pages} = selections[id];
    const cover = card.querySelector('.cover');
    const peek = card.querySelector('.peek');
    const full = card.querySelector('.full').href;
    const links = pages.map(([number]) => 'slides-' + id + '-' + number);
    pages.forEach(([number, topic, caption], i) => {
      previews.set(links[i], {
        title, pages, links, full, cover, caption,
        src: 'assets/slides/' + id + '-' + number + '.jpg',
        alt: title + '，第 ' + number + ' 页，' + topic
      });
    });
    cover.href = peek.href = '#' + links[0];
    cover.setAttribute('aria-label', '预览' + title + '精选页');
    peek.setAttribute('aria-label', '预览' + title + '的 2 页精选内容');
    peek.hidden = false;
  }

  function showPreview(hash) {
    const page = previews.get(hash);
    const opening = reader.hidden;
    reader.hidden = !page;
    shelf.hidden = !!page;
    if (!page) {
      if (!opening && hash === 'slides') lastCover.focus({preventScroll:true});
      return;
    }

    lastCover = page.cover;
    reader.querySelector('h2').textContent = page.title;
    reader.querySelector('.full').href = page.full;
    pageLinks.forEach((link, i) => {
      const [number, topic] = page.pages[i];
      link.href = '#' + page.links[i];
      link.textContent = '第 ' + number + ' 页 · ' + topic;
      if (page.links[i] === hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    for (const link of reader.querySelectorAll('.zoom')) link.href = page.src;
    const image = reader.querySelector('img');
    image.alt = page.alt;
    image.src = page.src;
    reader.querySelector('figcaption').textContent = page.caption;
    if (opening) reader.querySelector('h2').focus({preventScroll:true});
    slides.scrollIntoView({behavior:'instant'});
  }

  reader.addEventListener('keydown', event => {
    if (event.key === 'Escape') location.hash = 'slides';
  });

  function route() {
    const hash = location.hash.slice(1);
    if (previews.has(hash) || hash === 'slides' || !hash || hash === 'top') showPreview(hash);
    if (hash.startsWith('island-')) {
      showStory(hash.slice(7), true);
    } else if (!hash || hash === 'top') {
      showStory('home', hash === 'top');
    } else {
      const target = document.getElementById(hash);
      if (target instanceof HTMLDetailsElement) target.open = true;
    }
  }

  // Open before native anchor navigation, including a second click on the same URL.
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    const target = document.getElementById(link.hash.slice(1));
    if (target instanceof HTMLDetailsElement) {
      link.addEventListener('click', () => { target.open = true; });
    }
  }
  window.addEventListener('hashchange', route);
  route();

  const choices = hero.querySelectorAll('.choices button');
  for (const button of choices) {
    button.addEventListener('click', () => {
      for (const item of choices) {
        const selected = item === button;
        item.setAttribute('aria-pressed', String(selected));
        document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
      }
    });
  }

  const dialog = document.getElementById('film');
  if (!dialog.showModal) return;
  const video = dialog.querySelector('video');
  const error = dialog.querySelector('p');
  for (const link of document.querySelectorAll('[data-film]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      error.hidden = true;
      dialog.showModal();
      if (!video.src || video.error) video.src = link.href;
      video.play().catch(() => { if (video.error) error.hidden = false; });
    });
  }
  video.addEventListener('error', () => { error.hidden = false; });
  video.addEventListener('ended', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
})();
