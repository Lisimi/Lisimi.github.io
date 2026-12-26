// @ts-check
const selected = [...projects, ...professionalCases].find(project => project.id === query.get('id'));
const lightbox = getDialog('viewer');
const lead = byId('lead-media');
let showPrototype = false;
/** @type {[number, Translation][]} */
const chapterList = [
  [0,bilingual('藍樓與紅樓','Blue and red towers')],
  [157,bilingual('綠樓與黃樓','Green and yellow towers')],
  [347,bilingual('拆除與重建','Demolition and rebuilding')],
  [525,bilingual('雙模式存檔與續玩','Saving and resuming both modes')],
  [625,bilingual('無盡模式 · 120 層','Endless mode · 120 floors')],
  [832,bilingual('封頂失誤與結算','A missed roof and the final score')]
];
/** @param {HTMLVideoElement} video */
function chapters(video) {
  const list=byId('chapters');
  list.hidden=false;
  const heading=document.createElement('h2');
  heading.textContent=tr('影片章節','Video chapters');
  list.replaceChildren(heading);
  const buttons=chapterList.map(([start,title])=>{
    const button=document.createElement('button');
    const stamp=document.createElement('span');
    stamp.textContent=String(Math.floor(start/60)).padStart(2,'0') + ':' + String(start%60).padStart(2,'0');
    button.append(stamp,title[language],icon('play'));
    button.onclick=()=>{
      video.currentTime=start;
      video.play().catch(()=>video.focus());
      if (matchMedia('(max-width: 760px)').matches) video.scrollIntoView({block:'center'});
    };
    list.append(button);
    return button;
  });
  const highlight=()=>buttons.forEach((button,i)=>{
    const active=video.currentTime>=chapterList[i][0] && video.currentTime<(chapterList[i+1]?.[0] ?? Infinity);
    if (active) button.setAttribute('aria-current','true');
    else button.removeAttribute('aria-current');
  });
  video.ontimeupdate=highlight;
  highlight();
}
/** @param {Work} item @param {string[]} files @param {number} index */
function openImage(item,files,index) {
  byId('viewer-title').textContent = titleOf(item);
  lightbox.classList.toggle('portrait','portrait' in item && !!item.portrait);
  gallery(byId('viewer-content'),byId('viewer-options'),files,titleOf(item),index);
  showViewer(lightbox);
}
/** @param {Work} item @param {string} file @param {() => void} open */
function photo(item,file,open) {
  const button = document.createElement('button');
  button.type='button'; button.className='photo';
  const picture = new Image(); picture.src='assets/'+file; picture.alt=titleOf(item);
  button.append(picture,icon('zoom'));
  button.onclick=open;
  return button;
}
/** @param {Work} item */
function renderMedia(item) {
  const creative = 'image' in item ? item : null;
  const files = creative?.gallery || [];
  const caption = byId('lead-caption');
  const versions = byId('versions');
  byId('case-lead').hidden = false;
  const portrait = !!creative?.portrait;
  document.querySelector('.detail-intro')?.classList.toggle('vertical',portrait);
  if (creative?.video) {
    if (!lead.querySelector('video')) lead.replaceChildren(makeVideo(creative,showPrototype));
    const player = lead.querySelector('video');
    if (item.id==='tower-bloxx' && player) chapters(player);
    caption.textContent = creative.prototype ?
      (showPrototype ? tr('A1 · 原型錄屏','A1 · Prototype gameplay') : tr('A2 · 完整遊戲錄屏','A2 · Full gameplay recording')) :
      tr('完整示範影片','Full recording');
    if (creative.prototype) {
      versions.hidden=false;
      versionButtons(versions,showPrototype,value=>{
        showPrototype=value;
        const next=makeVideo(creative,value);
        lead.replaceChildren(next);
        renderMedia(item);
        next.play().catch(()=>next.focus());
        if (matchMedia('(max-width: 760px)').matches) next.scrollIntoView({block:'center'});
      });
    }
  } else if (creative || item.id==='bim') {
    const images = creative ? files : ['ifc-viewer.webp'];
    const button = photo(item,images[0],()=>openImage(item,images,0));
    button.setAttribute('aria-label',tr('放大畫面','Enlarge image'));
    lead.replaceChildren(button);
    caption.textContent = creative ? tr('場景全貌','Environment overview') : tr('IFC Viewer 實際介面 · 燈光遮擋檢測','IFC Viewer interface · Light obstruction results');
  } else {
    const img = new Image(); img.src='assets/study-' + item.id + '.svg'; img.alt='';
    lead.replaceChildren(img);
    caption.textContent = tr('概念示意圖','Concept illustration');
  }
  if (!files.length) return;
  const media = byId('case-media');
  byId('case-media-section').hidden=false;
  byId('case-media-caption').textContent = portrait ? tr('手機遊戲截圖','Mobile screenshots') : tr('多角度場景展示','Environment views');
  media.classList.toggle('vertical',portrait);
  media.replaceChildren();
  files.forEach((file,index)=>{
    const button = photo(item,file,()=>openImage(item,files,index));
    const img = button.querySelector('img');
    if (img) img.loading='lazy';
    button.setAttribute('aria-label',tr('放大第 ' + (index+1) + ' 張','Enlarge image ' + (index+1)));
    media.append(button);
  });
}
function renderDetail() {
  const state = new URLSearchParams({lang:language});
  const filter = query.get('filter');
  if (filter && ['game','model','animation','software'].includes(filter)) state.set('filter',filter);
  if (query.get('show')==='all') state.set('show','all');
  document.querySelectorAll('a.home-link').forEach(a=>{
    a.setAttribute('href','index.html?' + (a.classList.contains('brand') ? 'lang='+language : state.toString()+'#work'));
  });
  if (!selected) {
    byId('case-title').textContent = tr('找不到這個項目','Project not found');
    byId('case-description').textContent = tr('請返回作品集選擇項目。','Return to the portfolio to choose a project.');
    document.querySelector('.project-body')?.setAttribute('hidden','');
    document.querySelector('.project-next')?.setAttribute('hidden','');
    return;
  }
  document.title = titleOf(selected) + ' — Simon Li';
  const description = selected.description[language];
  document.querySelector('meta[name="description"]')?.setAttribute('content',description);
  byId('case-title').textContent = titleOf(selected);
  byId('case-description').textContent = description;
  byId('case-category').textContent = categoryOf(selected);
  const tools = 'tools' in selected ? selected.tools : selected.meta;
  byId('case-tools').replaceChildren(...tools.split(' · ').map(tool=>{
    const tag=document.createElement('span'); tag.textContent=tool; return tag;
  }));
  const sections = 'sections' in selected ? selected.sections : creativeSections[selected.id];
  const content = byId('case-sections');
  const nav = byId('section-navigation');
  content.replaceChildren(); nav.replaceChildren();
  sections.forEach((part,index)=>{
    const article = document.createElement('section');
    article.className = 'case-section'; article.id = 'section-' + index;
    const heading = document.createElement('h2'); heading.textContent = part.heading[language];
    const body = document.createElement('p'); body.textContent = part.body[language];
    article.append(heading,body); content.append(article);
    const link = document.createElement('a'); link.href = '#' + article.id;
    link.textContent = String(index+1).padStart(2,'0') + '   ' + part.heading[language]; nav.append(link);
  });
  byId('case-note').textContent = 'tools' in selected ? tr('Feelings Group · AI 實習','Feelings Group · AI internship') :
    selected.solo ? tr('個人開發 · HKCT 2026','Solo development · HKCT 2026') : 'Simon Li / ' + selected.meta;
  renderMedia(selected);
  const next = workList[(workList.indexOf(selected)+1) % workList.length];
  const nextLink=byId('next-project');
  nextLink.setAttribute('href',detailURL(next.id));
  nextLink.replaceChildren(titleOf(next),icon('right'));
}
initLanguage(renderDetail);
