// @ts-check
const grid = byId('project-grid');
const viewer = getDialog('viewer');
const viewerContent = byId('viewer-content');
const viewerOptions = byId('viewer-options');
const expandButton = byId('expand');
const filters = document.querySelectorAll('button[data-filter]');
const resume = byId('resume');
if (resume instanceof HTMLAnchorElement && location.protocol === 'file:') {
  resume.removeAttribute('download');
  resume.target='_blank';
  resume.rel='noopener';
  const label=resume.querySelector('[data-zh]');
  if (label instanceof HTMLElement) {
    label.dataset.zh='查看簡歷';
    label.dataset.en='View CV';
    resume.replaceChildren(icon('document'),label);
  }
}
const featured = byId('spotlight');
const slides = [...document.querySelectorAll('.slide')];
const initialFilter = query.get('filter');
let activeFilter = [...filters].some(el=>el.getAttribute('data-filter')===initialFilter) ? initialFilter : 'all';
let expanded = query.get('show') === 'all';
let slideIndex = 0;
const firstCount = featuredWorks.length;
/** @type {Record<string, [Translation, Translation]>} */
const summaries = {
  bim: [bilingual('智能建築檢測','Building inspection'),bilingual('從檢測清單直接定位到 3D 模型中的門、燈具與通道。','Inspect risks in an IFC model and jump from each result to the relevant building element.')],
  vision: [bilingual('電腦視覺','Computer vision'),bilingual('測試不同推理環境中的 YOLO 模型，探索手機 CPU 上的即時偵測。','Testing YOLO across runtimes and building a lightweight detector for mobile CPUs.')],
  xr: [bilingual('沉浸式互動','Immersive interaction'),bilingual('將頭部、手部和視線軌跡轉成可供分析的 3D 紀錄。','Capturing and visualising head, hand and gaze data in cognitive training games.')],
  web: [bilingual('網頁應用','Web applications'),bilingual('串聯語音評估的問卷、檔案上傳與後台管理流程。','Connecting questionnaires, file uploads and administration in a speech assessment app.')]
};
/** @type {Record<string, Translation>} */
const titles = {
  vision:bilingual('視覺模型與手機偵測','Mobile vision models'),
  xr:bilingual('認知訓練與 WebXR','Cognitive VR'),
  web:bilingual('ORAR 語音評估','ORAR speech assessment')
};
/** @param {string} file @param {string} name */
function artImage(file,name) {
  const image = new Image();
  image.className = name;
  image.src = 'assets/' + file;
  image.loading = 'lazy';
  image.alt = '';
  return image;
}
/** @param {Work} item */
function cover(item) {
  const frame = document.createElement('div');
  frame.className = 'art ' + item.id;
  frame.setAttribute('aria-hidden','true');
  const add = (/** @type {string} */ file, /** @type {string} */ cls) => frame.append(artImage(file+'.webp',cls));
  if (item.id==='bim') {
    const device = document.createElement('div');
    device.className = 'device';
    device.append(artImage('ifc-viewer.webp','screen'));
    frame.append(device);
  } else if (item.id==='tower-bloxx') {
    add('city-sky','city-sky'); add('balloon','balloon');
    const sign = document.createElement('div'); sign.className = 'sign';
    sign.append(artImage('tower-hook.webp','hook'),artImage('tower-title.webp','sign-title'));
    frame.append(sign);
  } else if (item.id==='fishing-frenzy') {
    for (const name of ['aquatic','kelp','coral','orange','yellow','blue','fishing-title']) add(name,name);
  } else if (['rpg','runner','galgame'].includes(item.id)) {
    add(item.id+'-cover','still');
  } else if ('image' in item) {
    frame.append(artImage(item.image,'still'));
  } else {
    frame.append(artImage('study-' + item.id + '.svg','study'));
  }
  return frame;
}
/** @param {Project} item */
function openMedia(item) {
  byId('viewer-title').textContent = titleOf(item);
  byId('detail-link').setAttribute('href',detailURL(item.id) + returnState());
  viewer.classList.toggle('portrait',!!item.portrait);
  viewerOptions.replaceChildren();
  viewer.onkeydown = null;
  /** @param {boolean} prototype */
  const showVersion = prototype => {
    const player = makeVideo(item,prototype);
    viewerContent.replaceChildren(player);
    if (item.prototype) versionButtons(viewerOptions,prototype,showVersion);
    player.play().catch(()=>{ /* Native controls remain available. */ });
  };
  if (item.video) showVersion(false);
  else gallery(viewerContent,viewerOptions,item.gallery || [item.image],titleOf(item),0);
  showViewer(viewer);
}
viewer.addEventListener('close',()=>{viewerContent.replaceChildren();viewerOptions.replaceChildren();});
function returnState() {
  return (activeFilter !== 'all' ? '&filter=' + activeFilter : '') + (expanded ? '&show=all' : '');
}
/** @param {Work} item */
function projectCard(item) {
  const card = document.createElement('article');
  card.className = 'project';
  const link = document.createElement('a');
  link.className = 'card-link';
  link.href = detailURL(item.id) + returnState();
  const art = cover(item);
  const copy = document.createElement('div'); copy.className = 'card-copy';
  const label = document.createElement('span'); label.className = 'meta';
  label.textContent = 'tools' in item ? summaries[item.id][0][language] : categoryOf(item);
  const title = document.createElement('h3');
  title.textContent = titles[item.id]?.[language] || titleOf(item);
  title.append(icon('upRight'));
  const summary = document.createElement('p');
  summary.textContent = 'tools' in item ? summaries[item.id][1][language] : item.subtitle[language];
  copy.append(label,title,summary);
  link.append(art,copy);
  card.append(link);
  if ('image' in item) {
    const media = document.createElement('button'); media.type = 'button';
    media.className = 'media-button round';
    media.setAttribute('aria-label',(item.video ? tr('播放影片','Play video') : tr('瀏覽圖庫','View gallery')) + ' · ' + titleOf(item));
    media.append(icon(item.video ? 'play' : 'zoom'));
    media.addEventListener('click',()=>openMedia(item));
    card.append(media);
  }
  return card;
}
function renderGrid() {
  const matches = workList.filter(item=>activeFilter==='all' || activeFilter===('tools' in item ? 'software' : item.category));
  const visible = activeFilter === 'all' && !expanded ? matches.slice(0,firstCount) : matches;
  grid.replaceChildren(...visible.map(projectCard));
  expandButton.hidden = matches.length <= firstCount;
  expandButton.setAttribute('aria-expanded',String(expanded));
  byId('expand-label').textContent = expanded ? tr('收起作品','Show fewer') : tr('查看全部 ' + matches.length + ' 個作品','View all ' + matches.length + ' projects');
  filters.forEach(button=>button.setAttribute('aria-pressed',String(button.getAttribute('data-filter')===activeFilter)));
}
function saveView() {
  const url = new URL(location.href);
  if (activeFilter && activeFilter!=='all') url.searchParams.set('filter', activeFilter);
  else url.searchParams.delete('filter');
  if (expanded) url.searchParams.set('show','all');
  else url.searchParams.delete('show');
  try {history.replaceState(history.state,'',url);} catch {}
}
filters.forEach(button=>button.addEventListener('click',()=>{
  activeFilter = button.getAttribute('data-filter') || 'all';
  expanded = false; renderGrid(); saveView();
}));
expandButton.addEventListener('click',()=>{
  expanded = !expanded;
  renderGrid(); saveView();
  if (!expanded) byId('work').scrollIntoView();
  else grid.children[firstCount]?.querySelector('a')?.focus({preventScroll:true});
});
/** @param {number} delta */
function showSlide(delta) {
  slideIndex = (slideIndex + delta + slides.length) % slides.length;
  const slide = slides[slideIndex];
  const item = workList.find(p=>p.id===slide.getAttribute('data-slide'));
  if (!item) return;
  slides.forEach(el=>el.toggleAttribute('hidden',el!==slide));
  if (!slide.childElementCount && 'image' in item && item.gallery) {
    const screens = [artImage(item.gallery[1],'side-shot left-shot'),artImage(item.gallery[3],'side-shot right-shot'),artImage(item.image,'main-shot')];
    screens.forEach(screen=>{screen.width=548;screen.height=1280;screen.loading='eager';});
    slide.append(...screens);
  }
  byId('position').textContent = String(slideIndex+1).padStart(2,'0');
  byId('spotlight-title').textContent = item.id === 'bim' ? tr('VisBIM · 概念圖','VisBIM · Concept') : titleOf(item);
  featured.setAttribute('aria-label', titleOf(item) + (item.id==='bim' ? tr(' · 建築分層概念圖',' · Architectural concept illustration') : ''));
  for (const link of [featured,byId('spotlight-title')]) link.setAttribute('href',detailURL(item.id));
}
byId('prev').onclick = ()=>showSlide(-1);
byId('next').onclick = ()=>showSlide(1);
let touchX = 0;
featured.addEventListener('touchstart',e=>{touchX = e.touches[0].clientX;},{passive:true});
featured.addEventListener('touchend',e=>{
  const dx = e.changedTouches[0].clientX-touchX;
  if (Math.abs(dx)>50) showSlide(dx<0?1:-1);
},{passive:true});
document.querySelectorAll('[data-history]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-history]').forEach(tab=>{
    tab.setAttribute('aria-pressed',String(button===tab));
    byId(tab.getAttribute('aria-controls') || '').hidden = button!==tab;
  });
}));
const menu = document.querySelector('.menu-toggle');
function toggleNav(open=false) {
  menu?.setAttribute('aria-expanded',String(open));
  byId('nav').classList.toggle('open',open);
  menu?.replaceChildren(icon(open?'close':'menu'));
}
menu?.addEventListener('click',()=>toggleNav(menu.getAttribute('aria-expanded')!=='true'));
document.addEventListener('click',e=>{
  if (menu?.getAttribute('aria-expanded')==='true' && !e.composedPath().includes(menu)) toggleNav();
});
document.addEventListener('keydown',e=>{if (e.key==='Escape') toggleNav();});
byId('copy').onclick = async ()=>{
  const email = 'simonli0926@gmail.com';
  let copied = false;
  try {await navigator.clipboard.writeText(email);copied = true;}
  catch {
    const node = document.querySelector('.email-line a');
    if (node) window.getSelection()?.selectAllChildren(node);
    try {copied = document.execCommand('copy');} catch {}
  }
  byId('copy-status').textContent = copied ? tr('已複製','Copied') : tr('請複製已選取的地址','Copy the selected address');
  if (copied) byId('copy').replaceChildren(icon('check'));
  window.setTimeout(()=>{byId('copy-status').textContent='';byId('copy').replaceChildren(icon('copy'));},2400);
};
initLanguage(()=>{
  document.title = tr('Simon Li 李詩珉 — AI 與軟件開發','Simon Li — AI & Software Developer');
  renderGrid(); showSlide(0);
});
if (location.hash==='#play') {
  activeFilter='game';renderGrid();byId('work').scrollIntoView({behavior:'instant'});
}
