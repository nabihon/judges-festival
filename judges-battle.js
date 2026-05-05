// judges-battle.js — turn-based party RPG for the Judges suite.
// Single-file, vanilla. Loads after judges-app.js, which exposes window.JudgesApp.{ORDER, META}.
(function () {
  'use strict';

  const $  = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));
  const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const choice = arr => arr[Math.floor(Math.random() * arr.length)];

  // ---------------- DATA ----------------
  // Six "yokes" — the oppressors named in Judges, broken by the named judge.
  // peaceVerse / peaceVerseFull = "땅의 평온" verse appended to the victory modal.
  const STAGES = [
    { id:1, signature:'othniel', yoke:'쿠샨 리샤다임', verse:'사사기 3:8',
      verseFull:'"여호와께서 그들을 메소포타미아 왕 손에 파시매 그들이 팔 년을 섬겼더라"',
      peaceVerse:'사사기 3:11',
      peaceVerseFull:'"그 땅이 평온한 지 사십 년에 그나스의 아들 옷니엘이 죽었더라"',
      land:'ARAM-NAHARAIM', years:8, glyph:'♛', accent:'#3b6ea8',
      enemies:[
        { name:'아람 보병',         hp:40, atk:[6,9],   glyph:'⚔' },
        { name:'아람 보병',         hp:40, atk:[6,9],   glyph:'⚔' },
        { name:'쿠샨 리샤다임',     hp:90, atk:[10,14], glyph:'♛', boss:true },
      ]},
    { id:2, signature:'ehud', yoke:'에글론 (모압)', verse:'사사기 3:14',
      verseFull:'"이스라엘 자손이 모압 왕 에글론을 십팔 년 동안 섬겼더라"',
      peaceVerse:'사사기 3:30',
      peaceVerseFull:'"그 날에 모압이 이스라엘의 수하에 항복하매 그 땅이 팔십 년 동안 평온하였더라"',
      land:'MOAB · 종려나무 성읍', years:18, glyph:'☩', accent:'#7a3da8',
      enemies:[
        { name:'모압 호위병',       hp:50, atk:[7,11],  glyph:'⚔' },
        { name:'모압 호위병',       hp:50, atk:[7,11],  glyph:'⚔' },
        { name:'에글론 왕',         hp:110, atk:[11,15], glyph:'☩', boss:true },
      ]},
    { id:3, signature:'deborah', yoke:'야빈 / 시스라 (가나안)', verse:'사사기 4:2-3',
      verseFull:'"하솔에서 통치하는 가나안 왕 야빈… 철 병거 구백 승이 있어 이스라엘 자손을 이십 년 동안 심히 학대하였으므로"',
      peaceVerse:'사사기 5:31',
      peaceVerseFull:'"여호와여 주의 원수들은 다 이와 같이 망하게 하시고 주를 사랑하는 자들은 해가 힘있게 돋음 같게 하시옵소서 — 그 땅이 사십 년 동안 평온하였더라"',
      land:'HAZOR · 기손 강 평지', years:20, glyph:'⚙', accent:'#d4b06a',
      enemies:[
        { name:'철 병거',           hp:65, atk:[9,12],  glyph:'⚙' },
        { name:'철 병거',           hp:65, atk:[9,12],  glyph:'⚙' },
        { name:'장군 시스라',       hp:130, atk:[13,17], glyph:'⚙', boss:true },
      ]},
    { id:4, signature:'gideon', yoke:'미디안 · 아말렉', verse:'사사기 6:1',
      verseFull:'"여호와께서 그들을 미디안의 손에 칠 년 동안 붙이시매"',
      peaceVerse:'사사기 8:28',
      peaceVerseFull:'"미디안이 이스라엘 자손 앞에 복종하여 다시는 그 머리를 들지 못하였으므로 기드온의 사는 날 동안 그 땅이 사십 년 동안 평온하였더라"',
      land:'MIDIAN · 동방의 메뚜기', years:7, glyph:'☄', accent:'#c47a3a',
      enemies:[
        { name:'미디안 약탈자',     hp:55, atk:[8,12],  glyph:'☄' },
        { name:'미디안 약탈자',     hp:55, atk:[8,12],  glyph:'☄' },
        { name:'아말렉 궁수',       hp:60, atk:[10,13], glyph:'➷' },
        { name:'미디안 두 왕',      hp:140, atk:[14,18], glyph:'♛', boss:true },
      ]},
    { id:5, signature:'jephthah', yoke:'암몬', verse:'사사기 10:8',
      verseFull:'"그들이 그 해부터 십팔 년 동안 이스라엘 자손을 학대하였더라"',
      peaceVerse:'사사기 12:7',
      peaceVerseFull:'"입다가 이스라엘의 사사가 된 지 육 년이라 — 평온은 짧았으나, 압제는 끊어졌다"',
      land:'AMMON · 요단 동편', years:18, glyph:'✠', accent:'#8b1c2b',
      enemies:[
        { name:'암몬 창병',         hp:65, atk:[10,14], glyph:'✠' },
        { name:'암몬 창병',         hp:65, atk:[10,14], glyph:'✠' },
        { name:'에브라임 도전자',   hp:80, atk:[11,14], glyph:'⚖' },
        { name:'암몬 왕',           hp:160, atk:[15,20], glyph:'♛', boss:true },
      ]},
    { id:6, signature:'samson', yoke:'블레셋', verse:'사사기 13:1',
      verseFull:'"여호와께서 그들을 사십 년 동안 블레셋 사람의 손에 넘겨 주시니라"',
      peaceVerse:'사사기 16:31 · 21:25',
      peaceVerseFull:'"삼손이 이스라엘의 사사로 이십 년 동안 지냈더라" — "그 때에 이스라엘에 왕이 없으므로 사람마다 자기 소견에 옳은 대로 행하였더라"',
      land:'PHILISTIA · 다섯 성읍', years:40, glyph:'⚔', accent:'#e0a040',
      enemies:[
        { name:'다곤의 사제',       hp:75, atk:[10,13], glyph:'☥' },
        { name:'블레셋 정예',       hp:80, atk:[12,15], glyph:'⚔' },
        { name:'블레셋 정예',       hp:80, atk:[12,15], glyph:'⚔' },
        { name:'들릴라의 그림자',   hp:60, atk:[14,18], glyph:'♀' },
        { name:'다섯 성읍의 군주',  hp:200, atk:[16,22], glyph:'♛', boss:true },
      ]},
  ];

  // "본문 따라 가기" — narrative-true party suggestion per stage.
  // Signature judge first; remaining two are picked from neighbouring or thematically linked judges.
  const STAGE_RECS = {
    1: ['othniel', 'ehud',    'shamgar'],   // first three saviours, in sequence
    2: ['ehud',    'shamgar', 'othniel'],   // Ehud + Judges 3:31 (Shamgar follows) + mentor
    3: ['deborah', 'shamgar', 'gideon'],    // Deborah's Song names Shamgar (5:6); Gideon comes next
    4: ['gideon',  'deborah', 'abdon'],     // Gideon + Deborah's song heritage + later judge
    5: ['jephthah','tola',    'jair'],      // Tola/Jair precede Jephthah (10:1-5)
    6: ['samson',  'ibzan',   'deborah'],   // Samson + minor of his era + song-bearer
  };

  // Judge stat sheet. Hebrew glyph matches each judge page's sigil where possible.
  const JUDGES = {
    othniel:  { hp:95,  atk:[14,18], glyph:'ע', skill:{ name:'언약의 검',         cool:3, target:'enemy',   desc:'단일 적에 큰 피해 (+60%)' }},
    ehud:     { hp:78,  atk:[16,22], glyph:'א', skill:{ name:'왼손의 단검',       cool:2, target:'enemy',   desc:'은밀한 일격 — 보스에 1.8배' }},
    shamgar:  { hp:82,  atk:[15,19], glyph:'ש', skill:{ name:'소 막대기',         cool:3, target:'aoe',     desc:'적 전체에 일격' }},
    deborah:  { hp:85,  atk:[10,13], glyph:'ד', skill:{ name:'드보라의 노래',     cool:3, target:'allies',  desc:'아군 전체 회복 + 공격 강화 1턴' }},
    gideon:   { hp:80,  atk:[12,15], glyph:'ג', skill:{ name:'삼백의 횃불',       cool:3, target:'aoe',     desc:'적 전체에 피해 + 적 다음 턴 혼란' }},
    tola:     { hp:100, atk:[9,12],  glyph:'ת', skill:{ name:'잇사갈의 끈기',     cool:3, target:'self',    desc:'2턴간 도발 + 받는 피해 -50%' }},
    jair:     { hp:75,  atk:[11,15], glyph:'י', skill:{ name:'서른 성읍의 길',    cool:2, target:'random2', desc:'무작위 두 적에 일격' }},
    jephthah: { hp:88,  atk:[16,22], glyph:'י', skill:{ name:'서원의 대가',       cool:3, target:'enemy',   desc:'자신 HP 15 소모 — 단일 적 폭발 피해' }},
    ibzan:    { hp:72,  atk:[10,13], glyph:'ב', skill:{ name:'베들레헴의 잔치',   cool:2, target:'ally',    desc:'아군 1명 HP 30 회복' }},
    elon:     { hp:84,  atk:[11,14], glyph:'ע', skill:{ name:'아얄론의 묵묵',     cool:4, target:'allies',  desc:'아군 전체 1턴 보호막 (+12dmg 흡수)' }},
    abdon:    { hp:78,  atk:[12,15], glyph:'ע', skill:{ name:'사십 아들 칠십 손자', cool:3, target:'self',  desc:'2턴간 자기 공격력 +60%' }},
    samson:   { hp:115, atk:[20,28], glyph:'ש', skill:{ name:'두 기둥',           cool:4, target:'aoe',     desc:'자신 HP 30 소모 — 적 전체 큰 피해' }},
  };

  // Inline judge meta — kept independent of judges-app.js so the battle page can
  // skip loading it (avoids the global ?/Esc/number-key shortcuts hijacking battle input).
  const ORDER = ['othniel','ehud','shamgar','deborah','gideon','tola','jair','jephthah','ibzan','elon','abdon','samson'];
  const META = {
    othniel:  { idx:1,  major:true,  display:'OTHNIEL'  },
    ehud:     { idx:2,  major:true,  display:'EHUD'     },
    shamgar:  { idx:3,  major:false, display:'SHAMGAR'  },
    deborah:  { idx:4,  major:true,  display:'DEBORAH'  },
    gideon:   { idx:5,  major:true,  display:'GIDEON'   },
    tola:     { idx:6,  major:false, display:'TOLA'     },
    jair:     { idx:7,  major:false, display:'JAIR'     },
    jephthah: { idx:8,  major:true,  display:'JEPHTHAH' },
    ibzan:    { idx:9,  major:false, display:'IBZAN'    },
    elon:     { idx:10, major:false, display:'ELON'     },
    abdon:    { idx:11, major:false, display:'ABDON'    },
    samson:   { idx:12, major:true,  display:'SAMSON'   },
  };

  // ---------------- PERSISTENCE ----------------
  const STORAGE_KEY = 'judges-battle.cleared.v1';
  function loadCleared() {
    try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); }
    catch (_) { return new Set(); }
  }
  function saveCleared(set) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set))); } catch (_) {}
  }

  // ---------------- VIEW SWITCH ----------------
  function setView(name) {
    $$('.view').forEach(v => v.classList.add('hidden'));
    const target = $('#view-' + name);
    if (target) target.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------------- STAGE SELECT ----------------
  function renderStages() {
    const grid = $('#stage-grid');
    const cleared = loadCleared();
    grid.innerHTML = '';
    STAGES.forEach((stage, i) => {
      const isCleared = cleared.has(stage.id);
      const prevCleared = i === 0 || cleared.has(STAGES[i-1].id);
      const locked = !prevCleared && !isCleared;

      const card = document.createElement('button');
      card.className = `stage-card gold-frame rounded-sm p-5 text-left ${locked ? 'locked' : ''} ${isCleared ? 'cleared' : ''}`;
      card.style.cssText = 'background:linear-gradient(#0a1628,#0a1628) padding-box, linear-gradient(135deg,'+stage.accent+'66 0%,#6a4f25 50%,'+stage.accent+'66 100%) border-box;';
      card.innerHTML = `
        <div class="flex items-start justify-between mb-2">
          <div class="display tracking-[0.4em] text-[10px] text-gold/80">YOKE ${toRoman(stage.id)}</div>
          <div class="text-[10px] tracking-[0.3em] uppercase ${isCleared ? 'text-gold2' : 'text-parch/40'}">${isCleared ? '· CLEARED ·' : (locked ? '— LOCKED —' : '— OPEN —')}</div>
        </div>
        <div class="display text-2xl text-parch uppercase tracking-wide leading-tight">${stage.yoke}</div>
        <div class="display text-[10px] tracking-[0.35em] text-gold2/70 mt-1">${stage.land}</div>
        <div class="ornate-line my-3"></div>
        <p class="serif italic text-parch/70 text-[13px] leading-snug min-h-[3.5em]">${stage.verseFull}</p>
        <div class="flex items-center justify-between mt-3 text-[10px] tracking-[0.3em] uppercase">
          <span class="text-parch/55">${stage.verse}</span>
          <span class="text-gold2">${stage.years}년 압제</span>
        </div>`;
      if (!locked) card.addEventListener('click', () => beginPartySelect(stage.id));
      grid.appendChild(card);
    });
  }
  function toRoman(n) { return ['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][n] || String(n); }

  // ---------------- PARTY SELECT ----------------
  let pendingStageId = null;
  let pickedNames = [];

  function beginPartySelect(stageId) {
    pendingStageId = stageId;
    pickedNames = [];
    const stage = STAGES.find(s => s.id === stageId);
    $('#party-target-name').textContent = stage.yoke;
    renderPicks();
    updatePickFooter();
    setView('party');
  }

  function renderPicks() {
    const grid = $('#pick-grid');
    grid.innerHTML = '';
    ORDER.forEach((name) => {
      const m = META[name] || {};
      const j = JUDGES[name];
      const picked = pickedNames.includes(name);
      const full = pickedNames.length >= 3 && !picked;
      const portrait = (m.major) ? `images/${name}-origin.png` : null;

      const tile = document.createElement('button');
      tile.className = `pick-tile gold-frame rounded-sm overflow-hidden text-left ${picked ? 'picked' : ''} ${full ? 'full-disabled' : ''} c-${name}`;
      tile.innerHTML = `
        <div class="relative aspect-[3/4] bg-mid">
          ${portrait
            ? `<img src="${portrait}" alt="${m.display || name}" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-90"/>`
            : `<div class="absolute inset-0 flex items-center justify-center"><div class="sigil lg" data-glyph="${j.glyph}"></div></div>`}
          <div class="absolute inset-0" style="background:linear-gradient(180deg, transparent 35%, rgba(5,8,16,.85) 100%);"></div>
          <div class="absolute top-2 left-2 display text-[9px] tracking-[0.3em] text-gold/90">${(m.idx || '').toString().padStart(2,'0')}</div>
          <div class="absolute top-2 right-2 hebrew text-2xl text-parch/85" style="text-shadow:0 0 12px var(--c);">${j.glyph}</div>
          <div class="absolute bottom-2 left-2 right-2">
            <div class="display text-parch text-sm uppercase tracking-wider leading-tight">${m.display || name}</div>
            <div class="text-[9px] tracking-[0.25em] text-parch/60 mt-0.5">${m.major ? 'MAJOR' : 'MINOR'} · HP ${j.hp}</div>
          </div>
        </div>
        <div class="px-2 py-2 bg-deep/70 border-t border-gold/15">
          <div class="text-[10px] tracking-[0.2em] text-gold2 uppercase">${j.skill.name}</div>
          <div class="text-[10px] text-parch/55 mt-0.5 leading-snug">${j.skill.desc}</div>
        </div>`;
      tile.addEventListener('click', () => {
        if (full) return;
        if (picked) pickedNames = pickedNames.filter(n => n !== name);
        else        pickedNames.push(name);
        renderPicks();
        updatePickFooter();
      });
      grid.appendChild(tile);
    });
  }
  function updatePickFooter() {
    $('#pick-count').textContent = pickedNames.length;
    $('#party-confirm').disabled = pickedNames.length !== 3;
  }

  // ---------------- BATTLE STATE ----------------
  let state = null;
  function freshState(stage, partyNames) {
    return {
      stageId: stage.id,
      enemies: stage.enemies.map((e, i) => ({
        kind:'enemy', uid:'e'+i, name:e.name, hpMax:e.hp, hp:e.hp, atk:e.atk, glyph:e.glyph, boss:!!e.boss,
        acted:false, dead:false, stunNext:false,
      })),
      party: partyNames.map((n, i) => {
        const j = JUDGES[n];
        return {
          kind:'party', uid:'p'+i, name:n, display:(META[n]&&META[n].display)||n,
          hpMax:j.hp, hp:j.hp, atk:j.atk.slice(), glyph:j.glyph,
          skill:Object.assign({}, j.skill), cooldown:0,
          acted:false, dead:false,
          atkBuffTurns:0, atkBuffMul:1,        // self/abdon/deborah buff
          dmgReductTurns:0, dmgReductMul:1,    // tola, deborah
          shieldHp:0,                          // elon
          tauntTurns:0,                         // tola
        };
      }),
      round:1,
      phase:'player',  // 'player' | 'enemy' | 'over'
      auto: loadAutoPref(),
      stage,
    };
  }

  // ---------------- AUTO MODE ----------------
  const AUTO_KEY = 'judges-battle.auto.v1';
  function loadAutoPref()  { try { return localStorage.getItem(AUTO_KEY) === '1'; } catch (_) { return false; } }
  function saveAutoPref(v) { try { localStorage.setItem(AUTO_KEY, v ? '1' : '0'); } catch (_) {} }

  function setAuto(on) {
    if (state) state.auto = on;
    saveAutoPref(on);
    const btn = $('#auto-toggle');
    if (btn) {
      btn.dataset.on = on ? 'true' : 'false';
      btn.textContent = on ? '■ AUTO · ON' : '▷ AUTO · OFF';
      btn.style.color = on ? '#e8d5a0' : 'rgba(232,213,160,0.65)';
    }
    if (on) {
      if (activeActor) exitTargetMode();
      if (state && state.phase === 'player') scheduleAutoStep();
    }
  }
  function scheduleAutoStep(delay) {
    if (!state || !state.auto || state.phase !== 'player') return;
    setTimeout(autoStep, delay == null ? 700 : delay);
  }
  function autoStep() {
    if (!state || !state.auto || state.phase !== 'player') return;
    const actor = state.party.find(p => !p.dead && !p.acted);
    if (!actor) return;          // afterAction handles end-of-turn transition
    if (activeActor) return;     // wait for manual resolution if user grabbed control
    pickAndExecuteAuto(actor);
  }
  function pickAndExecuteAuto(actor) {
    const aliveEnemies = state.enemies.filter(e => !e.dead);
    const aliveAllies  = state.party.filter(p => !p.dead);
    if (aliveEnemies.length === 0) return;

    const sk = actor.skill;
    let act = 'strike';
    let target = null;

    if (actor.cooldown === 0) {
      const someoneHurt = aliveAllies.some(a => a.hp / a.hpMax < 0.6);
      const lowAlly = aliveAllies.reduce((lo, a) => (a.hp/a.hpMax < lo.hp/lo.hpMax ? a : lo), aliveAllies[0]);
      const boss = aliveEnemies.find(e => e.boss) || null;
      if (sk.target === 'aoe' && aliveEnemies.length >= 2) act = 'skill';
      else if (sk.target === 'random2' && aliveEnemies.length >= 2) act = 'skill';
      else if (sk.target === 'allies' && someoneHurt) act = 'skill';
      else if (sk.target === 'ally' && lowAlly.hp / lowAlly.hpMax < 0.7) { act = 'skill'; target = lowAlly; }
      else if (sk.target === 'self') {
        // tola taunts when allies hurt; abdon buffs anytime
        if (actor.name === 'tola' && someoneHurt) act = 'skill';
        else if (actor.name === 'abdon' && actor.atkBuffTurns === 0) act = 'skill';
      }
      else if (sk.target === 'enemy') {
        target = boss || aliveEnemies.reduce((hi, e) => (e.hp > hi.hp ? e : hi), aliveEnemies[0]);
        act = 'skill';
      }
    }
    if (act === 'strike') {
      const boss = aliveEnemies.find(e => e.boss);
      target = boss || aliveEnemies.reduce((lo, e) => (e.hp < lo.hp ? e : lo), aliveEnemies[0]);
    }
    resolveOnTarget(actor, act, target);
  }

  // ---------------- BATTLE RENDER ----------------
  // Initial paint of the battle view: HUD + builds unit cards once.
  // Subsequent state changes use paintBattle()/paintUnit() which mutate
  // existing DOM in place so float-number / shake / flash animations survive.
  function renderBattleInitial() {
    const stage = state.stage;
    $('#enemy-name').textContent = stage.yoke;
    $('#enemy-verse').textContent = stage.verseFull;

    $('#enemy-row').innerHTML = '';
    state.enemies.forEach(e => $('#enemy-row').appendChild(renderCombatant(e, false)));

    $('#party-row').innerHTML = '';
    state.party.forEach(p => $('#party-row').appendChild(renderCombatant(p, true)));

    paintBattle();
  }

  function paintBattle() {
    $('#hud-stage').textContent = `STAGE ${toRoman(state.stage.id)} / VI`;
    $('#round-num').textContent = state.round;
    $('#phase-label').textContent = state.phase === 'player' ? 'YOUR TURN' : (state.phase === 'enemy' ? 'ENEMY TURN' : '—');
    $('#phase-label').style.color = state.phase === 'enemy' ? '#c45a3a' : '#e8d5a0';
    state.enemies.forEach(paintUnit);
    state.party.forEach(paintUnit);
  }

  function paintUnit(c) {
    const el = document.getElementById('unit-' + c.uid);
    if (!el) return;
    el.classList.toggle('dead', c.dead);
    el.classList.toggle('acted', c.acted);

    const fill = el.querySelector('.hp-fill');
    if (fill) {
      const pct = Math.max(0, Math.round(100 * c.hp / c.hpMax));
      fill.style.width = pct + '%';
      fill.classList.remove('low', 'crit');
      if (pct < 25) fill.classList.add('crit');
      else if (pct < 50) fill.classList.add('low');
    }
    const hpText = el.querySelector('.hp-text');
    if (hpText) hpText.textContent = `${Math.max(0, c.hp)} / ${c.hpMax}`;

    if (c.kind === 'party') {
      const actions = el.querySelector('.unit-actions');
      if (actions) {
        actions.classList.toggle('hidden', c.dead || c.acted);
        const skillBtn = actions.querySelector('button[data-act="skill"]');
        if (skillBtn) skillBtn.disabled = c.cooldown > 0;
      }
      const hints = el.querySelector('.action-hints');
      if (hints) hints.classList.toggle('hidden', c.dead || c.acted);
    }

    const portrait = el.querySelector('.portrait');
    if (portrait) {
      setBadge(portrait, 'ov-cd',     c.cooldown > 0 ? 'CD ' + c.cooldown : '', 'top-2 right-2 text-parch/70');
      setBadge(portrait, 'ov-shield', c.shieldHp > 0 ? '⛨ ' + c.shieldHp : '', 'bottom-2 right-2 text-gold2');
      setBadge(portrait, 'ov-buff',   c.atkBuffTurns > 0 ? 'ATK +' + Math.round((c.atkBuffMul-1)*100) + '%' : '', 'bottom-2 left-2 text-gold2');
      setBadge(portrait, 'ov-taunt',  c.tauntTurns > 0 ? 'TAUNT' : '', 'top-2 left-1/2 -translate-x-1/2 text-ember');
    }
  }
  function setBadge(parent, key, text, posCls) {
    let el = parent.querySelector('.' + key);
    if (!text) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('div');
      el.className = key + ' absolute text-[10px] display tracking-[0.2em] ' + posCls;
      parent.appendChild(el);
    }
    el.textContent = text;
  }

  function renderCombatant(c, isParty) {
    const el = document.createElement('div');
    el.id = 'unit-' + c.uid;
    el.className = `gold-frame rounded-sm p-3 relative ${c.dead ? 'dead' : ''} ${c.acted ? 'acted' : ''}`;
    el.dataset.uid = c.uid;
    const pct = Math.max(0, Math.round(100 * c.hp / c.hpMax));
    const fillClass = pct < 25 ? 'crit' : (pct < 50 ? 'low' : '');
    const colorVar = c.boss ? '#c45a3a' : '#8a3d3d';
    if (isParty) el.classList.add('c-' + c.name);

    const portraitImg = isParty && (META[c.name] && META[c.name].major)
      ? `<img src="images/${c.name}-battle.png" alt="${c.display}" loading="lazy" class="absolute inset-0 w-full h-full object-cover opacity-70"/>`
      : '';

    el.innerHTML = `
      <div class="portrait relative aspect-[16/10] overflow-hidden rounded-sm mb-2" style="background:radial-gradient(circle at 50% 40%, ${isParty ? 'rgba(212,176,106,.15)' : 'rgba(196,90,58,.15)'}, transparent 70%), #11203a;">
        ${portraitImg}
        <div class="absolute inset-0 pointer-events-none" style="background:linear-gradient(180deg, transparent 30%, rgba(5,8,16,.8) 100%);"></div>
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div class="sigil ${isParty ? 'lg' : ''} ${isParty ? 'c-'+c.name : ''}" data-glyph="${c.glyph}" style="${!isParty ? '--c:'+colorVar : ''}"></div>
        </div>
        ${c.boss ? '<div class="absolute top-2 left-2 display text-[9px] tracking-[0.3em] text-ember">— BOSS —</div>' : ''}
      </div>
      <div class="display text-parch text-sm uppercase tracking-wider leading-tight">${isParty ? c.display : c.name}</div>
      <div class="hp-track mt-2"><div class="hp-fill ${fillClass}" style="width:${pct}%;"></div></div>
      <div class="flex items-center justify-between mt-1 text-[10px] tracking-[0.2em]">
        <span class="text-parch/60">HP</span>
        <span class="hp-text text-parch/85">${Math.max(0, c.hp)} / ${c.hpMax}</span>
      </div>
      ${isParty ? `
        <div class="flex gap-2 mt-3 unit-actions ${c.dead || c.acted ? 'hidden' : ''}">
          <button class="btn flex-1" data-act="strike" data-uid="${c.uid}" title="기본 공격 — 적 한 명">STRIKE</button>
          <button class="btn btn-blood flex-1" data-act="skill"  data-uid="${c.uid}" ${c.cooldown > 0 ? 'disabled' : ''} title="${c.skill.desc}">${c.skill.name}</button>
        </div>
        <div class="flex gap-2 mt-1 text-[9px] tracking-[0.2em] uppercase action-hints" style="font-family:Cinzel,serif; color:rgba(232,213,160,0.55);">
          <div class="flex-1 text-center">DMG ${c.atk[0]}–${c.atk[1]}</div>
          <div class="flex-1 text-center">CD ${c.skill.cool}T</div>
        </div>
      ` : ''}
    `;
    return el;
  }

  // ---------------- BATTLE FLOW ----------------
  function beginBattle() {
    const stage = STAGES.find(s => s.id === pendingStageId);
    state = freshState(stage, pickedNames);
    $('#log').innerHTML = '';
    log(`— ${stage.yoke}의 멍에 아래로 — ${pickedNames.length}인 언약의 무리가 일어선다.`, 'gold2');
    setView('battle');
    renderBattleInitial();
    // sync auto button label to persisted pref
    setAuto(state.auto);
    maybeShowTutorial();
    if (state.auto) scheduleAutoStep(1200);
  }

  // ---------------- TUTORIAL (first battle only) ----------------
  const TUT_KEY = 'judges-battle.tut.v1';
  function maybeShowTutorial() {
    try { if (localStorage.getItem(TUT_KEY) === '1') return; } catch (_) { return; }
    if (document.getElementById('tut-overlay')) return;
    const ov = document.createElement('div');
    ov.id = 'tut-overlay';
    ov.style.cssText = 'position:fixed; inset:0; z-index:120; background:rgba(5,8,16,.92); backdrop-filter:blur(14px); display:flex; align-items:center; justify-content:center; padding:1rem;';
    ov.innerHTML = `
      <div class="gold-frame rounded-sm p-7 md:p-9 max-w-2xl w-full max-h-[88vh] overflow-y-auto">
        <div class="text-center mb-4">
          <div class="display text-gold tracking-[0.5em] text-[10px]">— FIRST BATTLE —</div>
          <h3 class="display text-2xl md:text-3xl text-parch text-shadow-gold mt-2 uppercase">전투 화면 안내</h3>
          <div class="ornate-line my-3 max-w-xs mx-auto"></div>
        </div>
        <div class="space-y-3 serif text-parch/85 text-[14.5px] leading-relaxed">
          <p><span class="display text-gold2 tracking-[0.2em] text-[11px]">위 — ENEMY ROW</span><br/>적 진영. STRIKE 또는 단일 적 스킬로 적을 표적 지정합니다.</p>
          <p><span class="display text-gold2 tracking-[0.2em] text-[11px]">중앙 — ROUND · LOG</span><br/>현재 라운드/페이즈가 좌측에, 전투 기록이 우측에. 좌측 박스 하단의 <span class="display text-parch">▷ AUTO</span> 토글로 자동 전투 가능.</p>
          <p><span class="display text-gold2 tracking-[0.2em] text-[11px]">아래 — YOUR PARTY</span><br/>당신의 사사. <span class="display text-parch">STRIKE</span>(기본 공격) 또는 <span class="display text-parch">${'고유 스킬'}</span> 버튼으로 행동합니다.</p>
          <div class="border-t border-gold/20 my-4"></div>
          <p class="text-[13px] text-parch/75"><strong class="text-gold2">처음이라면 — AUTO 추천.</strong><br/>중앙 좌측 박스 하단의 <span class="display text-parch">▷ AUTO · OFF</span>를 눌러 켜고, 본문이 흐르는 것만 지켜보세요. 익숙해지면 끄고 직접 손에 칼을 쥐어도 됩니다.</p>
          <p class="text-[12px] text-parch/55 italic">자세한 규칙: 우상단 <span class="display">? · 사용법</span> 버튼 또는 <span class="display">?</span> 키.</p>
        </div>
        <div class="flex gap-3 justify-center mt-6">
          <button id="tut-auto" class="btn btn-primary">AUTO로 시작 →</button>
          <button id="tut-manual" class="btn">직접 조작 →</button>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const close = () => {
      try { localStorage.setItem(TUT_KEY, '1'); } catch (_) {}
      ov.remove();
    };
    ov.querySelector('#tut-auto').addEventListener('click', () => { close(); setAuto(true); });
    ov.querySelector('#tut-manual').addEventListener('click', close);
  }

  function log(msg, color) {
    const box = $('#log');
    const line = document.createElement('div');
    line.className = 'log-line serif text-sm leading-snug py-0.5';
    line.style.color = color === 'gold2' ? '#e8d5a0' : (color === 'ember' ? '#c45a3a' : '#ece1c4cc');
    line.innerHTML = msg;
    box.appendChild(line);
    box.scrollTop = box.scrollHeight;
  }

  function floatNum(unitEl, text, kind) {
    if (!unitEl) return;
    const n = document.createElement('div');
    n.className = 'float-num' + (kind ? ' ' + kind : '');
    n.textContent = text;
    unitEl.style.position = 'relative';
    unitEl.appendChild(n);
    setTimeout(() => n.remove(), 1100);
  }

  function flash(uid)  { const el = $('#unit-' + uid); if (el) { el.classList.add('flash');  setTimeout(() => el.classList.remove('flash'), 500); } }
  function shake(uid)  { const el = $('#unit-' + uid); if (el) { el.classList.add('shake');  setTimeout(() => el.classList.remove('shake'), 350); } }

  // ---------------- ACTION RESOLUTION ----------------
  let activeActor = null;       // currently selected party member awaiting target
  let pendingAction = null;     // 'strike' | 'skill'

  function bindActionButtons() {
    $('#party-row').addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || state.phase !== 'player') return;
      const uid = btn.dataset.uid;
      const actor = state.party.find(p => p.uid === uid);
      if (!actor || actor.dead || actor.acted) return;
      const act = btn.dataset.act;
      if (act === 'skill' && actor.cooldown > 0) return;
      activeActor = actor;
      pendingAction = act;
      enterTargetMode(actor, act);
    });
    $('#enemy-row').addEventListener('click', e => {
      if (!activeActor || state.phase !== 'player') return;
      const card = e.target.closest('[data-uid]');
      if (!card) return;
      const uid = card.dataset.uid;
      const target = state.enemies.find(en => en.uid === uid);
      if (!target || target.dead) return;
      const skill = activeActor.skill;
      const targetType = pendingAction === 'strike' ? 'enemy' : skill.target;
      if (targetType !== 'enemy') return;     // wrong row for AOE/ally targeting
      resolveOnTarget(activeActor, pendingAction, target);
    });
    $('#cancel-target').addEventListener('click', exitTargetMode);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && activeActor) exitTargetMode();
    });
  }

  function enterTargetMode(actor, act) {
    document.body.classList.add('target-mode');
    $('#cancel-target').classList.remove('hidden');
    const skill = actor.skill;
    const tgtType = act === 'strike' ? 'enemy' : skill.target;
    if (tgtType === 'self' || tgtType === 'aoe' || tgtType === 'allies' || tgtType === 'random2') {
      // No target needed — auto-resolve.
      resolveOnTarget(actor, act, null);
      return;
    }
    showTargetBanner(actor, act, tgtType);
    if (tgtType === 'enemy') {
      state.enemies.filter(e => !e.dead).forEach(e => {
        const el = $('#unit-' + e.uid); if (el) el.classList.add('targetable');
      });
    } else if (tgtType === 'ally') {
      state.party.filter(p => !p.dead).forEach(p => {
        const el = $('#unit-' + p.uid); if (el) el.classList.add('targetable');
      });
      // ally row click handler
      const allyRow = $('#party-row');
      const handler = ev => {
        const card = ev.target.closest('[data-uid]');
        if (!card) return;
        const uid = card.dataset.uid;
        const ally = state.party.find(p => p.uid === uid);
        if (!ally || ally.dead) return;
        ev.stopPropagation();
        allyRow.removeEventListener('click', handler, true);
        resolveOnTarget(actor, act, ally);
      };
      allyRow.addEventListener('click', handler, true);
    }
  }
  function exitTargetMode() {
    document.body.classList.remove('target-mode');
    $('#cancel-target').classList.add('hidden');
    $$('.targetable').forEach(el => el.classList.remove('targetable'));
    hideTargetBanner();
    activeActor = null;
    pendingAction = null;
  }
  function showTargetBanner(actor, act, tgtType) {
    const b = $('#target-banner');
    if (!b) return;
    const sk = actor.skill;
    let main, hint;
    if (act === 'strike') {
      main = `<span class="text-gold2">${actor.display}</span> · STRIKE · DMG ${actor.atk[0]}–${actor.atk[1]}`;
      hint = '공격할 적을 클릭';
    } else if (tgtType === 'enemy') {
      main = `<span class="text-gold2">${actor.display}</span> · ${sk.name}`;
      hint = '표적 적을 클릭';
    } else {
      main = `<span class="text-gold2">${actor.display}</span> · ${sk.name}`;
      hint = '회복할 아군을 클릭';
    }
    b.innerHTML = `${main} <span class="text-parch/55 ml-2">— ${hint}</span> <span class="text-parch/40 ml-3 text-[10px]">(Esc 취소)</span>`;
    b.classList.remove('hidden');
  }
  function hideTargetBanner() {
    const b = $('#target-banner');
    if (b) b.classList.add('hidden');
  }

  function damageTo(target, amount, attackerUid) {
    if (target.dead) return 0;
    let dmg = Math.max(1, Math.round(amount));
    // shield absorbs first
    if (target.shieldHp > 0) {
      const absorbed = Math.min(target.shieldHp, dmg);
      target.shieldHp -= absorbed; dmg -= absorbed;
      if (absorbed > 0) floatNum($('#unit-' + target.uid), '⛨ '+absorbed, 'miss');
    }
    if (target.dmgReductMul && target.dmgReductTurns > 0) dmg = Math.round(dmg * target.dmgReductMul);
    if (dmg > 0) {
      target.hp = Math.max(0, target.hp - dmg);
      floatNum($('#unit-' + target.uid), '-'+dmg);
      shake(target.uid); flash(attackerUid);
      if (target.hp <= 0) { target.dead = true; }
    }
    return dmg;
  }
  function healTo(target, amount) {
    if (target.dead) return 0;
    const before = target.hp;
    target.hp = Math.min(target.hpMax, target.hp + amount);
    const got = target.hp - before;
    if (got > 0) floatNum($('#unit-' + target.uid), '+'+got, 'heal');
    return got;
  }

  function resolveOnTarget(actor, act, target) {
    exitTargetMode();
    if (act === 'strike') {
      const buff = actor.atkBuffTurns > 0 ? actor.atkBuffMul : 1;
      const base = rand(actor.atk[0], actor.atk[1]);
      const dmg = damageTo(target, base * buff, actor.uid);
      log(`<span style="color:#e8d5a0;">${actor.display}</span> 가 <span style="color:#c45a3a;">${target.name}</span>에게 일격 — ${dmg}`);
    } else {
      runSkill(actor, target);
      actor.cooldown = actor.skill.cool;
    }
    actor.acted = true;
    afterAction();
  }

  function runSkill(actor, target) {
    const sk = actor.skill;
    const aliveEnemies = state.enemies.filter(e => !e.dead);
    const aliveAllies  = state.party.filter(p => !p.dead);
    const buff = actor.atkBuffTurns > 0 ? actor.atkBuffMul : 1;
    const baseRoll = () => rand(actor.atk[0], actor.atk[1]) * buff;

    log(`<span style="color:#e8d5a0;">${actor.display}</span> — <em style="color:#d4b06a;">${sk.name}</em>`, 'gold2');

    switch (actor.name) {
      case 'othniel': {
        const dmg = damageTo(target, baseRoll() * 1.6, actor.uid);
        log(`언약의 검이 ${target.name}을 가른다 — ${dmg}`);
        break;
      }
      case 'ehud': {
        const mult = target.boss ? 1.8 : 1.25;
        const dmg = damageTo(target, baseRoll() * mult, actor.uid);
        log(`왼손의 단검이 ${target.boss ? '왕좌의' : ''} ${target.name}을 꿰뚫는다 — ${dmg}`);
        break;
      }
      case 'shamgar': {
        let total = 0;
        aliveEnemies.forEach(e => { total += damageTo(e, baseRoll() * 0.85, actor.uid); });
        log(`소 막대기가 ${aliveEnemies.length}명을 휩쓴다 — 합 ${total}`);
        break;
      }
      case 'deborah': {
        let healed = 0;
        aliveAllies.forEach(a => { healed += healTo(a, 18); a.atkBuffTurns = Math.max(a.atkBuffTurns, 1); a.atkBuffMul = Math.max(a.atkBuffMul, 1.4); });
        log(`드보라의 노래가 진영을 일으킨다 — 회복 ${healed} · 다음 일격 +40%`);
        break;
      }
      case 'gideon': {
        let total = 0;
        aliveEnemies.forEach(e => { total += damageTo(e, baseRoll() * 0.7, actor.uid); e.stunNext = true; });
        log(`삼백의 횃불이 진영을 흩트린다 — 합 ${total} · 적 다음 턴 혼란`);
        break;
      }
      case 'tola': {
        actor.tauntTurns = 2;
        actor.dmgReductTurns = 2; actor.dmgReductMul = 0.5;
        log(`잇사갈의 끈기 — ${actor.display} 가 진영 앞에 선다 (2턴)`);
        break;
      }
      case 'jair': {
        const targets = shuffle(aliveEnemies.slice()).slice(0, Math.min(2, aliveEnemies.length));
        let total = 0;
        targets.forEach(t => { total += damageTo(t, baseRoll() * 0.95, actor.uid); });
        log(`서른 성읍의 발 — ${targets.length}명을 잇따라 — 합 ${total}`);
        break;
      }
      case 'jephthah': {
        actor.hp = Math.max(1, actor.hp - 15);
        floatNum($('#unit-' + actor.uid), '-15');
        const dmg = damageTo(target, baseRoll() * 2.1, actor.uid);
        log(`서원의 대가 — 자기 HP 15 · ${target.name}에 ${dmg}`, 'ember');
        break;
      }
      case 'ibzan': {
        const t = target || aliveAllies.reduce((lo, a) => a.hp / a.hpMax < lo.hp / lo.hpMax ? a : lo, aliveAllies[0]);
        const got = healTo(t, 30);
        log(`베들레헴의 잔치 — ${t.display}에 ${got} 회복`);
        break;
      }
      case 'elon': {
        aliveAllies.forEach(a => { a.shieldHp = Math.max(a.shieldHp, 12); });
        log(`아얄론의 묵묵 — 아군 전체 보호막 12`);
        break;
      }
      case 'abdon': {
        actor.atkBuffTurns = 2; actor.atkBuffMul = 1.6;
        log(`사십 아들 칠십 손자의 행렬 — ${actor.display} 공격력 +60% (2턴)`);
        break;
      }
      case 'samson': {
        actor.hp = Math.max(1, actor.hp - 30);
        floatNum($('#unit-' + actor.uid), '-30');
        let total = 0;
        aliveEnemies.forEach(e => { total += damageTo(e, baseRoll() * 1.25, actor.uid); });
        log(`두 기둥 — 자기 HP 30 · 적 전체 합 ${total}`, 'ember');
        break;
      }
    }
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function afterAction() {
    paintBattle();
    if (checkEnd()) return;
    if (state.party.every(p => p.dead || p.acted)) {
      // End of player turn
      state.party.forEach(p => { if (p.cooldown > 0) p.cooldown--; });
      state.phase = 'enemy';
      paintBattle();
      setTimeout(enemyTurn, 600);
    } else {
      scheduleAutoStep();
    }
  }

  function enemyTurn() {
    const taunters = state.party.filter(p => !p.dead && p.tauntTurns > 0);
    const aliveParty = state.party.filter(p => !p.dead);
    const enemies = state.enemies.filter(e => !e.dead);

    let i = 0;
    const step = () => {
      if (i >= enemies.length) return endEnemyTurn();
      const e = enemies[i++];
      if (e.dead) { return step(); }
      if (e.stunNext) {
        e.stunNext = false;
        log(`<span style="color:#aaa;">${e.name}</span> 은 횃불에 흩어져 움직이지 못한다.`);
        paintBattle();
        return setTimeout(step, 350);
      }
      const target = (taunters.length > 0 ? choice(taunters) : choice(aliveParty));
      if (!target) return endEnemyTurn();
      const dmg = damageTo(target, rand(e.atk[0], e.atk[1]), e.uid);
      log(`<span style="color:#c45a3a;">${e.name}</span> 의 일격 — ${target.display} ${dmg}`);
      paintBattle();
      if (checkEnd()) return;
      setTimeout(step, 500);
    };
    step();
  }

  function endEnemyTurn() {
    if (checkEnd()) return;
    // tick down party buffs/debuffs
    state.party.forEach(p => {
      p.acted = false;
      if (p.atkBuffTurns > 0) p.atkBuffTurns--;
      if (p.dmgReductTurns > 0) p.dmgReductTurns--;
      if (p.tauntTurns > 0) p.tauntTurns--;
      p.shieldHp = 0; // shields last exactly one enemy turn
    });
    state.round++;
    state.phase = 'player';
    paintBattle();
    scheduleAutoStep();
  }

  function checkEnd() {
    const partyDead = state.party.every(p => p.dead);
    const enemyDead = state.enemies.every(e => e.dead);
    if (!partyDead && !enemyDead) return false;
    state.phase = 'over';
    setTimeout(() => showResult(enemyDead), 600);
    return true;
  }

  // ---------------- RESULT ----------------
  function showResult(victory) {
    const stage = state.stage;
    if (victory) {
      const cleared = loadCleared();
      cleared.add(stage.id);
      saveCleared(cleared);
    }
    $('#result-eyebrow').textContent = victory ? '— DELIVERANCE —' : '— FALLEN —';
    $('#result-title').textContent   = victory ? '멍에가 부서졌다' : '진영이 무너졌다';
    $('#result-body').innerHTML = victory
      ? `<span class="text-gold2">${stage.yoke}</span>의 손에서 ${stage.years}년의 압제가 끝난다.<br/><span class="serif italic text-parch/90 mt-2 inline-block">${stage.peaceVerseFull}</span>`
      : `${stage.yoke} 앞에서 진영이 흩어졌다. 그러나 부르짖음은 끝나지 않는다 — 다시 일어선다.`;
    $('#result-verse').textContent = victory
      ? stage.peaceVerse + ' · 본문이 말하는 평온의 약속'
      : stage.verse + ' · ' + stage.verseFull.replace(/^"/, '"').slice(0, 100);

    const actions = $('#result-actions');
    actions.innerHTML = '';
    const next = STAGES.find(s => s.id === stage.id + 1);
    if (victory && next) {
      actions.appendChild(makeBtn('NEXT YOKE →', 'btn btn-primary', () => { hideResult(); beginPartySelect(next.id); }));
    }
    actions.appendChild(makeBtn('RETRY', 'btn',           () => { hideResult(); beginBattle(); }));
    actions.appendChild(makeBtn('STAGE SELECT', 'btn',    () => { hideResult(); renderStages(); setView('title'); }));
    $('#result').classList.add('show');
  }
  function hideResult() { $('#result').classList.remove('show'); }
  function makeBtn(text, cls, fn) { const b = document.createElement('button'); b.className = cls; b.textContent = text; b.addEventListener('click', fn); return b; }

  // ---------------- HELP MODAL ----------------
  function toggleHelp(force) {
    const el = $('#help');
    if (!el) return;
    const show = force === undefined ? !el.classList.contains('show') : !!force;
    el.classList.toggle('show', show);
  }
  function bindHelp() {
    const open = () => toggleHelp(true);
    const close = () => toggleHelp(false);
    const openBtn  = $('#open-help');     if (openBtn)  openBtn.addEventListener('click', open);
    const ctaBtn   = $('#open-help-cta'); if (ctaBtn)   ctaBtn.addEventListener('click', open);
    const closeBtn = $('#close-help');    if (closeBtn) closeBtn.addEventListener('click', close);
    const modal = $('#help'); if (modal) modal.addEventListener('click', e => { if (e.target === modal) close(); });
    document.addEventListener('keydown', e => {
      const t = e.target;
      if (t && t.matches && t.matches('input, textarea, select, [contenteditable="true"]')) return;
      if (e.key === '?') { toggleHelp(); e.preventDefault(); return; }
      if (e.key === 'Escape' && modal && modal.classList.contains('show')) { close(); e.preventDefault(); }
    });
  }

  // ---------------- BOOT ----------------
  function init() {
    renderStages();
    bindActionButtons();
    bindHelp();
    $('#party-back').addEventListener('click', () => setView('title'));
    $('#party-confirm').addEventListener('click', () => { if (pickedNames.length === 3) beginBattle(); });

    // 본문 따라 가기 — auto-pick the suggested party for the pending stage.
    const recBtn = $('#party-rec');
    if (recBtn) recBtn.addEventListener('click', () => {
      const rec = STAGE_RECS[pendingStageId];
      if (!rec) return;
      pickedNames = rec.slice();
      renderPicks();
      updatePickFooter();
    });

    // AUTO toggle — battle view round-box.
    const autoBtn = $('#auto-toggle');
    if (autoBtn) autoBtn.addEventListener('click', () => {
      const on = autoBtn.dataset.on !== 'true';
      setAuto(on);
    });

    setView('title');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
