// @ts-check
/** @typedef {Project | CaseStudy} Work */
/** @typedef {'all' | 'software' | Project['category']} Filter */
/** @type {Record<string, string>} */
const iconPaths = {
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  upRight:'<path d="M5 19 19 5M5 5h14v14"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 19v-4"/>',
  document:'<path d="M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM14 3v6h5M9 13h6m-6 4h4"/>',
  pin:'<path d="M20 10c0 5.6-8 12-8 12S4 15.6 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 4.3a1 1 0 0 1 1.5-.85l13 7.7a1 1 0 0 1 0 1.7l-13 7.7A1 1 0 0 1 6 19.7Z"/>',
  zoom:'<path d="M9 4H4v5m16 0V4h-5M4 15v5h5m6 0h5v-5"/>',
  menu:'<path d="M3 8h18M3 16h18"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
};
/** @param {string} name */
function icon(name) {
  const result = document.createElement('span');
  result.className = 'icon';
  result.setAttribute('aria-hidden','true');
  result.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' + iconPaths[name] + '</svg>';
  return result;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.getAttribute('data-icon') || '')));
/** @param {string} id */
function byId(id) {
  const el = document.getElementById(id);
  if (!el) throw new Error('Missing element ' + id);
  return el;
}
const query = new URLSearchParams(location.search);
/** @type {Language} */
let language = query.get('lang') === 'en' ? 'en' : 'zh';
/** @param {string} zh @param {string} en */
const tr = (zh,en) => language === 'zh' ? zh : en;
const titleGameIds = ['tower-bloxx', 'fishing-frenzy', 'rpg', 'runner', 'galgame'];
const featuredWorks = [
  ...projects.filter(item => titleGameIds.includes(item.id)),
  ...professionalCases.filter(item => item.id === 'bim')
];
const workList = [
  ...featuredWorks,
  ...projects.filter(item => item.category === 'game' && !titleGameIds.includes(item.id)),
  ...projects.filter(item => item.category !== 'game')
];
/** @param {string} id */
const detailURL = id => 'project.html?id=' + encodeURIComponent(id) + '&lang=' + language;
/** @param {Work} item */
function titleOf(item) {
  return item.id === 'bim' ? 'VisBIM · IFC Viewer' : item.title[language];
}
/** @param {Work} item */
function categoryOf(item) {
  if ('tools' in item) return item.category[language];
  if (item.solo) return tr('個人開發 · 2D 手機遊戲','Solo project · 2D mobile game');
  return {game:tr('遊戲開發','Game development'),model:tr('3D 場景','3D environment'),animation:tr('動畫','Animation')}[item.category];
}
/** @param {() => void} render */
function initLanguage(render) {
  const toggle = document.querySelector('[data-language]');
  const change = () => {
    document.documentElement.lang = tr('zh-Hant','en');
    document.querySelectorAll('[data-zh][data-en]').forEach(el=>{
      el.textContent = el.getAttribute('data-' + language);
    });
    document.querySelectorAll('[data-label-zh]').forEach(el=>{
      el.setAttribute('aria-label', el.getAttribute('data-label-' + language) || '');
    });
    toggle?.setAttribute('aria-label',tr('Switch to English','切換至繁體中文'));
    render();
  };
  toggle?.addEventListener('click',()=>{
    language = language === 'zh' ? 'en' : 'zh';
    const url = new URL(location.href);
    url.searchParams.set('lang',language);
    // Some browsers restrict history changes when opened from disk.
    try { history.replaceState(history.state,'',url); } catch {}
    change();
  });
  change();
}

/** @param {string} id */
function getDialog(id) {
  const dialog = byId(id);
  if (!(dialog instanceof HTMLDialogElement)) throw new Error('Invalid dialog');
  dialog.querySelector('[data-close]')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close',()=>{
    dialog.querySelectorAll('video').forEach(video=>{video.pause();video.removeAttribute('src');video.load();});
    document.documentElement.classList.remove('modal-open');
  });
  return dialog;
}
/** @param {HTMLDialogElement} dialog */
function showViewer(dialog) {
  document.documentElement.classList.add('modal-open');
  dialog.showModal();
}
/** @param {Project} item @param {boolean} prototype */
function makeVideo(item,prototype) {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = 'none';
  video.poster = 'assets/' + (prototype ? 'fishing-a1.webp' : item.image);
  video.src = (prototype ? item.prototype : item.video) || '';
  video.setAttribute('aria-label', titleOf(item) + (item.prototype ? (prototype ? ' A1' : ' A2') : ''));
  return video;
}
/** @param {HTMLElement} controls @param {boolean} prototype @param {(value:boolean)=>void} select */
function versionButtons(controls,prototype,select) {
  controls.replaceChildren();
  for (const isPrototype of [false,true]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = isPrototype ? tr('A1 原型','A1 Prototype') : tr('A2 完整版','A2 Final');
    button.setAttribute('aria-pressed',String(prototype===isPrototype));
    button.addEventListener('click',()=>{if (prototype!==isPrototype) select(isPrototype);});
    controls.append(button);
  }
}
/** @param {HTMLElement} media @param {HTMLElement} controls @param {string[]} files @param {string} label @param {number} start */
function gallery(media,controls,files,label,start) {
  const picture = document.createElement('img');
  const prev = document.createElement('button');
  const next = document.createElement('button');
  const count = document.createElement('span');
  prev.className = next.className = 'round';
  prev.append(icon('left')); next.append(icon('right'));
  prev.setAttribute('aria-label',tr('上一張','Previous image'));
  next.setAttribute('aria-label',tr('下一張','Next image'));
  count.setAttribute('aria-live','polite');
  let index = start;
  /** @param {number} step */
  function move(step) {
    index = (index + step + files.length) % files.length;
    picture.src = 'assets/' + files[index];
    picture.alt = label + ' ' + (index+1);
    count.textContent = String(index+1).padStart(2,'0') + ' / ' + String(files.length).padStart(2,'0');
  }
  prev.onclick=()=>move(-1); next.onclick=()=>move(1);
  media.replaceChildren(picture);
  controls.replaceChildren();
  if (files.length > 1) controls.append(prev,count,next);
  move(0);
  const dialog = media.closest('dialog');
  if (dialog) dialog.onkeydown = e=>{
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      e.preventDefault();
      move(e.key==='ArrowLeft' ? -1 : 1);
    }
  };
}
