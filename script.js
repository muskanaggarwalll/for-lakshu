(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Photo config: edit captions/alt text here. Remove a line to hide a photo. ----
     Each photo is looked for in photos/ first, then in the main folder. */
  const MEMORIES = [
    { file: 'memory1.jpg', caption: 'One of my favourite memories.', alt: 'Mushy and Lakshu together' }
  ];


  /* ---- Sound: soft synthesized effects + optional background music (music.mp3). One button mutes everything. ---- */
  let soundOn = true;
  try { soundOn = localStorage.getItem('lakshu-sound') !== 'off'; } catch (e) { /* ignore */ }
  const bgm = $('#bgm'), soundBtn = $('#soundBtn');
  let ac = null, started = false, ducked = false;
  const audioCtx = () => {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  };
  function tone(freq, at, dur, type, vol) {
    const a = audioCtx(); if (!a || !soundOn) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .1, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  const sfx = {
    pop: () => { tone(660, 0, .12, 'sine', .09); tone(880, .05, .12, 'sine', .07); },
    step: n => tone(440 + n * 120, 0, .25, 'sine', .1),
    tick: () => { tone(784, 0, .1, 'sine', .09); tone(1175, .08, .2, 'sine', .08); },
    chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .5, 'sine', .09)),
    sparkle: () => [1175, 1480, 1760, 2093].forEach((f, i) => tone(f, i * .07, .3, 'triangle', .06)),
    hug: () => [392, 494, 587, 784].forEach(f => tone(f, 0, 1.3, 'sine', .06)),
    fanfare: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .13, .6, 'triangle', .08))
  };
  /* music: looks for music.mp3 (main folder or photos/); if missing, only the effects play */
  let musicFailed = false;
  (function findMusic(list) {
    const src = list.shift();
    if (!src) { musicFailed = true; return; }
    bgm.volume = .3;
    bgm.onerror = () => findMusic(list);
    bgm.src = src;
  })(['music.mp3', 'photos/music.mp3']);
  function playMusic() {
    if (started && soundOn && !ducked && !musicFailed && bgm.src) { const p = bgm.play(); if (p && p.catch) p.catch(() => {}); }
  }
  const duck = on => { ducked = on; if (on) bgm.pause(); else playMusic(); };
  function paintSound() {
    soundBtn.classList.toggle('off', !soundOn); soundBtn.setAttribute('aria-pressed', soundOn);
    soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
  }
  paintSound();
  soundBtn.addEventListener('click', e => {
    e.stopPropagation(); started = true; soundOn = !soundOn; paintSound();
    try { localStorage.setItem('lakshu-sound', soundOn ? 'on' : 'off'); } catch (err) { /* ignore */ }
    if (soundOn) { audioCtx(); sfx.pop(); playMusic(); } else bgm.pause();
  });
  document.addEventListener('pointerdown', () => { if (!started) { started = true; audioCtx(); playMusic(); } }, { once: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) bgm.pause(); else playMusic(); });
  document.addEventListener('click', e => { if (e.target.closest('.btn:not(#openBtn),.quiet')) sfx.pop(); });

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
    sfx.chime(); openBtn.disabled = true;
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

  /* ---- Gift tree: each gift appears only if its video file exists ---- */
  const GIFTS = [
    { btn: '#gift1', file: 'video1.mp4', caption: 'A little something for you ♡' },
    { btn: '#gift2', file: 'video2.mp4', caption: 'One more for you ♡' }
  ];
  const vd = $('#vidDialog'), vp = $('#vidPlayer'), toTree = $('#toTree'), treeNote = $('#treeNote'), tapSign = $('#tapSign');
  let found = 0, opened = 0;
  GIFTS.forEach(g => {
    const btn = $(g.btn), probe = document.createElement('video'), list = [g.file, 'photos/' + g.file];
    probe.preload = 'metadata';
    (function next() {
      const src = list.shift(); if (!src) return;
      probe.onloadedmetadata = () => { g.src = src; btn.hidden = false; found++; toTree.dataset.next = 's14'; };
      probe.onerror = next;
      probe.src = src;
    })();
    btn.addEventListener('click', () => {
      if (!btn.classList.contains('opened')) opened++;
      btn.classList.add('opened'); $('.tag', btn).textContent = 'opened ♡';
      tapSign.classList.add('gone'); burst(btn, 16); sfx.sparkle(); duck(true);
      setTimeout(() => { vp.src = g.src; $('#vidCap').textContent = g.caption; vd.showModal(); vp.play().catch(() => {}); }, reduced ? 0 : 450);
    });
  });
  const closeVid = () => { vp.pause(); vd.close(); };
  $('#vidClose').addEventListener('click', closeVid);
  vd.addEventListener('click', e => { if (e.target === vd) closeVid(); });
  vd.addEventListener('close', () => { vp.pause(); duck(false); if (opened) $('#toList').hidden = false; if (found && opened >= found) treeNote.hidden = false; });
  /* gentle snowfall on the tree screen */
  if (!reduced) {
    const snow = $('#snowfall');
    for (let i = 0; i < 18; i++) {
      const f = document.createElement('i'), sz = 4 + Math.random() * 6;
      f.style.cssText = `left:${Math.random() * 100}%;width:${sz}px;height:${sz}px;animation-duration:${8 + Math.random() * 8}s;animation-delay:${-Math.random() * 12}s`;
      snow.appendChild(f);
    }
  }
  /* __DEMO_HOOK__ */

  /* ---- Hug scene: tap the heart 3 times, the teddies hug, then a little ring box appears ---- */
  const stage = $('#stage'), girl = $('#girl'), boy = $('#boy'), comeBtn = $('#comeBtn'), come = $('#come');
  let step = 0;
  const place = () => {
    const D = Math.max(0, stage.clientWidth / 2 - girl.offsetWidth + 8), p = step / 3;
    girl.style.transform = `translateX(${D * p}px)`; boy.style.transform = `translateX(${-D * p}px)`;
  };
  addEventListener('resize', place);
  comeBtn.addEventListener('click', () => {
    step++; place(); $$('#come .dots i')[step - 1].classList.add('on'); burst(comeBtn, 5); sfx.step(step);
    if (step < 3) return;
    comeBtn.disabled = true;
    setTimeout(() => {
      stage.classList.add('hug'); come.classList.add('gone'); burst(stage, 34); sfx.hug();
      setTimeout(() => { $('#ringWrap').hidden = false; }, reduced ? 0 : 1200);
    }, reduced ? 0 : 650);
  });
  const ringBox = $('#ringBox');
  ringBox.addEventListener('click', () => {
    if (ringBox.classList.contains('opened')) return;
    ringBox.classList.add('opened'); $('#openSign').hidden = true;
    burst(ringBox, 36); sfx.sparkle(); setTimeout(() => { burst(stage, 28); sfx.chime(); }, 450);
    $('#banner').hidden = false; $('#toList2').hidden = false;
  });

  /* ---- 2027 list: tap the badge, 27 things appear, tap one to tick it off ---- */
  const WISHES = [
    'Our staycation: one whole day, just us',
    'A little trip together',
    'Hugs that go on as long as we want',
    'Holding hands the whole walk',
    'A cute date where we dress up for each other',
    'A slow dance to a song we both love',
    'Cuddling through a whole movie',
    'Cooking something together (even if it goes wrong)',
    'Cute photos of just us',
    'One dessert, two spoons',
    'Watching a sunset together',
    'Writing each other little letters',
    'Staying up late talking about everything',
    'A playlist of our songs',
    'A lazy morning with breakfast in bed',
    'A kiss in a totally random place',
    'Trying something new together',
    'A long drive or ride with no plan',
    'Something cute that matches',
    'A mini photoshoot for the two of us',
    'Surprising each other with a tiny gift',
    'A no-phones evening, just us',
    'A game where the loser owes a hug and a kiss',
    'Forehead kisses for no reason',
    'Making up with a hug after every silly fight',
    'A night walk under the stars',
    'Choosing each other, every single day'
  ];
  const wishesEl = $('#wishes'), countEl = $('#count'), KEY = 'lakshu-2027';
  let done = [];
  try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { done = []; }
  const saveDone = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) { /* storage unavailable: fine */ } };
  const updateCount = () => { countEl.textContent = done.length + ' of ' + WISHES.length + ' ♡'; };
  WISHES.forEach((text, i) => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.className = 'wish'; b.type = 'button'; b.style.setProperty('--i', i);
    b.setAttribute('aria-pressed', done.includes(i));
    if (done.includes(i)) b.classList.add('done');
    b.innerHTML = '<span class="no">' + String(i + 1).padStart(2, '0') + '</span><span class="tx"></span><span class="chk" aria-hidden="true"></span>';
    $('.tx', b).textContent = text;
    b.addEventListener('click', () => {
      const on = !b.classList.contains('done');
      b.classList.toggle('done', on); b.setAttribute('aria-pressed', on);
      done = on ? [...done, i] : done.filter(n => n !== i);
      saveDone(); updateCount();
      if (on) { burst($('.chk', b), 6); sfx.tick(); }
      if (done.length === WISHES.length) { sfx.fanfare(); burst(countEl, 36); setTimeout(() => burst(countEl, 30), 500); }
    });
    li.appendChild(b); wishesEl.appendChild(li);
  });
  updateCount();
  $('#open2027').addEventListener('click', () => {
    burst($('#open2027'), 26); sfx.sparkle();
    $('#pick').hidden = true; $('#listWrap').hidden = false;
    $('#listWrap').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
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
    sfx.fanfare(); burst(b, 28); setTimeout(() => burst(answer, 20), 350); $('#yesNext').hidden = false; $('#otherHint').hidden = false; $('#timeBtn').classList.add('nudge');
  }));
})();
