(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const dot = d => d.replaceAll('-', '.');

  /* 위치 경로 드롭다운 : 하나만 열기, 바깥 클릭 시 닫기 */
  const drops = $$('.crumb details');
  document.addEventListener('click', e => drops.forEach(d => { if (!d.contains(e.target)) d.open = false; }));
  addEventListener('keydown', e => { if (e.key === 'Escape') drops.forEach(d => d.open = false); });

  $$('[data-soon]').forEach(b => b.onclick = () => {
    const t = $('#toast'); t.textContent = '파일은 준비 중입니다.'; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  });

  /* 공지사항 / 자료실 */
  const board = $('[data-board]');
  if (board) {
    const rows = board.dataset.board === 'archive' ? ARCHIVE : NEWS.filter(n => n.cat === '공지사항');
    const draw = q => {
      const list = rows.filter(n => n.title.includes(q));
      $('#count').textContent = list.length;
      $('#boardBody').innerHTML = list.length ? list.map((n, i) =>
        `<tr><td data-th="번호">${list.length - i}</td><td data-th="구분">${n.cat}</td><td data-th="제목" class="left"><a href="#" data-page="community/view.html" title="${n.title} 페이지 이동">${n.title}</a></td><td data-th="등록일">${dot(n.date)}</td></tr>`
      ).join('') : '<tr><td colspan="4">검색 결과가 없습니다.</td></tr>';
    };
    $('#boardSearch').onsubmit = e => { e.preventDefault(); draw($('#bq').value.trim()); };
    draw('');
  }

  /* 대회일정 */
  if ($('#schBody')) {
    const draw = type => {
      const list = SCHEDULE.filter(s => type === '전체' || s.type === type);
      if (!list.length) { $('#schBody').innerHTML = '<tr><td colspan="4">등록된 대회일정이 없습니다.</td></tr>'; return; }
      $('#schBody').innerHTML = list.map(s =>
        `<tr><td data-th="구분">${s.type}</td><td data-th="대회명">${s.title}</td><td data-th="기간">${dot(s.start)} ~ ${dot(s.end)}</td><td data-th="장소">${s.place}</td></tr>`).join('');
    };
    $$('#subTabs button').forEach(b => b.onclick = () => {
      $$('#subTabs button').forEach(x => x.classList.toggle('on', x === b)); draw(b.dataset.v);
    });
    draw('전체');
  }

  /* 사격장안내 : 지역·구분 선택 */
  if ($('#rgBody')) {
    const area = $('#rgArea'), type = $('#rgType');
    RANGE_AREAS.forEach(v => area.add(new Option(v, v)));
    RANGE_TYPES.forEach(v => type.add(new Option(v, v)));
    const guns = ['권총 공기', '권총 실탄', '소총 공기', '소총 실탄', '산탄총'];
    const draw = () => {
      const list = RANGES.filter(r => (!area.value || r.area === area.value) && (!type.value || r.type === type.value));
      $('#rgBody').innerHTML = list.length ? list.map(r =>
        `<tr><td>${r.area}</td><td>${r.type}</td><td>${r.name}</td>${guns.map((g, i) =>
          `<td>${r.guns[i] ? `<b aria-hidden="true">●</b><span class="sr">${g} 가능</span>` : ''}</td>`).join('')}<td class="tel">${r.tel}</td></tr>`
      ).join('') : '<tr><td colspan="9">해당하는 사격장이 없습니다.</td></tr>';
    };
    area.onchange = type.onchange = draw;
    draw();
  }
})();
