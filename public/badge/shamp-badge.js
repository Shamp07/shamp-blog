/**
 * <shamp-badge project="notebook-stocks"></shamp-badge>
 *
 * Shamp Project 제품들이 함께 쓰는 뱃지. 누르면 그해의 프로젝트 목록과 블로그, GitHub 링크가 열린다.
 * 연도와 목록은 옆의 projects.json 한 곳에서 관리한다.
 * 최근에 출시한 프로젝트가 있으면 빨간 숫자와 티켓으로 알린다. 목록을 열거나 그 프로젝트에 들어가면 끈다.
 * 확인한 기록은 shamp.kr 공용 쿠키에 남기므로, 같은 브라우저라면 모든 제품에서 숫자가 같다.
 *
 * 속성
 * - project: projects.json의 projects나 links에 적은 지금 제품의 id
 *
 * 모양, 크기, 글꼴은 모든 제품에서 같고 색만 제품의 주 색상을 따른다.
 * --shamp-badge-primary: 제품의 주 색상. 흰 글자가 읽히는 진한 색이어야 한다
 */

const DATA_URL = new URL('./projects.json', import.meta.url);
const DEFAULT_YEAR = 2027;
const DEFAULT_LINKS = [
  { id: 'blog', name: '블로그', url: 'https://shamp.kr' },
  { name: 'GitHub', url: 'https://github.com/Shamp07' },
];
/** projects.json의 status */
const STATUS = { live: '운영 중', building: '작업 중', new: '최근 출시' };
/** 출시한 날부터 새 프로젝트로 알리는 기간 */
const NEW_DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;
/** 목록을 열거나 직접 들어가 확인한 프로젝트 */
const SEEN = 'shamp_badge_seen';
/** 티켓만 닫은 프로젝트. 빨간 숫자는 남는다 */
const CLOSED = 'shamp_badge_closed';
const YEAR_SECONDS = 365 * 24 * 60 * 60;
/** 화면 끝과 목록, 말풍선 사이의 최소 간격 */
const EDGE = 16;

/** 해마다 함께 쓰는 물결 12개 틀(열두 달, 십이지) */
const FRAME = `<path fill="currentColor" d="M12.18 1.75A4.6 4.6 0 0 1 19.82 1.75A4.6 4.6 0 0 1 26.43 5.57A4.6 4.6 0 0 1 30.25 12.18A4.6 4.6 0 0 1 30.25 19.82A4.6 4.6 0 0 1 26.43 26.43A4.6 4.6 0 0 1 19.82 30.25A4.6 4.6 0 0 1 12.18 30.25A4.6 4.6 0 0 1 5.57 26.43A4.6 4.6 0 0 1 1.75 19.82A4.6 4.6 0 0 1 1.75 12.18A4.6 4.6 0 0 1 5.57 5.57A4.6 4.6 0 0 1 12.18 1.75Z"/>`;
/** 틀 안에 넣는 그해의 띠 동물. 없는 해는 연도만 보인다. */
const ANIMALS = {
  2027: `<g transform="translate(2.88 3.72) scale(0.82)"><g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M14.6 8.6C10.4 5.2 3.6 7.6 3.6 14c0 4.6 3 7.2 6 6.6 2.6-.5 3.5-3.9 1.4-5.3-1.3-.8-2.8-.1-2.8 1.4"/><path d="M14.6 8.6C10.4 5.2 3.6 7.6 3.6 14c0 4.6 3 7.2 6 6.6 2.6-.5 3.5-3.9 1.4-5.3-1.3-.8-2.8-.1-2.8 1.4" transform="matrix(-1 0 0 1 32 0)"/></g><path fill="#fff" stroke="currentColor" stroke-width="2.4" paint-order="stroke" d="M16 9.4c3 0 4.3 1.5 4.3 4 0 2.4-.9 4.3-1.2 6.9-.4 3.4-1.2 6.2-3.1 6.2s-2.7-2.8-3.1-6.2c-.3-2.6-1.2-4.5-1.2-6.9 0-2.5 1.3-4 4.3-4Z"/></g>`,
};

function drawEmblem(year) {
  return `<svg viewBox="0 0 32 32" aria-hidden="true">${FRAME}${ANIMALS[year]}</svg>`;
}

/** 티켓이 나올 때 흩날리는 색종이: 가로, 세로로 날아가는 거리(px)와 색 */
const CONFETTI = [
  [-64, -14, '#ffd54a'],
  [-46, 34, '#ff8a80'],
  [-30, -30, '#7cc4ff'],
  [-14, 48, '#ffd54a'],
  [6, -34, '#ff8a80'],
  [24, 44, '#7cc4ff'],
  [40, -28, '#ffd54a'],
  [58, 30, '#ff8a80'],
  [76, -12, '#7cc4ff'],
  [92, 38, '#ffd54a'],
  [108, -22, '#ff8a80'],
  [-80, 16, '#7cc4ff'],
];

const STYLE = `
:host {
  /* 제품의 글꼴, 줄 간격, 글자 간격이 섞여 들어오지 않게 막는다. */
  all: initial;
  --_primary: var(--shamp-badge-primary, #24262b);
  --_line: color-mix(in srgb, var(--_primary) 20%, #fff);
  position: relative;
  display: inline-block;
  color: #1e2022;
  font: 500 14px/1.4 -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', 'Segoe UI', 'Malgun Gothic', 'Noto Sans KR', sans-serif;
  -webkit-font-smoothing: antialiased;
}
:host([hidden]) { display: none; }
* { box-sizing: border-box; }
.badge {
  position: relative;
  display: inline-flex; align-items: center; gap: 5px;
  height: 36px; margin: 0; padding: 0 11px 0 4px; border: 0; border-radius: 18px;
  background: color-mix(in srgb, var(--_primary) 12%, #fff); color: var(--_primary);
  box-shadow: inset 0 0 0 1px var(--_line); vertical-align: top;
  font: inherit; white-space: nowrap; cursor: pointer;
}
.badge:hover, .badge[aria-expanded='true'] { background: color-mix(in srgb, var(--_primary) 19%, #fff); }
.badge b { font-weight: 700; }
.emblem { flex: none; transition: transform .25s ease-out; }
.emblem svg { display: block; width: 28px; height: 28px; }
.badge:is(:hover, [aria-expanded='true']) .emblem { transform: rotate(-8deg) scale(1.06); }
:is(button, a):focus-visible { outline: 2px solid var(--_primary); outline-offset: 2px; }
.panel {
  position: absolute; z-index: 1001; top: calc(100% + 8px); left: 0;
  width: min(300px, calc(100vw - 32px)); padding: 8px;
  border: 1px solid var(--_line); border-radius: 16px;
  background: #fff; box-shadow: 0 10px 30px rgb(0 0 0 / 16%);
}
.panel.up { top: auto; bottom: calc(100% + 8px); }
[hidden] { display: none !important; }
.count {
  position: absolute; top: -7px; right: -7px;
  min-width: 20px; height: 20px; padding: 0 5px; border-radius: 10px;
  background: #d02f2c; box-shadow: 0 0 0 2px #fff; color: #fff;
  font-size: 12px; font-weight: 700; line-height: 20px; text-align: center;
}
.count::after {
  content: ''; position: absolute; inset: 0; border-radius: inherit;
  background: #d02f2c; z-index: -1; animation: ping 1.4s ease-out .8s 4 both;
}
.teaser {
  position: absolute; z-index: 1000; top: calc(100% + 12px); left: 0;
  width: min(312px, calc(100vw - 32px)); color: #fff;
  filter: drop-shadow(0 8px 14px rgb(0 0 0 / 22%));
  transform-origin: var(--_tip, 24px) -8px;
  animation: pop .6s cubic-bezier(.3, 1.5, .5, 1) .3s both;
}
.teaser::before {
  content: ''; position: absolute; top: -5px; left: var(--_tip, 24px);
  width: 14px; height: 14px; margin-left: -7px;
  background: var(--_primary); border-radius: 3px; transform: rotate(45deg);
}
.teaser button { border: 0; color: inherit; font: inherit; cursor: pointer; }
.teaser button:focus-visible { outline-color: #fff; outline-offset: -5px; }
/* 절취선 위아래를 둥글게 파낸 티켓 */
.open {
  position: relative; display: flex; width: 100%; min-height: 84px; padding: 0;
  border-radius: 14px; background: var(--_primary); text-align: left; overflow: hidden;
  -webkit-mask: radial-gradient(circle 7px at 76px 0, #0000 96%, #000) top / 100% 51% no-repeat,
    radial-gradient(circle 7px at 76px 100%, #0000 96%, #000) bottom / 100% 51% no-repeat;
  mask: radial-gradient(circle 7px at 76px 0, #0000 96%, #000) top / 100% 51% no-repeat,
    radial-gradient(circle 7px at 76px 100%, #0000 96%, #000) bottom / 100% 51% no-repeat;
}
.open::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(105deg, #0000 42%, rgb(255 255 255 / 32%) 50%, #0000 58%);
  transform: translateX(-100%); animation: shine 1s ease-in-out 1s both;
}
.stub {
  display: grid; place-items: center; flex: none; width: 76px;
  border-right: 2px dashed color-mix(in srgb, #fff 55%, transparent);
}
.stub span {
  display: grid; place-items: center; width: 46px; height: 46px; border-radius: 12px;
  background: #fff; color: var(--_primary);
  font-size: 22px; font-weight: 800; transform: rotate(-7deg);
}
.stub img { display: block; width: 34px; height: 34px; }
.open:hover .stub span { transform: rotate(5deg) scale(1.08); }
.stub span { transition: transform .2s ease-out; }
.text { flex: 1; align-self: center; padding: 12px 34px 12px 14px; word-break: keep-all; }
.text > * { display: block; }
.text small { font-size: 12px; font-weight: 600; opacity: .9; }
.text strong { text-wrap: balance; font-size: 15px; font-weight: 800; line-height: 1.35; }
.cta { margin-top: 3px; font-size: 13px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; }
.close {
  position: absolute; top: 0; right: 0; width: 36px; height: 36px; padding: 0;
  background: none; font-size: 18px !important; line-height: 1 !important;
}
.confetti { position: absolute; top: 0; left: var(--_tip, 24px); pointer-events: none; }
.confetti i {
  position: absolute; width: 7px; height: 10px; border-radius: 2px;
  background: var(--c); opacity: 0; animation: burst 1.3s cubic-bezier(.15, .7, .4, 1) .45s;
}
.confetti i:nth-child(3n) { width: 7px; height: 7px; border-radius: 50%; }
@keyframes pop { from { opacity: 0; transform: translateY(-10px) scale(.4) rotate(-4deg); } }
@keyframes shine { to { transform: translateX(100%); } }
@keyframes ping { from { opacity: .6; } to { opacity: 0; transform: scale(2); } }
@keyframes burst {
  0% { opacity: 1; transform: none; }
  60% { opacity: 1; }
  100% { opacity: 0; transform: translate(var(--x), calc(var(--y) + 26px)) rotate(400deg); }
}
@media (prefers-reduced-motion: reduce) {
  .teaser, .open::after, .count::after, .confetti i { animation: none; }
  .open::after, .count::after { display: none; }
}
p { margin: 6px 10px 8px; font-size: 13px; opacity: .75; }
ul { margin: 0; padding: 0; list-style: none; }
a { display: block; padding: 9px 10px; border-radius: 10px; color: inherit; text-decoration: none; }
a:hover { background: color-mix(in srgb, var(--_primary) 8%, transparent); }
a strong { font-weight: 700; }
.title { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.status {
  display: inline-flex; align-items: center; gap: 5px; flex: none;
  padding: 1px 8px; border: 1px solid var(--_line); border-radius: 999px;
  font-size: 12px; font-weight: 500;
}
.status::before { content: ''; width: 7px; height: 7px; border-radius: 50%; }
.live::before { background: #1c8a4e; }
.building { border-style: dashed; }
.building::before { border: 2px solid #c77700; }
.new { border-color: transparent; background: #d02f2c; color: #fff; }
.new::before { display: none; }
a small { display: block; margin-top: 6px; font-size: 13px; opacity: .75; word-break: keep-all; }
.go { display: block; margin-top: 6px; color: var(--_primary); font-size: 13px; font-weight: 700; }
li.fresh a { background: color-mix(in srgb, var(--_primary) 7%, transparent); }
li.fresh a:hover { background: color-mix(in srgb, var(--_primary) 13%, transparent); }
.links { display: flex; margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--_line); }
.links a { flex: 1; text-align: center; font-size: 13px; font-weight: 500; }
.links a + a { margin-left: 6px; }
`;

let request;

function loadProjects() {
  request ??= fetch(DATA_URL).then((response) => {
    if (!response.ok) throw new Error(`projects.json: ${response.status}`);
    return response.json();
  });
  return request;
}

function readIds(name) {
  const pair = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${name}=`));
  return pair
    ? pair
        .slice(name.length + 1)
        .split('.')
        .filter(Boolean)
    : [];
}

/** 모든 제품이 함께 읽도록 shamp.kr에 저장한다. 로컬이나 미리보기 주소에서는 그 주소에만 남는다. */
function writeIds(name, ids) {
  const shared = /(^|\.)shamp\.kr$/.test(location.hostname) ? '; Domain=shamp.kr' : '';
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  const age = ids.length === 0 ? 0 : YEAR_SECONDS;
  document.cookie = `${name}=${ids.join('.')}; Path=/; Max-Age=${age}; SameSite=Lax${shared}${secure}`;
}

function addIds(name, ids) {
  writeIds(name, [...new Set([...readIds(name), ...ids])]);
}

function isNew({ launchedAt }) {
  const age = Date.now() - Date.parse(`${launchedAt}T00:00:00+09:00`);
  return age >= 0 && age < NEW_DAYS * DAY;
}

function createLink(url, title, note, status) {
  const link = document.createElement('a');
  link.href = url;
  const strong = document.createElement('strong');
  strong.textContent = title;
  const line = document.createElement('span');
  line.className = 'title';
  line.append(strong);
  if (Object.hasOwn(STATUS, status)) {
    const mark = document.createElement('span');
    mark.className = `status ${status}`;
    mark.textContent = STATUS[status];
    line.append(mark);
  }
  link.append(line);
  if (note) {
    const small = document.createElement('small');
    small.textContent = note;
    link.append(small);
  }
  return link;
}

class ShampBadge extends HTMLElement {
  #button;
  #panel;
  #count;
  #teaser;
  #label = `Shamp Project ${DEFAULT_YEAR}, 프로젝트 목록`;
  /** 알리는 기간이 지나지 않은 프로젝트 */
  #news = [];
  /** 그중 아직 확인하지 않은 것 */
  #unseen = [];
  #listeners;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${STYLE}</style>
      <button class="badge" type="button" aria-expanded="false" aria-controls="panel" aria-label="${this.#label}">
        <span class="emblem">${drawEmblem(DEFAULT_YEAR)}</span>
        <b>${DEFAULT_YEAR}</b>
        <span class="count" hidden></span>
      </button>
      <div class="teaser" hidden>
        <button class="open" type="button">
          <span class="stub"><span></span></span>
          <span class="text"><small>새 프로젝트</small><strong></strong><span class="cta">눌러서 구경하기</span></span>
        </button>
        <button class="close" type="button" aria-label="알림 닫기">×</button>
        <span class="confetti" aria-hidden="true">${CONFETTI.map(([x, y, color]) => `<i style="--x:${x}px;--y:${y}px;--c:${color}"></i>`).join('')}</span>
      </div>
      <div class="panel" id="panel" hidden></div>`;
    this.#button = root.querySelector('.badge');
    this.#panel = root.querySelector('.panel');
    this.#count = root.querySelector('.count');
    this.#teaser = root.querySelector('.teaser');
    this.#button.addEventListener('click', () => {
      this.#toggle(this.#panel.hidden);
    });
    this.#teaser.querySelector('.open').addEventListener('click', () => {
      this.#button.focus();
      this.#toggle(true);
    });
    this.#teaser.querySelector('.close').addEventListener('click', () => {
      addIds(
        CLOSED,
        this.#unseen.map(({ id }) => id),
      );
      this.#button.focus();
      this.#teaser.hidden = true;
    });
  }

  connectedCallback() {
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (!event.composedPath().includes(this)) this.#toggle(false);
      },
      { signal },
    );
    this.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape' || this.#panel.hidden) return;
        this.#toggle(false);
        this.#button.focus();
      },
      { signal },
    );
    this.addEventListener(
      'focusout',
      (event) => {
        if (event.relatedTarget && event.relatedTarget !== this) this.#toggle(false);
      },
      { signal },
    );
    // 다른 탭이나 다른 제품에서 확인하고 돌아오면 숫자를 맞춘다.
    document.addEventListener(
      'visibilitychange',
      () => {
        if (!document.hidden) this.#sync();
      },
      { signal },
    );
    window.addEventListener('resize', () => this.#place(), { signal });
    void this.#render();
  }

  disconnectedCallback() {
    this.#listeners?.abort();
  }

  #toggle(open) {
    this.#panel.hidden = !open;
    this.#button.setAttribute('aria-expanded', String(open));
    if (!open) return;
    this.#markSeen();
    this.#place();
  }

  /** 목록과 말풍선이 화면 밖으로 나가지 않게 옆으로 민다. */
  #place() {
    const box = this.#button.getBoundingClientRect();
    const screen = document.documentElement.clientWidth;
    for (const layer of [this.#panel, this.#teaser]) {
      if (layer.hidden) continue;
      const start = Math.max(EDGE, Math.min(box.left, screen - EDGE - layer.offsetWidth));
      layer.style.left = `${start - box.left}px`;
      layer.style.setProperty('--_tip', `${box.left + box.width / 2 - start}px`);
    }
    this.#panel.classList.toggle('up', box.bottom + 260 > window.innerHeight && box.top > 260);
  }

  #markSeen() {
    if (this.#unseen.length === 0) return;
    addIds(
      SEEN,
      this.#unseen.map(({ id }) => id),
    );
    this.#unseen = [];
    this.#notify();
  }

  #sync() {
    const seen = readIds(SEEN);
    this.#unseen = this.#news.filter(({ id }) => !seen.includes(id));
    this.#notify();
  }

  #notify() {
    const count = this.#unseen.length;
    this.#count.textContent = count;
    this.#count.hidden = count === 0;
    this.#button.setAttribute(
      'aria-label',
      count === 0 ? this.#label : `${this.#label}, 새 소식 ${count}개`,
    );
    const closed = readIds(CLOSED);
    const news = this.#unseen.find(({ id }) => !closed.includes(id));
    this.#teaser.hidden = !news;
    if (!news) return;
    this.#teaser.querySelector('strong').textContent =
      news.launchMessage ?? `${news.name}, 새로 나왔어요`;
    const picture = this.#teaser.querySelector('.stub span');
    if (news.icon) {
      const image = document.createElement('img');
      image.src = news.icon;
      image.alt = '';
      picture.replaceChildren(image);
    } else {
      picture.textContent = news.name.slice(0, 1);
    }
    this.#place();
  }

  async #render() {
    let data = { year: DEFAULT_YEAR, links: DEFAULT_LINKS, projects: [] };
    try {
      data = await loadProjects();
    } catch {
      // 목록을 못 불러와도 뱃지와 블로그, GitHub 링크는 남긴다.
    }
    const current = this.getAttribute('project');
    this.#button.querySelector('b').textContent = data.year;
    const emblem = this.#button.querySelector('.emblem');
    emblem.hidden = !Object.hasOwn(ANIMALS, data.year);
    if (!emblem.hidden) emblem.innerHTML = drawEmblem(data.year);
    this.#label = `Shamp Project ${data.year}, 프로젝트 목록`;

    const intro = document.createElement('p');
    intro.textContent = `Shamp의 ${data.year}년 작업실`;
    const list = document.createElement('ul');
    this.#news = data.projects.filter(isNew);
    const fresh = this.#news.filter(({ id }) => id !== current);
    for (const project of data.projects) {
      const here = project.id === current;
      const isFresh = fresh.includes(project);
      const link = createLink(
        project.url,
        project.name,
        here ? '지금 보고 있는 프로젝트' : project.description,
        isFresh ? 'new' : project.status,
      );
      if (here) link.setAttribute('aria-current', 'true');
      const item = document.createElement('li');
      if (isFresh) {
        item.className = 'fresh';
        const go = document.createElement('span');
        go.className = 'go';
        go.textContent = '구경하러 가기 →';
        link.append(go);
      }
      item.append(link);
      list.append(item);
    }
    const links = document.createElement('div');
    links.className = 'links';
    for (const { id, name, url } of data.links ?? DEFAULT_LINKS) {
      // 지금 있는 곳으로 가는 링크는 뺀다.
      if (id === current) continue;
      const link = document.createElement('a');
      link.href = url;
      link.textContent = name;
      links.append(link);
    }
    this.#panel.replaceChildren(intro, list, links);

    if (this.#news.length > 0) {
      const ids = this.#news.map(({ id }) => id);
      // 지난 기록은 지우고, 남은 기록의 만료일은 올 때마다 미룬다. 지금 들어온 프로젝트는 확인한 것이다.
      for (const name of [SEEN, CLOSED]) {
        const kept = readIds(name);
        writeIds(
          name,
          ids.filter((id) => kept.includes(id) || (name === SEEN && id === current)),
        );
      }
    }
    this.#sync();
    // 목록을 받기 전에 이미 열었다면 확인한 것으로 본다.
    if (!this.#panel.hidden) this.#markSeen();
  }
}

if (!customElements.get('shamp-badge')) customElements.define('shamp-badge', ShampBadge);
