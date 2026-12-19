(function(root){
 'use strict';
 const THEME_KEY='savings-plan-theme-v1';
 const VALID_MODES=['auto','light','dark'];
 const COLORS={light:'#f7f4ee',dark:'#24231f'};
 const MEDIA=typeof root.matchMedia==='function'?root.matchMedia('(prefers-color-scheme: dark)'):null;
 const isFinePointer=()=>typeof root.matchMedia!=='function'||root.matchMedia('(pointer: fine)').matches;

 // Layer 2 of iOS PWA anti-zoom lock: block pinch gesturestart/gesturechange
 for(const evt of ['gesturestart','gesturechange']){
  document.addEventListener(evt,event=>event.preventDefault(),{passive:false});
 }

 let themeMode='auto';
 try{
  const saved=localStorage.getItem(THEME_KEY);
  if(VALID_MODES.includes(saved))themeMode=saved;
 }catch{}

 function resolveTheme(mode){
  if(mode==='light'||mode==='dark')return mode;
  return MEDIA&&MEDIA.matches?'dark':'light';
 }

 function applyTheme(mode,persistChoice=false){
  themeMode=VALID_MODES.includes(mode)?mode:'auto';
  const resolved=resolveTheme(themeMode);
  const el=document.documentElement;
  el.dataset.theme=resolved;
  el.dataset.themeMode=themeMode;
  el.style.colorScheme=resolved;
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.setAttribute('content',COLORS[resolved]);
  if(persistChoice){try{localStorage.setItem(THEME_KEY,themeMode);}catch{}}
  for(const btn of document.querySelectorAll('button[data-theme-mode]')){
   btn.setAttribute('aria-pressed',String(btn.dataset.themeMode===themeMode));
  }
 }

 if(MEDIA&&typeof MEDIA.addEventListener==='function'){
  MEDIA.addEventListener('change',()=>{if(themeMode==='auto')applyTheme('auto',false);});
 }

 // PWA install state
 let deferredPrompt=null;
 let installed=false;
 function isStandalone(){
  try{
   return Boolean((typeof root.matchMedia==='function'&&root.matchMedia('(display-mode: standalone)').matches)||root.navigator?.standalone===true);
  }catch{return false;}
 }
 installed=isStandalone();

 function detectPlatform(){
  const ua=root.navigator?.userAgent||'';
  if(/MicroMessenger|FBAN|FBAV|Instagram|Threads|Line\/|Twitter|LinkedInApp/i.test(ua))return 'inApp';
  if(/iPhone|iPad|iPod/i.test(ua))return 'ios';
  if(/Android/i.test(ua))return 'android';
  if(/Macintosh|Mac OS X/i.test(ua))return 'mac';
  return 'desktop';
 }

 const ICONS={
  share:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  plus:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  check:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
  dots:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5.5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="18.5" r="1.8"/></svg>',
  download:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11"/><path d="m8 11 4 4 4-4"/><path d="M5 19h14"/></svg>',
  external:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5"/><path d="M10 14 19 5"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/></svg>',
  copy:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  app:'<svg viewBox="0 0 192 192" width="100%" height="100%" aria-hidden="true"><rect width="192" height="192" rx="44" fill="#f7f4ee"/><rect x="34" y="108" width="24" height="46" rx="12" fill="#d9d3c9"/><rect x="68" y="84" width="24" height="70" rx="12" fill="#b79b8b"/><rect x="102" y="60" width="24" height="94" rx="12" fill="#64745b"/><rect x="136" y="36" width="24" height="118" rx="12" fill="#a95136"/></svg>'
 };

 const PLATFORMS=[
  {id:'ios',label:'iPhone'},
  {id:'android',label:'Android'},
  {id:'mac',label:'Mac'},
  {id:'desktop',label:'電腦'},
  {id:'inApp',label:'App 內'}
 ];

 const STEPS={
  ios:[
   {icon:'share',text:'喺 Safari 底部按 <strong>分享</strong> 圖示'},
   {icon:'plus',text:'向上滑動揀選 <strong>加入主畫面</strong>'},
   {icon:'check',text:'按右上角 <strong>加入</strong>，離線都即開即用'}
  ],
  android:[
   {icon:'dots',text:'喺 Chrome 右上角按 <strong>選單</strong>（⋮）'},
   {icon:'download',text:'揀選 <strong>安裝應用程式</strong> 或加入主畫面'},
   {icon:'check',text:'確認 <strong>安裝</strong>，就會出現在桌面'}
  ],
  mac:[
   {icon:'share',text:'喺 Safari 按右上角 <strong>分享</strong>（或檔案選單）'},
   {icon:'plus',text:'揀選 <strong>加至 Dock</strong>'},
   {icon:'check',text:'確認名稱後按 <strong>加入</strong>，隨時獨立視窗開啟'}
  ],
  desktop:[
   {icon:'download',text:'喺 Chrome / Edge 網址列右側按 <strong>安裝</strong> 圖示'},
   {icon:'plus',text:'喺彈出視窗確認建立獨立應用程式視窗'},
   {icon:'check',text:'之後由桌面或工作列一鍵打開，免搵分頁'}
  ],
  inApp:[
   {icon:'dots',text:'按右上或右下角 <strong>選單</strong> 圖示'},
   {icon:'external',text:'揀選 <strong>在預設瀏覽器開啟</strong>（Safari / Chrome）'},
   {icon:'plus',text:'再用瀏覽器 <strong>加入主畫面</strong> 永久離線保存'}
  ]
 };

 let platform=detectPlatform();
 let lastTrigger=null;
 let toastTimer=null;

 function showToast(message){
  let toast=document.getElementById('app-toast');
  if(!toast){
   toast=document.createElement('div');
   toast.id='app-toast';
   toast.className='app-toast';
   toast.setAttribute('role','status');
   toast.setAttribute('aria-live','polite');
   document.body.appendChild(toast);
  }
  toast.textContent=message;
  toast.hidden=false;
  toast.dataset.open='true';
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{
   toast.dataset.open='false';
   setTimeout(()=>{if(toast.dataset.open==='false')toast.hidden=true;},220);
  },2200);
 }

 function cleanInstallUrl(){
  if(root.location?.protocol==='file:'&&root.PlannerConfig?.publicUrl)return root.PlannerConfig.publicUrl;
  return (root.location?.origin||'')+(root.location?.pathname||'/');
 }

 function renderGuide(){
  const stepsEl=document.getElementById('install-steps');
  const cueEl=document.getElementById('ios-safari-cue');
  const ctaBtn=document.getElementById('native-install-btn');
  const statusPill=document.getElementById('install-status-pill');
  const linkText=document.getElementById('install-link-text');
  const shareBtn=document.getElementById('install-share-btn');
  if(!stepsEl)return;

  for(const btn of document.querySelectorAll('[data-install-platform]')){
   btn.setAttribute('aria-pressed',String(btn.dataset.installPlatform===platform));
  }
  stepsEl.innerHTML=STEPS[platform].map((step,idx)=>(
   `<li class="install-step"><span class="install-step-num">${idx+1}</span><span class="install-step-icon">${ICONS[step.icon]}</span><span class="install-step-text">${step.text}</span></li>`
  )).join('');

  if(cueEl)cueEl.hidden=platform!=='ios'||installed;
  if(statusPill){
   statusPill.hidden=!installed;
  }
  if(ctaBtn){
   ctaBtn.hidden=installed||!deferredPrompt;
  }
  if(linkText)linkText.textContent=cleanInstallUrl();
  if(shareBtn)shareBtn.hidden=!(root.navigator&&typeof root.navigator.share==='function');
 }

 function mountSheet(){
  if(document.getElementById('app-sheet-backdrop'))return;
  const backdrop=document.createElement('div');
  backdrop.id='app-sheet-backdrop';
  backdrop.className='app-sheet-backdrop';
  backdrop.hidden=true;
  backdrop.innerHTML=`
   <section id="app-sheet" class="app-sheet" role="dialog" aria-modal="true" aria-labelledby="app-sheet-title" tabindex="-1">
    <div class="sheet-handle" aria-hidden="true"></div>
    <div class="sheet-head">
     <h2 id="app-sheet-title">外觀與安裝</h2>
     <button type="button" class="sheet-close" id="close-app-sheet" aria-label="關閉外觀與安裝視窗">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
     </button>
    </div>
    <div class="sheet-body">
     <div class="sheet-section">
      <div class="sheet-label">外觀主題</div>
      <div class="theme-segmented" role="group" aria-label="選擇外觀主題">
       <button type="button" data-theme-mode="auto" aria-pressed="true">自動</button>
       <button type="button" data-theme-mode="light" aria-pressed="false">淺色</button>
       <button type="button" data-theme-mode="dark" aria-pressed="false">深色</button>
      </div>
     </div>
     <div class="sheet-section install-section">
      <div class="install-hero">
       <div class="install-app-icon">${ICONS.app}</div>
       <div class="install-hero-meta">
        <div class="install-hero-title">存款目標計算器</div>
        <div class="install-hero-sub">加到主畫面，零上傳離線即開</div>
       </div>
       <span class="install-status-pill" id="install-status-pill" hidden>已安裝</span>
      </div>
      <button type="button" class="action-primary native-install-btn" id="native-install-btn" hidden>立即安裝 App</button>
      <div class="install-platforms" role="group" aria-label="選擇裝置平台">
       ${PLATFORMS.map(p=>`<button type="button" data-install-platform="${p.id}" aria-pressed="false">${p.label}</button>`).join('')}
      </div>
      <ol class="install-steps" id="install-steps"></ol>
      <div class="ios-safari-cue" id="ios-safari-cue" hidden>
       <span>Safari 分享掣喺呢度下方</span>
       <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v15"/><path d="m7 14 5 5 5-5"/></svg>
      </div>
      <div class="sheet-link-actions">
       <button type="button" class="copy-link-row" id="copy-install-link" aria-label="複製安裝連結">
        <span class="copy-link-text" id="install-link-text"></span>
        <span class="copy-link-icon">${ICONS.copy}</span>
       </button>
       <button type="button" class="action-secondary install-share-btn" id="install-share-btn" hidden>分享</button>
      </div>
     </div>
    </div>
   </section>`;
  document.body.appendChild(backdrop);

  backdrop.addEventListener('click',event=>{
   if(event.target===backdrop)closeSheet();
  });
  document.getElementById('close-app-sheet').addEventListener('click',closeSheet);
  backdrop.addEventListener('click',event=>{
   const themeBtn=event.target.closest('button[data-theme-mode]');
   if(themeBtn){applyTheme(themeBtn.dataset.themeMode,true);return;}
   const platBtn=event.target.closest('[data-install-platform]');
   if(platBtn){platform=platBtn.dataset.installPlatform;renderGuide();return;}
  });
  document.getElementById('native-install-btn').addEventListener('click',async()=>{
   if(!deferredPrompt)return;
   const btn=document.getElementById('native-install-btn');
   btn.setAttribute('aria-busy','true');
   try{
    deferredPrompt.prompt();
    const choice=await deferredPrompt.userChoice;
    deferredPrompt=null;
    if(choice&&choice.outcome==='accepted'){installed=true;showToast('已加入主畫面');}
   }catch{}finally{btn.removeAttribute('aria-busy');renderGuide();}
  });
  document.getElementById('copy-install-link').addEventListener('click',async()=>{
   const url=cleanInstallUrl();
   try{
    await root.navigator.clipboard.writeText(url);
    showToast('已複製連結');
   }catch{
    const el=document.getElementById('install-link-text');
    if(el&&root.getSelection&&document.createRange){
     const range=document.createRange();range.selectNodeContents(el);
     const sel=root.getSelection();sel.removeAllRanges();sel.addRange(range);
    }
    showToast('請長按或 Ctrl/⌘+C 複製');
   }
  });
  document.getElementById('install-share-btn').addEventListener('click',async()=>{
   try{
    await root.navigator.share({title:'存款目標計算器',text:'每月要儲幾多？本機離線計算，零上傳。',url:cleanInstallUrl()});
   }catch{}
  });
 }

 function openSheet(trigger,focusSection){
  mountSheet();
  lastTrigger=trigger||document.activeElement;
  applyTheme(themeMode,false);
  renderGuide();
  const backdrop=document.getElementById('app-sheet-backdrop');
  backdrop.hidden=false;
  document.body.classList.add('sheet-open');
  requestAnimationFrame(()=>{backdrop.dataset.open='true';});
  const target=focusSection==='install'?document.querySelector('.install-section'):document.getElementById('app-sheet');
  if(target&&focusSection==='install'&&typeof target.scrollIntoView==='function'){
   setTimeout(()=>target.scrollIntoView({block:'nearest',behavior:'auto'}),40);
  }
  const sheet=document.getElementById('app-sheet');
  if(sheet)sheet.focus({preventScroll:true});
 }

 function closeSheet(){
  const backdrop=document.getElementById('app-sheet-backdrop');
  if(!backdrop||backdrop.hidden)return;
  backdrop.dataset.open='false';
  document.body.classList.remove('sheet-open');
  const finish=()=>{if(backdrop.dataset.open==='false')backdrop.hidden=true;};
  const reduced=MEDIA&&typeof root.matchMedia==='function'&&root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced)finish();else setTimeout(finish,220);
  if(lastTrigger&&typeof lastTrigger.focus==='function')lastTrigger.focus({preventScroll:true});
 }

 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'){
   const backdrop=document.getElementById('app-sheet-backdrop');
   if(backdrop&&!backdrop.hidden)closeSheet();
  }
 });

 document.addEventListener('click',event=>{
  const trigger=event.target.closest('[data-open-sheet]');
  if(trigger){openSheet(trigger,trigger.dataset.openSheet);return;}
 });

 root.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  deferredPrompt=event;
  renderGuide();
 });
 root.addEventListener('appinstalled',()=>{
  deferredPrompt=null;
  installed=true;
  renderGuide();
  showToast('已安裝到主畫面');
 });

 applyTheme(themeMode,false);
 root.PlannerPWA={applyTheme,openSheet,closeSheet,showToast,detectPlatform,isStandalone,isFinePointer};
})(typeof window==='undefined'?globalThis:window);
