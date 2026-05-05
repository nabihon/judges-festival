// judges-app.js — shared keyboard shortcuts + roster filter/sort
// Single-file, no build. Load with <script src="judges-app.js"></script> before </body>.
(function () {
  'use strict';

  const ORDER = ['othniel','ehud','shamgar','deborah','gideon','tola','jair','jephthah','ibzan','elon','abdon','samson'];
  const META = {
    othniel:  { idx:1,  major:true,  years:40, display:'OTHNIEL' },
    ehud:     { idx:2,  major:true,  years:80, display:'EHUD' },
    shamgar:  { idx:3,  major:false, years:0,  display:'SHAMGAR' },
    deborah:  { idx:4,  major:true,  years:40, display:'DEBORAH' },
    gideon:   { idx:5,  major:true,  years:40, display:'GIDEON' },
    tola:     { idx:6,  major:false, years:23, display:'TOLA' },
    jair:     { idx:7,  major:false, years:22, display:'JAIR' },
    jephthah: { idx:8,  major:true,  years:6,  display:'JEPHTHAH' },
    ibzan:    { idx:9,  major:false, years:7,  display:'IBZAN' },
    elon:     { idx:10, major:false, years:10, display:'ELON' },
    abdon:    { idx:11, major:false, years:8,  display:'ABDON' },
    samson:   { idx:12, major:true,  years:20, display:'SAMSON' },
  };

  const pageMatch = location.pathname.match(/judge-([a-z]+)\.html/i);
  const currentJudge = pageMatch ? pageMatch[1].toLowerCase() : null;
  const isJudgePage = currentJudge && META[currentJudge];
  const isRoster = /judges-roster\.html/i.test(location.pathname);

  // ---------- KEYBOARD SHORTCUTS ----------
  function neighbors() {
    if (!isJudgePage) return { prev: null, next: null };
    const i = ORDER.indexOf(currentJudge);
    return {
      prev: i > 0 ? `judge-${ORDER[i-1]}.html` : null,
      next: i < ORDER.length-1 ? `judge-${ORDER[i+1]}.html` : null,
    };
  }

  function injectStyle() {
    if (document.getElementById('judges-app-style')) return;
    const s = document.createElement('style');
    s.id = 'judges-app-style';
    s.textContent = `
      .judges-kbd { display:inline-block; padding:2px 8px; background:rgba(212,176,106,.12); border:1px solid rgba(212,176,106,.4); border-radius:3px; font-family:monospace; font-size:11px; color:#e8d5a0; min-width:24px; text-align:center; }
      .judges-hint { position:fixed; bottom:14px; right:14px; z-index:60; padding:6px 12px; background:rgba(5,8,16,.85); backdrop-filter:blur(8px); border:1px solid rgba(212,176,106,.3); border-radius:3px; font-family:Cinzel,serif; font-size:10px; letter-spacing:.2em; color:rgba(232,213,160,.8); cursor:pointer; user-select:none; transition:all .2s; }
      .judges-hint:hover { color:#e8d5a0; border-color:rgba(212,176,106,.6); }
      @media (max-width:767px) { .judges-hint { display:none; } }
      #judges-help { position:fixed; inset:0; z-index:100; background:rgba(5,8,16,.92); backdrop-filter:blur(16px); display:none; align-items:center; justify-content:center; }
      #judges-help.show { display:flex; }
      .judges-filter-chip { background: rgba(212,176,106,.06); border: 1px solid rgba(212,176,106,.3); color: rgba(232,213,160,.7); cursor: pointer; font-family: Cinzel,serif; transition: all .2s; }
      .judges-filter-chip:hover { background: rgba(212,176,106,.12); color: #e8d5a0; }
      .judges-filter-chip.active { background: rgba(212,176,106,.2); border-color: rgba(212,176,106,.7); color: #e8d5a0; }
    `;
    document.head.appendChild(s);
  }

  function injectHint() {
    if (document.getElementById('judges-hint')) return;
    const el = document.createElement('div');
    el.id = 'judges-hint';
    el.className = 'judges-hint';
    el.innerHTML = '<span style="margin-right:6px;">Press</span><span class="judges-kbd" style="font-family:monospace;">?</span><span style="margin-left:6px;">for keys</span>';
    el.addEventListener('click', () => toggleHelp(true));
    document.body.appendChild(el);
  }

  function ensureHelp() {
    let el = document.getElementById('judges-help');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'judges-help';
    el.innerHTML = '\
      <div class="judges-help-card" style="max-width:28rem; width:90%; margin:0 1.5rem; padding:2rem; border-radius:2px; background:linear-gradient(#0a1628,#0a1628) padding-box, linear-gradient(135deg,#d4b06a 0%,#6a4f25 50%,#d4b06a 100%) border-box; border:1px solid transparent; color:#ece1c4;">\
        <div style="text-align:center; margin-bottom:1.5rem;">\
          <div style="font-family:Cinzel,serif; letter-spacing:0.4em; font-size:10px; color:#d4b06a;">— SHORTCUTS —</div>\
          <div style="font-family:Cinzel,serif; font-size:1.5rem; margin-top:0.5rem; text-transform:uppercase; letter-spacing:.05em;">Keyboard Map</div>\
        </div>\
        <ul style="list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:0.65rem; font-size:14px;">\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>이전 사사 / Previous</span><span class="judges-kbd">←</span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>다음 사사 / Next</span><span class="judges-kbd">→</span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>로스터로 / Back to roster</span><span class="judges-kbd">Esc</span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>1~9번 사사로 점프</span><span class="judges-kbd">1-9</span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>10·11·12번 사사</span><span><span class="judges-kbd">0</span> <span class="judges-kbd">-</span> <span class="judges-kbd">=</span></span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>랜덤 사사 / Random</span><span class="judges-kbd">R</span></li>\
          <li style="display:flex; justify-content:space-between; align-items:center;"><span>이 도움말 / Help</span><span class="judges-kbd">?</span></li>\
        </ul>\
        <div style="margin-top:1.5rem; text-align:center; font-size:11px; letter-spacing:0.3em; color:rgba(212,176,106,.6); text-transform:uppercase;">Click outside · Esc · ?</div>\
      </div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) toggleHelp(false); });
    return el;
  }
  function toggleHelp(force) {
    const el = ensureHelp();
    const show = force === undefined ? !el.classList.contains('show') : !!force;
    el.classList.toggle('show', show);
  }

  function jumpToIdx(idx) {
    if (idx < 1 || idx > ORDER.length) return;
    const target = ORDER[idx - 1];
    if (target && target !== currentJudge) {
      location.href = 'judge-' + target + '.html';
    }
  }

  document.addEventListener('keydown', e => {
    const t = e.target;
    if (t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const help = document.getElementById('judges-help');
    const helpOpen = !!(help && help.classList.contains('show'));

    if (e.key === 'Escape') {
      if (helpOpen) { toggleHelp(false); e.preventDefault(); return; }
      if (isJudgePage) { location.href = 'judges-roster.html'; e.preventDefault(); return; }
      return;
    }
    if (e.key === '?') { toggleHelp(); e.preventDefault(); return; }
    if (helpOpen) return;

    const { prev, next } = neighbors();
    if (e.key === 'ArrowLeft' && prev)  { location.href = prev; e.preventDefault(); }
    else if (e.key === 'ArrowRight' && next) { location.href = next; e.preventDefault(); }
    else if (/^[1-9]$/.test(e.key))     { jumpToIdx(parseInt(e.key, 10)); }
    else if (e.key === '0')             { jumpToIdx(10); }
    else if (e.key === '-')             { jumpToIdx(11); }
    else if (e.key === '=')             { jumpToIdx(12); }
    else if (e.key === 'r' || e.key === 'R') {
      const others = ORDER.filter(n => n !== currentJudge);
      const pick = others[Math.floor(Math.random() * others.length)];
      location.href = 'judge-' + pick + '.html';
    }
  });

  // ---------- ROSTER FILTER + SORT ----------
  function nameFromHref(a) {
    const m = (a.getAttribute('href') || '').match(/^judge-([a-z]+)\.html/i);
    return m ? m[1].toLowerCase() : null;
  }

  function setupRoster() {
    if (!isRoster) return;
    const grid = document.getElementById('roster-grid');
    if (!grid) return;

    let activeFilter = 'all';
    let activeSort = 'era';

    function applyFiltersSort() {
      const cards = Array.from(grid.querySelectorAll(':scope > a[href^="judge-"]'));
      cards.sort((a, b) => {
        const ma = META[nameFromHref(a)], mb = META[nameFromHref(b)];
        if (!ma || !mb) return 0;
        if (activeSort === 'era')         return ma.idx - mb.idx;
        if (activeSort === 'years-desc')  return mb.years - ma.years;
        if (activeSort === 'years-asc')   return ma.years - mb.years;
        if (activeSort === 'name')        return ma.display.localeCompare(mb.display);
        return 0;
      });
      cards.forEach(c => grid.appendChild(c));

      let visible = 0;
      cards.forEach(card => {
        const m = META[nameFromHref(card)];
        if (!m) return;
        let show = true;
        if (activeFilter === 'major')      show = m.major;
        else if (activeFilter === 'minor') show = !m.major;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      const counter = document.getElementById('judges-filter-count');
      if (counter) counter.textContent = visible + ' SHOWN';
    }

    const filterBar = document.getElementById('roster-filter');
    if (filterBar) {
      filterBar.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', () => {
          filterBar.querySelectorAll('[data-filter]').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeFilter = btn.getAttribute('data-filter');
          applyFiltersSort();
        });
      });
    }
    const sortSel = document.getElementById('roster-sort');
    if (sortSel) sortSel.addEventListener('change', () => { activeSort = sortSel.value; applyFiltersSort(); });

    applyFiltersSort();
  }

  // ---------- BOOT ----------
  function init() {
    injectStyle();
    injectHint();
    setupRoster();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.JudgesApp = { ORDER, META };
})();
