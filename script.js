(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---- Photo config: edit here. Remove a line to hide a photo. ---- */
  const MEMORIES = [
    { src: 'photos/memory1.jpg', caption: 'One of my favourite memories.', alt: 'Mushy and Lakshu together' },
    { src: 'photos/memory2.jpg', caption: 'A moment I wish I could relive.', alt: 'A treasured moment together' },
    { src: 'photos/memory3.jpg', caption: 'Just us being us.', alt: 'Mushy and Lakshu being themselves' },
    { src: 'photos/memory4.jpg', caption: 'A little memory, a lot of happiness.', alt: 'A happy memory together' },
    { src: 'photos/memory5.jpg', caption: 'My favourite kind of chaos.', alt: 'A chaotic, fun moment together' },
    { src: 'photos/memory6.jpg', caption: 'A moment worth keeping forever.', alt: 'A moment worth keeping' }
  ];

  /* ---- Floating hearts (capped for performance) ---- */
  const heartsEl = $('#hearts');
  function spawnHeart() {
    if (document.hidden || reduced || heartsEl.childElementCount > 14) return;
    const h = document.createElement('div');
    const size = 12 + Math.random() * 20;
    h.className = 'fh';
    h.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${9 + Math.random() * 8}s`;
    h.innerHTML = '<svg><use href="#heart"/></svg>';
    h.addEventListener('animationend', () => h.remove());
    heartsEl.appendChild(h);
  }
  setInterval(spawnHeart, 1100);

  /* ---- Burst of hearts/sparkles from an element ---- */
  function burst(origin, n = 18) {
    if (reduced) return;
    const r = origin.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'spark');
      s.innerHTML = `<use href="#${i % 3 ? 'heart' : 'sparkle'}"/>`;
      const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 110;
      s.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 40}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1300);
    }
  }

  /* ---- Screen navigation ---- */
  function go(id) {
    const cur = $('.screen.active'), next = $('#' + id);
    if (!next || cur === next) return;
    const show = () => {
      cur.classList.remove('active', 'leaving');
      next.classList.add('active');
      window.scrollTo({ top: 0 });
      const h = $('h1,h2', next); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    };
    if (reduced) return show();
    cur.classList.add('leaving');
    setTimeout(show, 450);
  }
  $$('[data-next]').forEach(b => b.addEventListener('click', () => go(b.dataset.next)));

  /* ---- Envelope ---- */
  const env = $('#envelope'), openBtn = $('#openBtn');
  openBtn.addEventListener('click', () => {
    openBtn.disabled = true;
    env.classList.add('open');
    burst(env, 12);
    setTimeout(() => go('s2'), reduced ? 0 : 2200);
  });

  /* ---- Gallery: only shows photos that actually load ---- */
  const gallery = $('#gallery');
  MEMORIES.forEach((m, i) => {
    const img = new Image();
    img.alt = m.alt; img.loading = 'lazy';
    img.onload = () => {
      const fig = document.createElement('figure');
      fig.className = 'polaroid';
      fig.style.setProperty('--r', [-4, 3, -2, 4, -3, 2][i % 6] + 'deg');
      const cap = document.createElement('figcaption');
      cap.textContent = m.caption;
      fig.append(img, cap);
      gallery.appendChild(fig);
    };
    img.src = m.src; // on error nothing is added, so no broken icons
  });

  /* ---- Promises stagger index ---- */
  $$('.promises li').forEach((li, i) => li.style.setProperty('--i', i));

  /* ---- Gift ---- */
  const gift = $('#gift'), secret = $('#secret'), finalBtn = $('#finalBtn');
  gift.addEventListener('click', () => {
    const opened = gift.classList.toggle('opened');
    gift.setAttribute('aria-expanded', opened);
    gift.setAttribute('aria-label', opened ? 'Close the gift box' : 'Open the gift box');
    secret.hidden = !opened;
    finalBtn.hidden = !opened;
    if (opened) burst(gift, 22);
  });

  /* ---- Final answers (both always available) ---- */
  const answer = $('#answer');
  const replies = {
    yes: 'YAY! A fresh little beginning. I love you, Lakshu. ♡',
    time: "That's okay. Take all the time you need. I'll respect that. ♡"
  };
  $$('[data-answer]').forEach(b => b.addEventListener('click', () => {
    answer.textContent = replies[b.dataset.answer];
    if (b.dataset.answer === 'yes') { burst(b, 28); setTimeout(() => burst(answer, 20), 350); }
  }));
})();
