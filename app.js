// 単語帳 tango
// server.py から開くと words.json に、静的ページとして開くとブラウザ (localStorage) に保存する。
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const TEXT = {
  ko: {
    sheet: '빨간 시트 떼기', no: '몰랐음', yes: '알았음', undo: '되돌리기', listen: '듣기',
    dirWord: '한자 보고 맞히기', dirMean: '뜻 보고 맞히기', keys: '스페이스: 시트 떼기 · 1: 몰랐음 · 2: 알았음 · Z: 되돌리기',
    wall: '모은 단어', l0: '아직', l1: '외우는 중', l2: '외움 (3번 연속 정답)', find: '한자, 읽는 법, 뜻으로 찾기',
    vList: '목록으로 보기', vTile: '한자만 보기', mix: '순서 섞기', unmix: '원래 순서', cRead: '읽는 법 가리기', cMean: '뜻 가리기', peek: '가린 내용 보기',
    add: '추가할 한자', addHelp: '한자만 적고 Enter. 읽는 법과 뜻은 자동으로 채웁니다. 여러 개는 Shift+Enter로 줄을 바꾸거나 목록을 붙여 넣으세요.', addBtn: '추가',
    log: '공부 기록', word: '단어', read: '읽는 법', mean: '뜻', del: '삭제', close: '닫기', save: '저장',
    total: n => `/ ${n}개 외움`, today: n => n ? `오늘 ${n}장 넘겼습니다` : '오늘은 아직 시작 전입니다',
    logText: (d, n, s) => `${d}일 동안 ${n}장` + (s > 1 ? `, ${s}일 연속` : ''), logNone: '퀴즈를 풀면 날짜마다 칸이 채워집니다.',
    stat: (o, n) => o + n ? `${o + n}번 중 ${o}번 맞힘` : '아직 퀴즈에 나오지 않은 단어', noRead: '읽는 법 없음', noMean: '뜻 없음',
    empty: '단어를 추가하면 여기에 카드가 나옵니다', none: '해당하는 단어가 없습니다.',
    finding: (i, n) => `읽는 법과 뜻을 찾는 중 (${i}/${n})`, filled: n => `자동으로 채움 ${n}개 (틀릴 수 있으니 확인해 주세요)`, missed: n => `찾지 못해 비워 둔 것 ${n}개`, fill: n => `빈칸 ${n}개 자동 채우기`, auto: '자동',
    added: a => `${a}개 추가했습니다.`, hadDup: n => `이미 있는 한자 ${n}개`, hadBad: n => `일본어가 아니라서 뺀 것 ${n}개`, notJa: '일본어(한자, 히라가나, 가타카나)로 적어 주세요.', dup: '이미 있는 단어입니다.', blank: '단어를 적어 주세요.',
    ask: w => `「${w}」를 지울까요?`, conflict: '다른 창에서 바뀐 내용을 새로 불러왔습니다. 한 번 더 해 주세요.', fail: '저장하지 못했습니다. start.command가 켜져 있는지 확인하세요.',
    file: 'words.json 파일에 저장 중 (DB 없음)', local: '데모: 바꾼 내용은 이 브라우저에만 저장됩니다'
  },
  ja: {
    sheet: '赤シートを外す', no: '知らなかった', yes: '覚えていた', undo: '元に戻す', listen: '聞く',
    dirWord: '漢字を見て答える', dirMean: '意味を見て答える', keys: 'スペース: シートを外す ・ 1: 知らなかった ・ 2: 覚えていた ・ Z: 元に戻す',
    wall: '集めた単語', l0: 'まだ', l1: '練習中', l2: '覚えた (3回連続正解)', find: '漢字・読み・意味で検索',
    vList: '一覧で見る', vTile: '漢字だけ見る', mix: '順番をシャッフル', unmix: '元の順番', cRead: '読みを隠す', cMean: '意味を隠す', peek: '隠した内容を見る',
    add: '追加する漢字', addHelp: '漢字だけ入力して Enter。読みと意味は自動で入ります。複数のときは Shift+Enter で改行するか、一覧を貼り付けてください。', addBtn: '追加',
    log: '学習記録', word: '単語', read: '読み', mean: '意味', del: '削除', close: '閉じる', save: '保存',
    total: n => `/ ${n}語 覚えた`, today: n => n ? `今日は ${n}枚 めくりました` : '今日はまだ始めていません',
    logText: (d, n, s) => `${d}日間で ${n}枚` + (s > 1 ? `、${s}日連続` : ''), logNone: 'クイズを解くと日付のマスが埋まります。',
    stat: (o, n) => o + n ? `${o + n}回中 ${o}回 正解` : 'まだ出題されていない単語', noRead: '読みなし', noMean: '意味なし',
    empty: '単語を追加するとカードが出ます', none: '該当する単語がありません。',
    finding: (i, n) => `読みと意味を調べています (${i}/${n})`, filled: n => `自動で入力 ${n}語（間違いがあれば直してください）`, missed: n => `見つからず空欄のもの ${n}語`, fill: n => `空欄 ${n}語を自動入力`, auto: '自動',
    added: a => `${a}語 追加しました。`, hadDup: n => `登録済みの単語 ${n}語`, hadBad: n => `日本語ではないため除いたもの ${n}件`, notJa: '日本語（漢字・ひらがな・カタカナ）で入力してください。', dup: '登録済みの単語です。', blank: '単語を入力してください。',
    ask: w => `「${w}」を削除しますか？`, conflict: '別のタブの変更を読み込みました。もう一度お試しください。', fail: '保存できませんでした。start.command が起動しているか確認してください。',
    file: 'words.json に保存中 (DB なし)', local: 'デモ: 変更はこのブラウザにだけ保存されます'
  }
};
const KEY = 'tango-data';
const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
let lang = pref('tango-lang') || (navigator.language.startsWith('ja') ? 'ja' : 'ko');
let dir = pref('tango-dir') || 'word';
let view = pref('tango-view') || 'list';
const cover = { read: false, mean: false };
let mixed = null; // シャッフル中の並び (表示だけで、保存はしない)
let db, toFile = false, cur = null, open = false, undo = null, editing = null, timer;
const t = k => TEXT[lang][k];

function say(text) {
  $('msg').textContent = text; $('msg').hidden = false;
  clearTimeout(timer); timer = setTimeout(() => $('msg').hidden = true, 3500);
}

// ---- 入力チェック ----
const hangul = /\p{Script=Hangul}/u;
const isJapanese = s => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(s) && !hangul.test(s);
// 「1 辺」と「1辺」、「支持」と「支持。」は同じ単語として扱う
const same = s => s.normalize('NFKC').replace(/[\s。、.,]/g, '');
const findSame = (word, except) => db.words.find(w => w !== except && same(w.word) === same(word));
let note = null;

// ---- 読みと意味の自動入力 ----
// 読みは Jotoba (JMdict)、韓国語の意味は MyMemory で調べる。送るのは単語だけ。
async function getJson(url, body) {
  const r = await fetch(url, { signal: AbortSignal.timeout(12000), ...(body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
const kanaTail = s => s.match(/[ぁ-んー]*$/)[0];
async function findRead(word, depth = 0) {
  if (!/\p{Script=Han}/u.test(word)) return word; // かなだけの単語
  const { words } = await getJson('https://jotoba.de/api/search/words', { query: word, language: 'English', no_english: false });
  const list = words.map(w => w.reading).filter(r => r.kanji);
  const hit = list.find(r => r.kanji === word);
  if (hit) return hit.kana;
  // 活用形: 「詰める/つめる」の漢字部分「詰/つ」を使って「詰めています」を読む
  for (const { kanji, kana } of list) {
    const tail = kanaTail(kanji), stem = kanji.slice(0, kanji.length - tail.length);
    if (!tail || !stem || !word.startsWith(stem) || !kana.endsWith(tail)) continue;
    const rest = word.slice(stem.length);
    if (kanaTail(rest) === rest && rest[0] === tail[0] || kanaTail(rest) === rest && stem.length + 1 < word.length) return kana.slice(0, kana.length - tail.length) + rest;
  }
  // 複合語: 「比較対象」を「比較」と「対象」に分けて読む
  const head = list.filter(r => r.kanji.length > 1 && word.startsWith(r.kanji)).sort((a, b) => b.kanji.length - a.kanji.length)[0];
  if (head && depth < 3) {
    const rest = word.slice(head.kanji.length), kana = rest.match(/^[ぁ-んー]*/)[0], next = rest.slice(kana.length);
    const read = next ? await findRead(next, depth + 1) : '';
    if (!next || read) return head.kana + kana + read;
  }
  return '';
}
async function findMean(word) {
  // 単語だけで聞くとソフトの画面用語などの訳が混ざるため、「単語：」を付けて聞く
  const d = await getJson('https://api.mymemory.translated.net/get?langpair=ja%7Cko&q=' + encodeURIComponent('単語：' + word));
  if (+d.responseStatus !== 200) throw new Error(d.responseStatus);
  const text = (d.matches.find(m => m['created-by'] === 'MT!')?.translation || d.responseData.translatedText).split(/[:：]/).slice(1).join(':');
  const mean = text.replace(/&[^;]+;/g, '').replace(/^[\s"'‘’“”「『]+|[\s"'‘’“”」』.。]+$/g, '');
  return hangul.test(mean) && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(mean) ? mean : '';
}
let filling = null;
const blanks = () => db.words.filter(w => !w.read || !w.mean);
async function fill(names) {
  if (filling || !names.length) return;
  const filled = [], missed = [];
  note ||= { added: 0, dup: [], bad: [] };
  for (const [i, word] of names.entries()) {
    filling = [i + 1, names.length]; drawNote(); drawWall();
    const w = db.words.find(w => w.word === word); if (!w) continue;
    const [read, mean] = await Promise.all([w.read || findRead(word).catch(() => ''), w.mean || findMean(word).catch(() => '')]);
    const now = db.words.find(w => w.word === word); if (!now) continue;
    // 調べている間に手で入力された内容は上書きしない
    if ((!now.read && read) || (!now.mean && mean)) {
      if (!now.mean && mean) { now.mean = mean; now.auto = true; }
      now.read ||= read; await save();
      if (now.read && now.mean) filled.push(now);
    }
    if (!now.read || !now.mean) missed.push(now);
  }
  filling = null; note = { ...note, filled, missed }; draw();
}

// ---- 保存 ----
async function load() {
  const r = await fetch('words.json', { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  toFile = r.headers.get('X-Tango') === 'file';
  db = await r.json(); mixed = null;
  if (!toFile) { try { db = JSON.parse(pref(KEY)) || db; } catch { /* 壊れていたら初期データを使う */ } }
}
// 保存は 1 件ずつ順番に行う。競合したらファイルの内容を読み直す。
let queue = Promise.resolve(true);
function save() {
  return queue = queue.then(async () => {
    if (!toFile) { pref(KEY, JSON.stringify(db)); return true; }
    try {
      const r = await fetch('words.json', { method: 'POST', body: JSON.stringify(db) });
      if (r.ok) { db.rev = (await r.json()).rev; return true; }
      await load(); cur = undo = null; draw(); say(t(r.status === 409 ? 'conflict' : 'fail'));
    } catch { say(t('fail')); }
    return false;
  });
}

// ---- 出題 ----
const level = w => w.streak >= 3 ? 2 : w.ok + w.ng ? 1 : 0;
// 連続正解が多いほど出にくく、間違えた直後の単語ほど出やすい
const weight = w => 1 / (1 + w.streak) + (w.ng && !w.streak ? 1 : 0);
function pick() {
  const list = db.words.filter(w => w !== cur);
  if (!list.length) return db.words[0] || null;
  let r = Math.random() * list.reduce((s, w) => s + weight(w), 0);
  for (const w of list) if ((r -= weight(w)) <= 0) return w;
  return list.at(-1);
}
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function act(a) {
  if (a === 'undo' && undo) {
    Object.assign(undo.w, undo.was); if (!--db.log[undo.d]) delete db.log[undo.d];
    cur = undo.w; open = true; undo = null; save(); draw(); return;
  }
  if (!cur) return;
  if (a === 'listen') { speak(cur.read || cur.word); return; }
  if (a === 'open') open = true;
  else if (open && (a === 'ok' || a === 'ng')) {
    const d = day();
    undo = { w: cur, d, was: { ok: cur.ok, ng: cur.ng, streak: cur.streak } };
    cur[a]++; cur.streak = a === 'ok' ? cur.streak + 1 : 0; db.log[d] = (db.log[d] || 0) + 1;
    cur = pick(); open = false; save(); draw(); return;
  }
  drawCard();
}
function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.rate = .9; speechSynthesis.speak(u);
}

// ---- 表示 ----
function drawCard() {
  if (!cur) { cur = pick(); open = false; }
  const card = $('card'), face = $('face');
  card.classList.toggle('reset', !open); card.classList.toggle('open', open);
  $('sheet').hidden = !cur;
  if (!cur) { face.className = 'face t'; face.textContent = t('empty'); $('ans').innerHTML = $('acts').innerHTML = ''; return; }
  const byMean = dir === 'mean' && cur.mean;
  face.className = 'face' + (byMean ? ' t' : cur.word.length > 5 ? ' long' : '');
  face.lang = byMean ? 'ko' : 'ja'; face.textContent = byMean ? cur.mean : cur.word;
  // 答えはシートを外すまで HTML に出さない
  $('ans').innerHTML = !open ? '' : (byMean ? `<div class="k" lang="ja">${esc(cur.word)}</div>` : '')
    + `<div class="${cur.read ? 'r' : 'none'}" lang="ja">${esc(cur.read || t('noRead'))}</div>`
    + (byMean ? '' : `<div class="${cur.mean ? 'm' : 'none'}">${esc(cur.mean || t('noMean'))}</div>`);
  $('acts').innerHTML = (open ? `<button class="big no" data-a="ng">${t('no')}</button><button class="big yes" data-a="ok">${t('yes')}</button><button data-a="listen">${t('listen')}</button>`
    : `<button class="big yes" data-a="open">${t('sheet')}</button>`) + (undo ? `<button data-a="undo">${t('undo')}</button>` : '');
}
const cell = (w, k) => {
  const hide = cover[k] && w[k];
  return `<button class="${k === 'read' ? 'rd' : 'mn'}${hide ? ' cov' : ''}"${k === 'read' ? ' lang="ja"' : ''}${hide ? ` data-peek="${k}" aria-label="${t('peek')}"` : ''}>${esc(w[k] || '–')}${k === 'mean' && w.auto ? `<small>${t('auto')}</small>` : ''}</button>`;
};
function drawWall() {
  const q = $('find').value.trim();
  const rank = mixed && new Map(mixed.map((w, i) => [w, i]));
  const all = db.words.map((w, i) => [w, i]).reverse();
  // シャッフル後に追加した単語は先頭に出す
  if (rank) all.sort(([a], [b]) => (rank.get(a) ?? -1) - (rank.get(b) ?? -1));
  $('unmix').hidden = !mixed;
  $('fill').hidden = !blanks().length || !!filling; $('fill').textContent = t('fill')(blanks().length);
  const found = all.filter(([w]) => !q || [w.word, w.read, w.mean].join(' ').includes(q));
  for (const b of $('view').children) b.setAttribute('aria-pressed', b.dataset.v === view);
  for (const b of $('covers').children) b.setAttribute('aria-pressed', cover[b.dataset.c]);
  $('covers').hidden = view !== 'list';
  $('wall').classList.toggle('list', view === 'list');
  $('wall').innerHTML = (view === 'list' ? found.map(([w, i]) => `<div class="line" data-i="${i}">`
    + `<button class="kj" lang="ja"><span class="l${level(w)}">${esc(w.word)}</span></button>${cell(w, 'read')}${cell(w, 'mean')}`
    + `<button class="ear" data-say aria-label="${esc(w.word)} ${t('listen')}"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg></button></div>`)
    : found.map(([w, i]) => `<button class="l${level(w)}" lang="ja" data-i="${i}" title="${esc([w.read, w.mean].filter(Boolean).join(' / '))}">${esc(w.word)}</button>`)).join('') || `<p>${t('none')}</p>`;
}
function drawLog() {
  const log = db.log, now = new Date(), d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() - 15 * 7);
  let html = '';
  for (let i = 0; i < 16 * 7; i++, d.setDate(d.getDate() + 1)) {
    const k = day(d), n = log[k] || 0;
    html += `<i class="g${n >= 30 ? 3 : n >= 10 ? 2 : n ? 1 : 0}${k === day() ? ' now' : d > now ? ' next' : ''}" title="${k}: ${n}"></i>`;
  }
  $('grass').innerHTML = html;
  const days = Object.keys(log).length, sum = Object.values(log).reduce((a, b) => a + b, 0);
  let run = 0; const s = new Date(now); if (!log[day(s)]) s.setDate(s.getDate() - 1);
  while (log[day(s)]) { run++; s.setDate(s.getDate() - 1); }
  $('logText').textContent = days ? t('logText')(days, sum, run) : t('logNone');
  $('grass').setAttribute('aria-label', $('logText').textContent);
}
function draw() {
  document.documentElement.lang = lang;
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.l === lang);
  for (const b of $('dir').children) b.setAttribute('aria-pressed', b.dataset.d === dir);
  $('new').placeholder = t('add'); $('new').setAttribute('aria-label', t('add'));
  $('find').placeholder = t('find'); $('find').setAttribute('aria-label', t('find'));
  const n = db.words.length, l2 = db.words.filter(w => level(w) === 2).length, l1 = db.words.filter(w => level(w) === 1).length;
  $('nLearn').textContent = l2; $('nTotal').textContent = t('total')(n);
  $('bar').innerHTML = `<i style="width:${n ? l2 / n * 100 : 0}%"></i><i style="width:${n ? l1 / n * 100 : 0}%"></i>`;
  $('today').textContent = t('today')(db.log[day()] || 0);
  $('where').textContent = t(toFile ? 'file' : 'local');
  drawCard(); drawWall(); drawLog(); drawNote();
}
function drawNote() {
  $('note').hidden = !note; if (!note) return;
  const { added, dup, bad, filled = [], missed = [] } = note;
  const lines = list => list.map(w => `<span lang="ja">${esc(w.word)}</span> ${esc([w.read, w.mean].filter(Boolean).join(', '))}`).join('<br>');
  $('noteText').innerHTML = (added ? `<p>${t('added')(added)}</p>` : '')
    + (filling ? `<p>${t('finding')(...filling)}</p>` : '')
    + (filled.length ? `<p><b>${t('filled')(filled.length)}</b>${lines(filled)}</p>` : '')
    + (missed.length ? `<p class="bad"><b>${t('missed')(missed.length)}</b>${lines(missed)}</p>` : '')
    + (dup.length ? `<p><b>${t('hadDup')(dup.length)}</b>${lines(dup)}</p>` : '')
    + (bad.length ? `<p class="bad"><b>${t('hadBad')(bad.length)}</b>${bad.map(esc).join('<br>')}</p>` : '');
}

// ---- 操作 ----
$('acts').onclick = $('sheet').onclick = e => { const b = e.target.closest('[data-a]'); if (b) act(b.dataset.a); };
document.onkeydown = e => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || $('dlg').open || e.target.matches('input,textarea')) return;
  if (e.key === ' ') { if (e.target.closest('button') && !e.target.closest('.play')) return; e.preventDefault(); if (!open) act('open'); }
  else if (e.key === '1') act('ng'); else if (e.key === '2') act('ok'); else if (e.key === 'z') act('undo');
};
$('lang').onclick = e => { if (e.target.dataset.l) { lang = e.target.dataset.l; pref('tango-lang', lang); draw(); } };
$('dir').onclick = e => { if (e.target.dataset.d) { dir = e.target.dataset.d; pref('tango-dir', dir); open = false; draw(); } };
$('view').onclick = e => { if (e.target.dataset.v) { view = e.target.dataset.v; pref('tango-view', view); drawWall(); } };
$('mix').onclick = () => {
  mixed = [...db.words];
  for (let i = mixed.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }
  drawWall();
};
$('fill').onclick = () => { note = null; fill(blanks().map(w => w.word)); $('note').scrollIntoView({ block: 'center' }); };
$('noteX').onclick = () => { note = null; drawNote(); };
$('unmix').onclick = () => { mixed = null; drawWall(); };
$('covers').onclick = e => { const k = e.target.dataset.c; if (k) { cover[k] = !cover[k]; drawWall(); } };
$('find').oninput = drawWall;
// 日本語変換を確定する Enter では送信しない (Safari は isComposing が false になるので keyCode も見る)
$('new').onkeydown = e => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); $('add').requestSubmit(); }
};
$('add').onsubmit = async e => {
  e.preventDefault();
  const dup = new Set(), bad = [], fresh = []; let added = 0;
  for (const line of $('new').value.split('\n')) {
    // 箇条書きの記号ごと貼り付けても登録できるようにする
    let [word, read = '', mean = ''] = line.replace(/^[\s*•・-]+/, '').split(/[/／\t]/).map(s => s.trim());
    if (!word) continue;
    if (!isJapanese(word)) { bad.push(word); continue; }
    const had = findSame(word);
    if (had) { dup.add(had); continue; }
    // 「支持 / 지지」のように読みを省いた場合は意味として登録する
    if (hangul.test(read)) { mean = [read, mean].filter(Boolean).join(', '); read = ''; }
    db.words.push({ word, read, mean, ok: 0, ng: 0, streak: 0 }); added++; fresh.push(word);
  }
  if (!added && !dup.size && !bad.length) return say(t('blank'));
  if (!added || await save()) { if (added) $('new').value = ''; note = { added, dup: [...dup], bad }; }
  draw(); fill(fresh);
};
$('wall').onclick = e => {
  const b = e.target.closest('[data-i]'), hit = e.target.closest('button'); if (!b || !hit) return;
  editing = db.words[b.dataset.i];
  if ('say' in hit.dataset) return speak(editing.read || editing.word);
  if (hit.dataset.peek) { hit.classList.toggle('cov'); hit.classList.contains('cov') ? hit.setAttribute('aria-label', t('peek')) : hit.removeAttribute('aria-label'); return; }
  $('eWord').value = editing.word; $('eRead').value = editing.read; $('eMean').value = editing.mean;
  $('eWord').setCustomValidity(''); $('eStat').textContent = t('stat')(editing.ok, editing.ng); $('dlg').showModal();
};
$('eWord').oninput = () => $('eWord').setCustomValidity('');
$('close').onclick = () => $('dlg').close();
$('say').onclick = () => speak($('eRead').value || $('eWord').value);
$('edit').onsubmit = e => {
  const word = $('eWord').value.trim();
  const error = !word ? 'blank' : !isJapanese(word) ? 'notJa' : findSame(word, editing) ? 'dup' : '';
  if (error) { e.preventDefault(); $('eWord').setCustomValidity(t(error)); $('eWord').reportValidity(); return; }
  Object.assign(editing, { word, read: $('eRead').value.trim(), mean: $('eMean').value.trim() }); delete editing.auto; save(); draw();
};
$('del').onclick = () => {
  if (!confirm(t('ask')(editing.word))) return;
  db.words.splice(db.words.indexOf(editing), 1);
  if (cur === editing) cur = null; if (undo?.w === editing) undo = null;
  $('dlg').close(); save(); draw();
};
load().then(draw).catch(() => say(t('fail')));
