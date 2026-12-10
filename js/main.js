(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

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

  $('#btnSearch').onclick = () => { scrollTo({top:0}); $('#q').focus({preventScroll:true}); };
  $('.search').onsubmit = e => { e.preventDefault(); toast('검색 기능은 개발 단계에서 연결됩니다.'); };

  /* 파트1 슬라이드 */
  const slides = $$('.slide'), copies = $$('.copy');
  let idx = 0, timer = null;
  const show = n => {
    idx = (n + slides.length) % slides.length;
    slides.forEach((s,i) => s.classList.toggle('on', i === idx));
    copies.forEach((c,i) => c.hidden = i !== idx);
    $('#cur').textContent = '0' + (idx + 1);
  };
  const play = on => {
    clearInterval(timer); timer = on ? setInterval(() => show(idx + 1), 5000) : null;
    $('#play').textContent = on ? '❚❚' : '▶';
    $('#play').setAttribute('aria-label', on ? '자동재생 정지' : '자동재생 시작');
  };
  $$('.ctrl [data-dir]').forEach(b => b.onclick = () => show(idx + +b.dataset.dir));
  $('#play').onclick = () => play(!timer);
  play(!matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 파트3 새소식 */
  const dot = d => d.replaceAll('-', '.');
  function news(cat){
    const list = NEWS.filter(n => cat === '전체' || n.cat === cat).slice(0, 4);
    $('#newsList').innerHTML = list.length ? list.map(n =>
      `<li><a href="#" data-page="community/view.html"><em>${n.cat}</em><b>${n.title}</b><time datetime="${n.date}">${dot(n.date)}</time></a></li>`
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
      `<li><div class="top"><span class="type">${s.type}</span><span class="dday">${dday(s)}</span></div>
       <b>${s.title}</b><span>${dot(s.start)} ~ ${dot(s.end)}</span><span>${s.place}</span></li>`
    ).join('') : '<li class="empty">해당 조건의 대회가 없습니다.</li>';
    $('#schList').scrollLeft = 0;
  }
  const tabs = (id, fn) => $$(id + ' button').forEach(b => b.onclick = () => {
    $$(id + ' button').forEach(x => x.classList.toggle('on', x === b)); fn(b.dataset.v);
  });
  tabs('#newsTabs', news);
  tabs('#schTabs', v => { type = v; schedule(); });
  $('#month').onchange = schedule;
  news('전체'); schedule();

  /* 가로 슬라이드 버튼 */
  $$('[data-target]').forEach(b => b.onclick = () => {
    const el = document.getElementById(b.dataset.target);
    el.scrollBy({left: +b.dataset.dir * el.clientWidth * .8, behavior:'smooth'});
  });
})();
