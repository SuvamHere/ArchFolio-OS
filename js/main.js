import { WindowManager } from './window-manager.js';
import { createTerminal } from './apps/terminal.js';
import { createFiles, createBrowser, createEditor, createSettings, createTaskManager, createMusic, createChat } from './apps/apps.js';

// ─── USER DATA ────────────────────────────────────────────────────────────────
window.OS_USER = {
  name: 'Suvam Pathak',
  username: 'suvam',
  hostname: 'archfolio',
  tagline: 'Teen yearner from Nepal who hopes for things he can never do but still hopes.',
  bio: 'Teen yearner from Nepal who hopes for things he can never do but still hopes he can do it.',
  location: 'Kathmandu, Nepal 🇳🇵',
  email: 'suvam@suvampathak.xyz',
  portfolioUrl: 'https://suvampathak.xyz',
  arcadeUrl:    'https://suvamhere.github.io/MArc/',
  githubUrl:    'https://github.com/suvamhere',
  skills: ['HTML','CSS','JavaScript','Python','CAD/Fusion360','3D Printing','Robotics','Arduino','Electronics'],
  currently: 'Building a 60% mechanical keyboard from scratch + prepping for Hack Club Horizons.',
};

window.OS_PROJECTS = [
  { name: 'suvampathak.xyz', icon:'🌐', desc:'Personal portfolio site — the one you might be looking at right now.', url:'https://suvampathak.xyz', tags:['HTML','CSS','JS'] },
  { name: 'MArc',            icon:'🕹️', desc:'Mini arcade — browser-based game collection built with pure HTML, CSS & JS.', url:'https://suvamhere.github.io/MArc/', tags:['HTML','CSS','JS','Games'] },
  { name: 'Python CLI Tools',icon:'🐍', desc:'A collection of command-line programs and scripts built in Python.', tags:['Python','CLI'] },
  { name: '3D Models',       icon:'🎲', desc:'Chess set, mobile stand, Rubik\'s cube — modeled in CAD and 3D printed in PLA.', tags:['CAD','3D Print','Fusion360'] },
  { name: 'Keychains & CAD', icon:'🔑', desc:'Custom keychains and parts. Currently building a 60% mechanical keyboard from scratch.', tags:['CAD','3D Print','Keyboard'] },
  { name: 'Robo Racecar',    icon:'🏎️', desc:'A fast autonomous racecar bot built for speed and stability on the track.', tags:['Robotics','Arduino','Electronics'] },
  { name: 'Soccer Bot',      icon:'⚽', desc:'Competitive robot designed to play soccer — built for robotics tournaments.', tags:['Robotics','Competition'] },
  { name: 'Sumo Bot',        icon:'🤼', desc:'Heavyweight sumo wrestling robot. Wins by pushing opponents out of the ring.', tags:['Robotics','Competition'] },
  { name: 'Drone (WIP)',     icon:'🚁', desc:'Custom drone under construction — frame, ESCs, flight controller and all.', tags:['Robotics','WIP','Electronics'] },
  { name: 'Line Follower',   icon:'🤖', desc:'A line-following robot using IR sensors and PID control logic.', tags:['Robotics','Arduino','PID'] },
];

// ─── BOOT LINES ───────────────────────────────────────────────────────────────
const BOOT_LINES = [
  { status:'start', msg:'Loading <span class="blue">ArchFolio OS</span> kernel 6.9.3-arch1-1...' },
  { status:'ok',    msg:'Reached target <span class="highlight">Early Boot</span>' },
  { status:'ok',    msg:'Started <span class="highlight">Journal Service</span>' },
  { status:'ok',    msg:'Reached target <span class="highlight">Local File Systems</span>' },
  { status:'ok',    msg:'Started <span class="highlight">udev Kernel Device Manager</span>' },
  { status:'ok',    msg:'Mounted <span class="highlight">/home/suvam</span>' },
  { status:'ok',    msg:'Started <span class="highlight">Network Manager</span>' },
  { status:'ok',    msg:'Started <span class="highlight">Bluetooth Service</span>' },
  { status:'ok',    msg:'Started <span class="highlight">Audio Service (PipeWire)</span>' },
  { status:'start', msg:'Starting <span class="blue">ArchFolio Display Manager</span>...' },
  { status:'ok',    msg:'Started <span class="highlight">Window Compositor</span>' },
  { status:'ok',    msg:'Started <span class="highlight">Input Device Manager</span>' },
  { status:'ok',    msg:'Reached target <span class="highlight">Graphical Interface</span>' },
  { status:'start', msg:'Loading session for <span class="green">suvam</span>...' },
  { status:'ok',    msg:'Started <span class="highlight">GNOME Shell</span>' },
  { status:'ok',    msg:'ArchFolio OS ready. <span class="blue">Welcome back, Suvam.</span>' },
];

// ─── ELEMENTS ─────────────────────────────────────────────────────────────────
const grubScreen  = document.getElementById('grub-screen');
const bootScreen  = document.getElementById('boot-screen');
const loginScreen = document.getElementById('login-screen');
const desktopEl   = document.getElementById('desktop');
let wm;

// ─── MOBILE DETECTION ─────────────────────────────────────────────────────────
function initMobile() {
  const overlay = document.getElementById('mobile-overlay');
  if (!overlay) return;
  const isMobile = window.innerWidth < 768;
  if (isMobile) overlay.classList.add('show');
  document.getElementById('mob-peek')?.addEventListener('click', () => {
    overlay.classList.remove('show');
    document.body.classList.add('mobile-peek');
    // Scale desktop to fit
    const scale = window.innerWidth / 1280;
    document.getElementById('desktop').style.transform = `scale(${scale})`;
    document.getElementById('desktop').style.transformOrigin = 'top left';
    document.getElementById('desktop').style.width = `${100/scale}%`;
    document.getElementById('desktop').style.height = `${100/scale}%`;
  });
}

// ─── GRUB ─────────────────────────────────────────────────────────────────────
function initGrub() {
  initMobile();
  const entries = document.querySelectorAll('.grub-entry');
  let selected = 0, countdown = 5;

  function select(i) {
    entries.forEach((e,j) => e.classList.toggle('selected', j===i));
    selected = i;
  }
  select(0);

  const countEl = document.getElementById('grub-countdown');
  const iv = setInterval(() => {
    countdown--;
    if (countEl) countEl.textContent = `Booting in ${countdown}s...`;
    if (countdown <= 0) { clearInterval(iv); bootEntry(selected); }
  }, 1000);

  document.addEventListener('keydown', function grubKey(e) {
    if (e.key==='ArrowUp')   { select(Math.max(0,selected-1)); e.preventDefault(); }
    if (e.key==='ArrowDown') { select(Math.min(entries.length-1,selected+1)); e.preventDefault(); }
    if (e.key==='Enter')     { clearInterval(iv); document.removeEventListener('keydown',grubKey); bootEntry(selected); }
  });

  entries.forEach((e,i) => e.addEventListener('click', () => { clearInterval(iv); select(i); bootEntry(i); }));
}

function bootEntry(idx) {
  if (idx===2) { showToastGlobal('UEFI','UEFI Firmware not available in ArchFolio OS.','⚠️'); return; }
  if (idx===1) { window.location.reload(); return; }
  grubScreen.classList.add('hidden');
  startBoot();
}

// ─── BOOT ─────────────────────────────────────────────────────────────────────
async function startBoot() {
  bootScreen.classList.add('active');
  const output = document.getElementById('boot-output');
  const bar    = document.getElementById('boot-bar');
  requestAnimationFrame(() => { if (bar) bar.style.width='100%'; });

  for (const {status, msg} of BOOT_LINES) {
    await sleep(55 + Math.random()*75);
    const line = document.createElement('div');
    line.className = 'boot-line';
    line.innerHTML = `<span class="boot-status ${status}"></span><span class="boot-msg">${msg}</span>`;
    output.appendChild(line);
    output.scrollTop = output.scrollHeight;
  }
  await sleep(500);
  bootScreen.classList.remove('active');
  bootScreen.classList.add('hidden');
  showLogin();
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function showLogin() {
  loginScreen.classList.add('active');
  updateLoginClock();
  setInterval(updateLoginClock, 1000);

  const input = document.getElementById('login-password');
  const btn   = document.getElementById('login-btn');

  function attempt() {
    const card = document.getElementById('login-card');
    card.style.animation = 'loginAppear 0.3s reverse both';
    setTimeout(() => {
      loginScreen.classList.add('hidden');
      loginScreen.classList.remove('active');
      startDesktop();
    }, 280);
  }

  btn.addEventListener('click', attempt);
  input?.addEventListener('keydown', e => { if(e.key==='Enter') attempt(); });
  // Focus password on load
  setTimeout(() => input?.focus(), 400);
}

function updateLoginClock() {
  const el = document.getElementById('login-time');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('en-US', {hour:'2-digit', minute:'2-digit'});
}

// ─── DESKTOP ──────────────────────────────────────────────────────────────────
function startDesktop() {
  desktopEl.classList.add('active');
  wm = new WindowManager();

  initTopbar();
  initDesktopIcons();
  initContextMenu();
  initAppLauncher();
  initTrayPopups();
  initKonami();

  window.openApp = (appId, url) => {
    const map = {
      terminal: () => createTerminal(wm),
      files:    () => createFiles(wm),
      browser:  () => createBrowser(wm, url),
      editor:   () => createEditor(wm),
      settings: () => createSettings(wm),
      tasks:    () => createTaskManager(wm),
      music:    () => createMusic(wm),
      chat:     () => createChat(wm),
    };
    map[appId]?.();
  };

  setTimeout(() => showToast('ArchFolio OS', 'Welcome back, Suvam 👋 Double-click icons to open apps.', '🏠'), 900);
  setTimeout(() => showToast('Tip', 'Right-click the desktop for a menu. Try the terminal!', '💡'), 4000);
}

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
function initTopbar() {
  function tick() {
    const el = document.getElementById('topbar-clock');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleString('en-US', {weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
  }
  tick(); setInterval(tick, 1000);
  document.getElementById('topbar-logo')?.addEventListener('click', toggleLauncher);
}

// ─── TRAY POPUPS ─────────────────────────────────────────────────────────────
function initTrayPopups() {
  const topbarRight = document.querySelector('.topbar-right');
  if (!topbarRight) return;

  // Build popup elements
  const volPopup = makePopup('vol-popup');
  const batPopup = makePopup('bat-popup');
  const netPopup = makePopup('net-popup');
  topbarRight.appendChild(volPopup);
  topbarRight.appendChild(batPopup);
  topbarRight.appendChild(netPopup);

  let vol = 75, bat = 87;

  volPopup.innerHTML = `
    <div class="popup-title">🔊 Volume</div>
    <div class="popup-row"><span class="popup-label">Level</span><span class="popup-val" id="vp-val">${vol}%</span></div>
    <input type="range" class="tray-slider" min="0" max="100" value="${vol}" id="vp-slider" style="width:100%"/>
    <div class="popup-row" style="margin-top:8px"><span class="popup-label">Output</span><span class="popup-val">Headphones</span></div>`;

  batPopup.innerHTML = `
    <div class="popup-title">🔋 Battery</div>
    <div class="popup-row"><span class="popup-label">Charge</span><span class="popup-val">${bat}%</span></div>
    <div class="popup-row"><span class="popup-label">Status</span><span class="popup-val" style="color:var(--ok-green)">● Charging</span></div>
    <div class="popup-row"><span class="popup-label">Est. time</span><span class="popup-val">2h 14m</span></div>`;

  netPopup.innerHTML = `
    <div class="popup-title">📶 Network</div>
    <div class="popup-row"><span class="popup-label">Status</span><span class="popup-val" style="color:var(--ok-green)">● Connected</span></div>
    <div class="popup-row"><span class="popup-label">Network</span><span class="popup-val">ArchNet-5G</span></div>
    <div class="popup-row"><span class="popup-label">Signal</span><span class="popup-val">Excellent</span></div>`;

  function makePopup(id) {
    const d = document.createElement('div');
    d.id = id;
    return d;
  }

  function bindTray(trigId, popup) {
    const trig = document.getElementById(trigId);
    if (!trig) return;
    trig.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasOpen = popup.classList.contains('show');
      document.querySelectorAll('#vol-popup,#bat-popup,#net-popup').forEach(p => p.classList.remove('show'));
      if (!wasOpen) popup.classList.add('show');
    });
  }

  bindTray('tray-vol', volPopup);
  bindTray('tray-bat', batPopup);
  bindTray('tray-net', netPopup);

  document.addEventListener('click', () => {
    document.querySelectorAll('#vol-popup,#bat-popup,#net-popup').forEach(p => p.classList.remove('show'));
  });

  // Volume slider live
  setTimeout(() => {
    document.getElementById('vp-slider')?.addEventListener('input', e => {
      vol = e.target.value;
      document.getElementById('vp-val').textContent = vol+'%';
      document.getElementById('vol-label').textContent = vol+'%';
    });
  }, 100);
}

// ─── APP LAUNCHER ─────────────────────────────────────────────────────────────
const APPS = [
  { id:'terminal', icon:'🖥️', name:'Terminal' },
  { id:'files',    icon:'📂', name:'Files' },
  { id:'browser',  icon:'🌐', name:'Browser' },
  { id:'editor',   icon:'📝', name:'About Me' },
  { id:'music',    icon:'🎵', name:'Music' },
  { id:'chat',     icon:'💬', name:'AI Chat' },
  { id:'tasks',    icon:'📊', name:'Tasks' },
  { id:'settings', icon:'⚙️', name:'Settings' },
];

function initAppLauncher() {
  const launcher = document.getElementById('app-launcher');
  const grid     = document.getElementById('launcher-grid');
  const search   = document.getElementById('launcher-search');
  if (!grid) return;

  function render(filter='') {
    const filtered = APPS.filter(a => a.name.toLowerCase().includes(filter.toLowerCase()));
    grid.innerHTML = filtered.map(a => `
      <div class="launcher-app" data-id="${a.id}">
        <span class="app-icon">${a.icon}</span>
        <span class="app-name">${a.name}</span>
      </div>`).join('');
    grid.querySelectorAll('.launcher-app').forEach(el => {
      el.addEventListener('click', e => {
        ripple(el,e);
        window.openApp?.(el.dataset.id);
        hideLauncher();
      });
    });
  }

  render();
  search?.addEventListener('input', e => render(e.target.value));
  document.addEventListener('click', e => {
    if (!launcher?.contains(e.target) && !document.getElementById('topbar-logo')?.contains(e.target))
      hideLauncher();
  });
}

function toggleLauncher() { document.getElementById('app-launcher')?.classList.toggle('visible'); }
function hideLauncher()   { document.getElementById('app-launcher')?.classList.remove('visible'); }

// ─── DESKTOP ICONS ────────────────────────────────────────────────────────────
function initDesktopIcons() {
  const container = document.getElementById('desktop-icons');
  if (!container) return;

  APPS.forEach(def => {
    const el = document.createElement('div');
    el.className = 'desktop-icon';
    el.dataset.id = def.id;
    el.innerHTML = `<div class="icon-img">${def.icon}</div><div class="icon-label">${def.name}</div>`;

    let last = 0;
    el.addEventListener('click', e => {
      document.querySelectorAll('.desktop-icon').forEach(d => d.classList.remove('selected'));
      el.classList.add('selected');
      e.stopPropagation();
      ripple(el,e);
      const now = Date.now();
      if (now - last < 400) window.openApp?.(def.id);
      last = now;
    });
    container.appendChild(el);
  });

  document.getElementById('desktop-area')?.addEventListener('click', () => {
    document.querySelectorAll('.desktop-icon').forEach(d => d.classList.remove('selected'));
  });
}

// ─── CONTEXT MENU ─────────────────────────────────────────────────────────────
function initContextMenu() {
  const menu = document.getElementById('context-menu');
  if (!menu) return;

  document.getElementById('desktop-area')?.addEventListener('contextmenu', e => {
    e.preventDefault();
    menu.style.left = Math.min(e.clientX, window.innerWidth-200)+'px';
    menu.style.top  = Math.min(e.clientY, window.innerHeight-200)+'px';
    menu.classList.add('visible');
  });

  document.addEventListener('click', () => menu.classList.remove('visible'));

  menu.querySelectorAll('.ctx-item[data-action]').forEach(item => {
    item.addEventListener('click', e => {
      ripple(item,e);
      const a = item.dataset.action;
      if (a==='reload') { showToast('System','Restarting ArchFolio OS...','🔄'); setTimeout(()=>location.reload(),1200); }
      else window.openApp?.(a);
    });
  });
}

// ─── KONAMI CODE EASTER EGG ───────────────────────────────────────────────────
function initKonami() {
  const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let pos = 0;
  const hint = document.getElementById('konami-hint');

  document.addEventListener('keydown', e => {
    if (e.key === code[pos]) {
      pos++;
      if (hint && pos > 0) { hint.classList.add('show'); clearTimeout(hint._t); hint._t = setTimeout(()=>hint.classList.remove('show'),2000); }
      if (pos === code.length) {
        pos = 0;
        triggerEasterEgg();
      }
    } else {
      pos = 0;
    }
  });
}

function triggerEasterEgg() {
  // Flash the screen
  const flash = document.createElement('div');
  flash.className = 'easter-egg-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 700);

  showToast('🎮 Easter Egg!', 'You found the Konami Code! Suvam approves. 👾', '🎉');

  // Open terminal and type neofetch
  setTimeout(() => {
    window.openApp?.('terminal');
    setTimeout(() => {
      const input = document.querySelector('#term-input');
      if (input) {
        input.value = 'neofetch';
        input.dispatchEvent(new KeyboardEvent('keydown', { key:'Enter', bubbles:true }));
      }
    }, 400);
  }, 600);
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function showToast(title, body, icon='📢') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<div class="toast-title">${icon} ${title}</div><div class="toast-body">${body}</div>`;
  container.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(()=>t.remove(),200); }, 3800);
}

// exposed globally for apps
window.showToast = showToast;

// global toast for pre-desktop (GRUB UEFI toast) — just console log it, desktop not ready yet
function showToastGlobal(title, body, icon) {
  if (document.getElementById('toast-container')) showToast(title,body,icon);
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function ripple(el, e) {
  el.classList.add('ripple-host');
  const r = document.createElement('span');
  r.className = 'ripple';
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  el.appendChild(r);
  setTimeout(()=>r.remove(), 500);
}
window.ripple = ripple;

function sleep(ms) { return new Promise(r=>setTimeout(r,ms)); }

// ─── INIT ─────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', initGrub);
