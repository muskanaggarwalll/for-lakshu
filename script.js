(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Photo config: edit captions/alt text here. Remove a line to hide a photo. ----
     Each photo is looked for in photos/ first, then in the main folder. */
  const MEMORIES = [
    { file: 'memory1.jpg', caption: 'One of my favourite memories.', alt: 'Mushy and Lakshu together' },
    { file: 'memory2.jpg', caption: 'A moment I wish I could relive.', alt: 'A treasured moment together' },
    { file: 'memory3.jpg', caption: 'Just us being us.', alt: 'Mushy and Lakshu being themselves' },
    { file: 'memory4.jpg', caption: 'A little memory, a lot of happiness.', alt: 'A happy memory together' },
    { file: 'memory5.jpg', caption: 'My favourite kind of chaos.', alt: 'A chaotic, fun moment together' },
    { file: 'memory6.jpg', caption: 'A moment worth keeping forever.', alt: 'A moment worth keeping' }
  ];

  /* ---- Background: a few still flowers/sparkles + a capped trickle of hearts ---- */
  const deco = $('#deco');
  [['cherry',5,14,34],['sparkle',90,16,16],['cherry',90,74,38],['sparkle',7,76,18],['sparkle',50,5,12],['flower',18,92,24],['flower',80,40,22]].forEach(([id,x,y,s],i) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    el.setAttribute('class', (id === 'sparkle' && !reduced ? 'tw ' : '') + id);
    el.style.cssText = `left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${i * .7}s`;
    el.innerHTML = `<use href="#${id}"/>`;
    deco.appendChild(el);
  });
  const heartsEl = $('#hearts');
  function spawnHeart() {
    if (document.hidden || reduced || heartsEl.childElementCount > 9) return;
    const h = document.createElement('div'), size = 12 + Math.random() * 18;
    h.className = 'fh';
    h.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${10 + Math.random() * 8}s`;
    h.innerHTML = '<svg><use href="#heart"/></svg>';
    h.addEventListener('animationend', () => h.remove());
    heartsEl.appendChild(h);
  }
  setInterval(spawnHeart, 1500);

  /* ---- Burst of hearts/sparkles ---- */
  function burst(origin, n = 18) {
    if (reduced) return;
    const r = origin.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'spark');
      s.innerHTML = `<use href="#${['heart','sparkle','flower'][i % 3]}"/>`;
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 120;
      s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1300);
    }
  }

  /* ---- Screen navigation ---- */
  const onEnter = { s12: () => { const t = $('#s12 .teddy'); burst(t, 30); setTimeout(() => burst(t, 24), 700); } };
  function go(id) {
    const cur = $('.screen.active'), next = $('#' + id);
    if (!next || cur === next) return;
    const show = () => {
      cur.classList.remove('active', 'leaving');
      next.classList.add('active');
      window.scrollTo({ top: 0 });
      const h = $('h1,h2', next); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      if (onEnter[id]) onEnter[id]();
    };
    if (reduced) return show();
    cur.classList.add('leaving');
    setTimeout(show, 450);
  }
  $$('[data-next]').forEach(b => b.addEventListener('click', () => go(b.dataset.next)));
  $$('[data-final]').forEach(b => b.addEventListener('click', () => go(b.dataset.final)));

  /* ---- Envelope ---- */
  const env = $('#envelope'), openBtn = $('#openBtn');
  openBtn.addEventListener('click', () => {
    openBtn.disabled = true;
    env.classList.add('open');
    burst(env, 12);
    setTimeout(() => go('s2'), reduced ? 0 : 2200);
  });

  /* ---- Gallery: only photos that load are shown (no broken icons) ---- */
  const gallery = $('#gallery'), lb = $('#lightbox');
  function addMedia(m, i, src, isVideo) {
    const fig = document.createElement('figure'), cap = document.createElement('figcaption');
    fig.className = 'polaroid' + (isVideo ? ' is-video' : '');
    fig.style.setProperty('--r', [-4, 3, -2, 4, -3, 2][i % 6] + 'deg');
    cap.textContent = m.caption;
    if (isVideo) {
      const v = document.createElement('video');
      Object.assign(v, { src, controls: true, preload: 'metadata' }); v.playsInline = true;
      v.setAttribute('aria-label', m.caption);
      fig.append(v, cap);
      return fig;
    }
    const img = new Image();
    img.src = src; img.alt = m.alt; img.loading = 'lazy';
    fig.tabIndex = 0; fig.setAttribute('role', 'button'); fig.setAttribute('aria-label', 'Enlarge photo: ' + m.caption);
    fig.append(img, cap);
    const open = () => { $('#lbImg').src = src; $('#lbImg').alt = m.alt; $('#lbCap').textContent = m.caption; lb.showModal(); };
    fig.addEventListener('click', open);
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    return fig;
  }
  /* For memoryN: a video (memoryN.mp4) wins over a photo (memoryN.jpg) if both exist. */
  const slots = MEMORIES.map(() => null);
  MEMORIES.forEach((m, i) => {
    const base = m.file.replace(/\.jpg$/i, '');
    const tries = [['video', base + '.mp4'], ['video', 'photos/' + base + '.mp4'], ['image', 'photos/' + m.file], ['image', m.file]];
    const next = () => {
      const t = tries.shift(); if (!t) return;
      const [kind, src] = t, done = () => { slots[i] = addMedia(m, i, src, kind === 'video'); gallery.replaceChildren(...slots.filter(Boolean)); };
      const probe = kind === 'video' ? document.createElement('video') : new Image();
      if (kind === 'video') { probe.preload = 'metadata'; probe.onloadedmetadata = done; } else probe.onload = done;
      probe.onerror = next;
      probe.src = src;
    };
    next();
  });
  $('#lbClose').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

  /* ---- Optional videos: each card appears only if its file exists (main folder or photos/) ---- */
  const VIDEOS = [
    { file: 'video1.mp4', caption: 'A little video for you ♡' },
    { file: 'video2.mp4', caption: 'Another little something ♡' }
  ];
  const videosEl = $('#videos');
  VIDEOS.forEach((v, i) => {
    const fig = document.createElement('figure'), vid = document.createElement('video'), cap = document.createElement('figcaption');
    fig.className = 'video-card'; fig.hidden = true; fig.style.setProperty('--r', (i ? -1.2 : 1.2) + 'deg');
    Object.assign(vid, { controls: true, preload: 'metadata' }); vid.playsInline = true;
    vid.setAttribute('aria-label', v.caption);
    cap.className = 'hand'; cap.textContent = v.caption;
    fig.append(vid, cap); videosEl.appendChild(fig);
    const list = [v.file, 'photos/' + v.file];
    (function tryNext() {
      const src = list.shift(); if (!src) return;
      vid.onloadedmetadata = () => { fig.hidden = false; };
      vid.onerror = tryNext;
      vid.src = src;
    })();
  });

  /* ---- Promises stagger ---- */
  $$('.promises li').forEach((li, i) => li.style.setProperty('--i', i));

  /* ---- Gift ---- */
  const gift = $('#gift'), secret = $('#secret'), finalBtn = $('#finalBtn');
  gift.addEventListener('click', () => {
    const opened = gift.classList.toggle('opened');
    gift.setAttribute('aria-expanded', opened);
    gift.setAttribute('aria-label', opened ? 'Close the gift box' : 'Open the gift box');
    secret.hidden = !opened; finalBtn.hidden = !opened;
    if (opened) burst(gift, 22);
  });

  /* ---- Final question: "yes" answers here, "a little time" continues the journey ---- */
  const answer = $('#answer');
  $$('[data-answer]').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.answer === 'time') return go('s8');
    answer.textContent = 'YAY! A fresh little beginning. I love you, Lakshu. ♡';
    burst(b, 28); setTimeout(() => burst(answer, 20), 350);
  }));
})();
