(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let toastTimer;
  function toast(msg){
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }
  /* 서브페이지는 다음 단계 작업 */
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-page]');
    if (a) { e.preventDefault(); toast('서브페이지는 준비 중입니다.'); }
  });

  /* 헤더 / TOP */
  const onScroll = () => {
    $('#header').classList.toggle('solid', scrollY > 100);
    $('#top').classList.toggle('show', scrollY > 500);
  };
  addEventListener('scroll', onScroll, {passive:true}); onScroll();
  $('#top').onclick = () => scrollTo({top:0});

  /* 상단 메가메뉴 : 올리는 즉시 열리고, 흰 영역(헤더+메뉴판)을 벗어나면 닫힘 */
  const header = $('#header'), gnb = $('.gnb'), items = $$('.gnb-item');
  /* 하위메뉴 열을 대메뉴 위치에 맞춤 */
  const gnbAlign = () => {
    const base = header.getBoundingClientRect().left;
    header.style.setProperty('--gx', (items[0].getBoundingClientRect().left - base) + 'px');
    items.forEach(x => {
      const r = x.getBoundingClientRect();
      x.style.setProperty('--x', (r.left - base) + 'px');
      x.style.setProperty('--w', r.width + 'px');
      x.style.setProperty('--tx', (x.querySelector('.gnb-top span').getBoundingClientRect().left - r.left) + 'px');
    });
  };
  addEventListener('resize', gnbAlign);
  const gnbOpen = li => {
    if (li) gnbAlign();
    header.classList.toggle('open', !!li);
    items.forEach(x => x.classList.toggle('on', x === li));
  };
  items.forEach(li => {
    li.addEventListener('mouseenter', () => gnbOpen(li));
    li.addEventListener('focusin', () => gnbOpen(li));
  });
  header.addEventListener('mouseleave', () => gnbOpen(null));
  gnb.addEventListener('focusout', e => { if (!gnb.contains(e.relatedTarget)) gnbOpen(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') gnbOpen(null); });

  /* 전체메뉴 */
  const menu = open => {
    $('#allMenu').hidden = !open;
    $('#btnMenu').setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    (open ? $('#btnClose') : $('#btnMenu')).focus();
  };
  $('#btnMenu').onclick = () => menu(true);
  $('#btnClose').onclick = () => menu(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#allMenu').hidden) menu(false); });

  if ($('.hero')) {

  /* 파트1 슬라이드 */
  const slides = $$('.slide'), copies = $$('.copy');
  let idx = 0, timer = null;
  const show = n => {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s,i) => s.classList.toggle('on', i === idx));
    if (copies.length > 1) copies.forEach((c,i) => c.hidden = i !== idx);
    $('#cur').textContent = '0' + (idx + 1);
  };
  const play = on => {
    clearInterval(timer); timer = on ? setInterval(() => show(idx + 1), 5000) : null;
    $('#play').textContent = on ? '❚❚' : '▶';
    $('#play').setAttribute('aria-label', on ? '자동재생 정지' : '자동재생 시작');
  };
  $$('.ctrl [data-dir]').forEach(b => b.onclick = () => { show(idx + +b.dataset.dir); if (timer) play(true); });
  $('#play').onclick = () => play(!timer);
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 첫 슬라이드 : 사진이 준비되면 확대 시작 (처음부터 .on 이라 그냥 두면 확대된 채로 뜸) */
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => $('.hero').classList.add('go')));
  const first = new Image();
  first.onload = first.onerror = go;
  first.src = (slides[0].style.backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1] || '';
  setTimeout(go, 1500);

  /* 파트3 새소식 */
  const dot = d => d.replaceAll('-', '.');
  function news(cat){
    const list = NEWS.filter(n => cat === '전체' || n.cat === cat).slice(0, 4);
    $('#newsList').innerHTML = list.length ? list.map(n =>
      `<li><a href="#" data-page="community/view.html" title="${n.title} 페이지 이동"><em>${n.cat}</em><b>${n.title}</b><time datetime="${n.date}">${dot(n.date)}</time></a></li>`
    ).join('') : '<li class="empty">등록된 게시물이 없습니다.</li>';
  }

  /* 파트3 대회일정 */
  const months = [...new Set(SCHEDULE.map(s => s.start.slice(0,7)))];
  $('#month').innerHTML = '<option value="">전체 월</option>' +
    months.map(m => `<option value="${m}">${m.slice(0,4)}년 ${+m.slice(5)}월</option>`).join('');
  let type = '전체';
  function dday(s){
    const day = t => new Date(t + 'T00:00:00');
    const now = new Date(); now.setHours(0,0,0,0);
    if (now > day(s.end)) return '종료';
    if (now >= day(s.start)) return '대회 중';
    return 'D-' + Math.round((day(s.start) - now) / 864e5);
  }
  function schedule(){
    const m = $('#month').value;
    const list = SCHEDULE.filter(s => (type === '전체' || s.type === type) && s.start.startsWith(m));
    $('#schList').innerHTML = list.length ? list.map(s =>
      `<li class="t-${{'시·도':'local','국내':'nat','국제':'world'}[s.type]}"><div class="top"><span class="type">${s.type}</span><span class="dday">${dday(s)}</span></div>
       <b>${s.title}</b><span>${dot(s.start)} ~ ${dot(s.end)}</span><span>${s.place}</span></li>`
    ).join('') : '<li class="empty">해당 조건의 대회가 없습니다.</li>';
    $('#schList').scrollLeft = 0;
  }
  const tabs = (id, fn) => $$(id + ' button').forEach(b => b.onclick = () => {
    $$(id + ' button').forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v);
  });
  const MORE = {'전체':['community/notice.html','공지사항'],'공지사항':['community/notice.html','공지사항'],'대회일정':['match/schedule.html','대회일정'],'경기결과':['match/result.html','경기결과']};
  const more = v => { const a = $('#newsMore'); a.href = MORE[v][0]; a.title = MORE[v][1] + ' 더보기 페이지 이동'; a.firstElementChild.textContent = MORE[v][1] + ' '; };
  tabs('#newsTabs', v => { news(v); more(v); });
  tabs('#schTabs', v => { type = v; schedule(); });
  $('#month').onchange = schedule;
  news('전체'); schedule();
  /* 등록된 대회일정이 없으면 대회일정 영역 전체를 숨깁니다 */
  if (!SCHEDULE.length) $('#schBlock').hidden = true;

  /* 가로 슬라이드 버튼 */
  $$('[data-target]:not([data-target="banList"])').forEach(b => b.onclick = () => {
    const el = document.getElementById(b.dataset.target);
    el.scrollBy({left: +b.dataset.dir * el.clientWidth * .8, behavior:'smooth'});
  });

  /* 배너존 자동 넘김 */
  const ban = $('#banList');
  let banTimer = null, banOn = !still, banHold = false;
  const banMove = dir => {
    const step = ban.firstElementChild.getBoundingClientRect().width + 20;
    const max = ban.scrollWidth - ban.clientWidth;
    let x = ban.scrollLeft + dir * step;
    if (dir > 0 && ban.scrollLeft >= max - 5) x = 0;
    if (dir < 0 && ban.scrollLeft <= 5) x = max;
    ban.scrollTo({left:x, behavior:'smooth'});
  };
  const banState = () => {
    $('#banPlay').textContent = banOn ? '❚❚' : '▶';
    $('#banPlay').setAttribute('aria-label', banOn ? '배너 자동넘김 정지' : '배너 자동넘김 시작');
  };
  $$('[data-target="banList"]').forEach(b => b.onclick = () => banMove(+b.dataset.dir));
  $('#banPlay').onclick = () => { banOn = !banOn; banState(); };
  ban.onmouseenter = ban.onfocusin = () => banHold = true;
  ban.onmouseleave = ban.onfocusout = () => banHold = false;
  banTimer = setInterval(() => { if (banOn && !banHold) banMove(1); }, 3500);
  banState();

  }

  /* 스크롤 등장 효과 : [묶음, 대상, 효과(번갈아 적용), 간격ms] */
  if (!still && 'IntersectionObserver' in window) {
    const FX = [
      ['.quick-sec .inner', 'h2,.lead', ['sway'], 120],
      ['.quick-list', '.q', ['left','up','up','right'], 110],
      ['.sec-head', 'h2', ['sway'], 0],
      ['.sec-head', '.tabs,.more,select,.arrows', ['right'], 90],
      ['#newsList', 'li', ['left','right'], 120],
      ['#schList', 'li', ['right'], 110],
      ['#galList', 'li', ['up','zoom'], 130],
      ['.ban-head', 'h2', ['sway'], 0],
      ['.ban-wrap', '.ban', ['rush'], 0],
      ['.sub-body section', '.s-title,.block', ['left','up'], 100],
      ['.family', '.half', ['left','right'], 0],
      ['.p-row', 'h3', ['left'], 0],
      ['.p-row ul', 'li', ['zoom'], 80],
      ['.foot-map .sitemap', '.map-col', ['up'], 110],
      ['.foot-info .inner', '.logo,address,.policy', ['left'], 100]
    ];
    /* 아래로 내려오면 실행, 위로 올라가 화면 밑으로 벗어나면 초기화 → 다시 내려오면 재실행 */
    const jobs = new Map(), played = new Set();
    FX.forEach(([group, target, names, gap]) => $$(group).forEach(g => {
      jobs.set(g, (jobs.get(g) || []).concat([[target, names, gap]]));
    }));
    const each = (g, fn) => jobs.get(g).forEach(([target, names, gap]) =>
      g.querySelectorAll(target).forEach((el, i) => fn(el, names[i % names.length], i * gap)));
    const clear = el => {
      [...el.classList].filter(c => c.startsWith('fx-')).forEach(c => el.classList.remove(c));
      el.style.animationDelay = '';
    };
    const hide = g => each(g, el => { clear(el); el.classList.add('fx-wait'); });
    document.addEventListener('animationend', e => {
      if (e.animationName.startsWith('dj')) clear(e.target);
    });
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      const g = en.target;
      if (en.isIntersecting) {
        if (played.has(g)) return;
        played.add(g);
        each(g, (el, name, delay) => { clear(el); el.style.animationDelay = delay + 'ms'; el.classList.add('fx-' + name); });
      } else if (en.rootBounds && en.boundingClientRect.top >= en.rootBounds.bottom) {
        played.delete(g); hide(g);
      }
    }), {threshold:0, rootMargin:'0px 0px -60px 0px'});
    jobs.forEach((_, g) => { hide(g); io.observe(g); });
  }
})();

/* 집중선 · 회전 배경 */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SPEED = { idle: 1, max: 14, line: .018, turn: .012 };   // 속도 조절값

  /* 1) 집중선 */
  const cv = document.createElement('canvas');
  cv.className = 'focus-lines'; cv.setAttribute('aria-hidden', 'true');
  hero.insertBefore(cv, hero.querySelector('.inner'));
  const g = cv.getContext('2d');
  const lines = Array.from({ length: 150 }, (_, i) => ({
    a: (i + Math.random() * .8) / 150 * Math.PI * 2, p: Math.random(),
    len: .12 + Math.random() * .22, w: .002 + Math.random() * .006,
    o: .06 + Math.random() * .15, s: .6 + Math.random() * .9
  }));
  let W = 0, H = 0, turn = 0, boost = 0, seen = true;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  const paint = dt => {
    const cx = W * (W >= 1200 ? .4 : .5), cy = H * .5, R = Math.hypot(Math.max(cx, W - cx), H / 2);
    const v = SPEED.idle + boost;
    turn += SPEED.turn * dt * v;
    g.clearRect(0, 0, W, H);
    for (const l of lines) {
      l.p = (l.p + SPEED.line * dt * v * l.s) % 1;
      const r0 = R * (1.05 - l.p * .75), r1 = r0 + R * l.len * (1 + boost * .09), a = l.a + turn;
      const fade = Math.min(1, l.p * 5, (1 - l.p) * 4);
      g.fillStyle = `rgba(255,255,255,${(l.o * fade * (1 + boost * .05)).toFixed(3)})`;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a - l.w) * r1, cy + Math.sin(a - l.w) * r1);
      g.lineTo(cx + Math.cos(a + l.w) * r1, cy + Math.sin(a + l.w) * r1);
      g.fill();
    }
  };

  /* 2) 회전 배경 : 표적지, 조준경 */
  const C = (r, extra = '') => `<circle cx="100" cy="100" r="${r}" ${extra}/>`;
  const ticks = (n, r1, r2) => Array.from({ length: n }, (_, i) =>
    `<path d="M100 ${100 - r2}V${100 - r1}" transform="rotate(${i * 360 / n} 100 100)"/>`).join('');
  const ART = {
    target: [96, 82, 68, 54, 40].map(r => C(r)).join('') + C(26, 'fill="currentColor"') +
      [1, 2, 3, 4, 5].map(i => `<text x="100" y="${100 - 21 - i * 14}" font-size="7" fill="currentColor" stroke="none" text-anchor="middle">${9 - i}</text>`).join('') +
      '<g fill="currentColor" stroke="none"><circle cx="137" cy="79" r="4"/><circle cx="71" cy="132" r="4"/><circle cx="128" cy="141" r="4"/></g>',
    scope: C(96, 'stroke-dasharray="46 14"') + C(80) + C(48, 'stroke-dasharray="3 7"') + C(9) + ticks(60, 80, 87) +
      '<path d="M100 4V70M100 130v66M4 100h66M130 100h66" stroke-width="2"/>'
  };
  const PLACE = [   // [섹션 번호, 모양, 위치, 색, 회전 방향·배율]
    [0, 'scope', 'left:-250px;top:0', '', .22],
    [1, 'target', 'right:-230px;top:30px', 'red', -.18],
    [2, 'scope', 'left:-290px;bottom:0', 'teal', .15],
    [3, 'target', 'left:-220px;top:40px', '', .2],
    [3, 'scope', 'right:-250px;top:20px', 'red', -.24]
  ];
  const secs = document.querySelectorAll('.hero ~ .sec');
  const decos = PLACE.filter(p => secs[p[0]]).map(([i, kind, pos, color, k]) => {
    const d = document.createElement('div');
    d.className = 'deco ' + color; d.style.cssText = pos; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = `<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.2">${ART[kind]}</svg>`;
    secs[i].prepend(d);
    return { el: d.firstChild, k };
  });

  size();
  addEventListener('resize', () => { size(); if (still) paint(0); });
  if (still) { paint(0); return; }   // 운영체제 '동작 줄이기' 설정 시 정지 화면
  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(hero);

  let last = performance.now(), lastY = scrollY, smooth = scrollY;
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000) || .016; last = now;
    const moved = Math.abs(scrollY - lastY); lastY = scrollY;
    boost = Math.min(SPEED.max, Math.max(boost * Math.pow(.08, dt), moved * .35));
    if (seen) paint(dt);
    if (Math.abs(scrollY - smooth) > .3) {
      smooth += (scrollY - smooth) * Math.min(1, dt * 7);
      decos.forEach(d => d.el.style.transform = `rotate(${(smooth * d.k).toFixed(2)}deg)`);
    }
    requestAnimationFrame(frame);
  };
  decos.forEach(d => d.el.style.transform = `rotate(${(smooth * d.k).toFixed(2)}deg)`);
  requestAnimationFrame(frame);
})();
