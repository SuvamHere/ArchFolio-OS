// ─── HELPERS ─────────────────────────────────────────────────────────────────
function ripple(el, e) {
  el.classList.add('ripple-host');
  const r = document.createElement('span');
  r.className = 'ripple';
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX-rect.left-size/2}px;top:${e.clientY-rect.top-size/2}px`;
  el.appendChild(r);
  setTimeout(() => r.remove(), 500);
}

function toast(title, body, icon = '📢') {
  window.showToast?.(title, body, icon);
}

// ─── FILE EXPLORER ────────────────────────────────────────────────────────────
export function createFiles(wm) {
  const projects = window.OS_PROJECTS || [];

  const fileItems = projects.map(p => `
    <div class="file-item" data-name="${p.name}" data-desc="${p.desc}"
         data-url="${p.url||''}" data-tags="${(p.tags||[]).join(',')}" data-icon="${p.icon||'📁'}">
      <span class="file-icon">${p.icon || '📁'}</span>
      <span class="file-name">${p.name}</span>
    </div>`).join('');

  const content = `
    <div class="files-wrap">
      <div class="files-sidebar">
        <div class="sidebar-label">Places</div>
        <div class="sidebar-item active" data-folder="projects"><span class="si-icon">📂</span> Projects</div>
        <div class="sidebar-item" data-folder="about"><span class="si-icon">👤</span> About</div>
        <div class="sidebar-item" data-folder="downloads"><span class="si-icon">⬇️</span> Downloads</div>
        <div class="sidebar-label">Links</div>
        <div class="sidebar-item" id="si-portfolio"><span class="si-icon">🌐</span> Portfolio</div>
        <div class="sidebar-item" id="si-arcade"><span class="si-icon">🕹️</span> MArc Arcade</div>
        <div class="sidebar-item" id="si-github"><span class="si-icon">🐙</span> GitHub</div>
      </div>
      <div class="files-main">
        <div class="files-toolbar">
          <span class="files-path">~/<span id="files-path-label">projects</span></span>
        </div>
        <div class="files-grid" id="files-grid">${fileItems}</div>
        <div class="file-preview" id="file-preview"></div>
      </div>
    </div>`;

  wm.create({
    id: 'files', title: 'Files — Suvam', icon: '📂',
    width: 700, height: 480,
    content,
    onOpen: (el) => {
      const preview = el.querySelector('#file-preview');
      const grid = el.querySelector('#files-grid');
      const pathLabel = el.querySelector('#files-path-label');

      function showRichCard(item) {
        const name = item.dataset.name;
        const desc = item.dataset.desc;
        const url  = item.dataset.url;
        const icon = item.dataset.icon;
        const tags = item.dataset.tags ? item.dataset.tags.split(',').filter(Boolean) : [];
        const tagHtml = tags.map(t => `<span class="frc-tag">${t}</span>`).join('');
        const openBtn = url
          ? `<button class="frc-btn primary" data-url="${url}">↗ Open Site</button>`
          : `<button class="frc-btn ghost" disabled style="cursor:not-allowed;opacity:.5">No URL</button>`;

        preview.classList.add('visible');
        preview.innerHTML = `
          <div class="file-richcard">
            <div class="frc-header">
              <span class="frc-icon">${icon}</span>
              <div>
                <div class="frc-name">${name}</div>
                <div class="frc-type">Project · Suvam Pathak</div>
              </div>
            </div>
            <div class="frc-desc">${desc}</div>
            ${tagHtml ? `<div class="frc-tags">${tagHtml}</div>` : ''}
            <div class="frc-actions">
              ${openBtn}
              <button class="frc-btn ghost" data-terminal="${name}">$ Terminal</button>
            </div>
          </div>`;

        preview.querySelector('[data-url]')?.addEventListener('click', e => {
          ripple(e.currentTarget, e);
          window.openApp?.('browser', url);
        });
        preview.querySelector('[data-terminal]')?.addEventListener('click', e => {
          ripple(e.currentTarget, e);
          window.openApp?.('terminal');
          toast('Terminal', `Opened terminal. Try: cat about`, '🖥️');
        });
      }

      el.querySelectorAll('.file-item').forEach(item => {
        item.addEventListener('click', (e) => {
          ripple(item, e);
          el.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
          item.classList.add('selected');
          showRichCard(item);
        });
        item.addEventListener('dblclick', () => {
          const url = item.dataset.url;
          if (url) { window.openApp?.('browser', url); toast('Browser', `Opening ${item.dataset.name}`, '🌐'); }
          else toast('Info', 'No website for this project yet.', 'ℹ️');
        });
      });

      // Sidebar folders
      el.querySelectorAll('.sidebar-item[data-folder]').forEach(s => {
        s.addEventListener('click', (e) => {
          ripple(s, e);
          el.querySelectorAll('.sidebar-item').forEach(x => x.classList.remove('active'));
          s.classList.add('active');
          const folder = s.dataset.folder;
          pathLabel.textContent = folder;
          preview.classList.remove('visible');
          preview.innerHTML = '';

          if (folder === 'projects') {
            grid.innerHTML = fileItems;
            rebindFileItems();
          } else if (folder === 'about') {
            grid.innerHTML = `
              <div class="file-item" data-name="about.md" data-desc="Bio and info" data-icon="📄">
                <span class="file-icon">📄</span><span class="file-name">about.md</span>
              </div>
              <div class="file-item" data-name="skills.txt" data-desc="Skills list" data-icon="🛠️">
                <span class="file-icon">🛠️</span><span class="file-name">skills.txt</span>
              </div>`;
            rebindFileItems();
          } else if (folder === 'downloads') {
            grid.innerHTML = `<div style="padding:24px;color:var(--text-muted);font-size:12px;font-family:var(--font-mono)">📭 Downloads folder is empty.<br><br>Nothing here yet...</div>`;
          }
        });
      });

      function rebindFileItems() {
        el.querySelectorAll('.file-item').forEach(item => {
          item.addEventListener('click', (e) => {
            ripple(item, e);
            el.querySelectorAll('.file-item').forEach(f => f.classList.remove('selected'));
            item.classList.add('selected');
            showRichCard(item);
          });
        });
      }

      const u = window.OS_USER || {};
      el.querySelector('#si-portfolio')?.addEventListener('click', e => {
        ripple(e.currentTarget, e);
        window.openApp?.('browser', u.portfolioUrl);
        toast('Browser', 'Opening portfolio...', '🌐');
      });
      el.querySelector('#si-arcade')?.addEventListener('click', e => {
        ripple(e.currentTarget, e);
        window.openApp?.('browser', u.arcadeUrl);
        toast('Browser', 'Opening MArc Arcade!', '🕹️');
      });
      el.querySelector('#si-github')?.addEventListener('click', e => {
        ripple(e.currentTarget, e);
        window.open(u.githubUrl, '_blank', 'noopener');
        toast('GitHub', 'Opening in new tab', '🐙');
      });
    }
  });
}

// ─── BROWSER ─────────────────────────────────────────────────────────────────
export function createBrowser(wm, initialUrl) {
  const u = window.OS_USER || {};
  const bookmarks = [
    { label: '🏠 Portfolio', url: u.portfolioUrl || '', desc: 'suvampathak.xyz', icon: '🌐' },
    { label: '🎮 MArc',      url: u.arcadeUrl   || '', desc: 'Mini Arcade Game',  icon: '🕹️' },
    { label: '🐙 GitHub',    url: u.githubUrl   || '', desc: 'github.com/suvamhere', icon: '🐙' },
  ].filter(b => b.url);

  const bmHtml = bookmarks.map(b =>
    `<div class="bm-chip" data-url="${b.url}">${b.label}</div>`).join('');

  const previewCards = bookmarks.map(b => `
    <div class="browser-card" data-url="${b.url}">
      <div class="bc-icon">${b.icon}</div>
      <div class="bc-info">
        <div class="bc-title">${b.label.replace(/^\S+\s/,'')}</div>
        <div class="bc-url">${b.url}</div>
        <div class="bc-desc">${b.desc}</div>
      </div>
      <button class="bc-open" data-url="${b.url}">Open ↗</button>
    </div>`).join('');

  const startUrl = initialUrl || '';

  const content = `
    <div class="browser-wrap">
      <div class="browser-bar">
        <button class="browser-nav-btn" id="b-home" data-tip="Home">⌂</button>
        <input class="browser-url" id="b-url" type="text" value="${startUrl}" placeholder="Enter URL or search..."/>
        <button class="browser-nav-btn b-launch" id="b-go" data-tip="Open in new tab">↗ Open</button>
      </div>
      <div class="browser-bookmarks">${bmHtml}</div>
      <div id="b-viewport" style="flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative;"></div>
    </div>`;

  wm.create({
    id: 'browser', title: 'ArchFolio Browser', icon: '🌐',
    width: 780, height: 520,
    content,
    onOpen: (el) => {
      const urlInput = el.querySelector('#b-url');
      const viewport = el.querySelector('#b-viewport');

      function showHome() {
        urlInput.value = '';
        viewport.innerHTML = `
          <div class="browser-home">
            <div class="bh-logo">🌐</div>
            <div class="bh-title">ArchFolio Browser</div>
            <div class="bh-sub">Most sites block embedding via iframes — use <strong>Open ↗</strong> to visit them in a real tab.</div>
            <div class="browser-cards">${previewCards}</div>
          </div>`;
        viewport.querySelectorAll('.bc-open').forEach(btn => {
          btn.addEventListener('click', e => {
            ripple(btn, e);
            window.open(btn.dataset.url, '_blank', 'noopener');
            toast('Browser', 'Opening in your real browser ↗', '🌐');
          });
        });
      }

      function navigate(url) {
        if (!url || url === '#') { showHome(); return; }
        if (!url.startsWith('http')) url = 'https://' + url;
        urlInput.value = url;

        viewport.innerHTML = '';
        const loading = document.createElement('div');
        loading.className = 'browser-loading';
        loading.innerHTML = `<div class="bl-spinner"></div><div class="bl-text">Connecting to ${url}</div>`;
        viewport.appendChild(loading);

        const frame = document.createElement('iframe');
        frame.className = 'browser-frame';
        frame.style.cssText = 'opacity:0;transition:opacity .3s;';
        frame.src = url;
        viewport.appendChild(frame);

        let done = false;
        frame.onload = () => {
          done = true;
          loading.remove();
          frame.style.opacity = '1';
        };
        setTimeout(() => {
          if (!done) showFallback(url);
        }, 4000);
      }

      function showFallback(url) {
        viewport.innerHTML = `
          <div class="browser-blocked">
            <span class="b-icon">🔒</span>
            <span class="b-code">X-Frame-Options: DENY</span>
            <p>This site blocks embedding. Click below to open it in your real browser.</p>
            <a class="b-open-btn" href="${url}" target="_blank" rel="noopener">Open ${url} ↗</a>
          </div>`;
      }

      el.querySelector('#b-go').addEventListener('click', e => {
        ripple(e.currentTarget, e);
        const url = urlInput.value.trim();
        const full = url.startsWith('http') ? url : 'https://' + url;
        window.open(full, '_blank', 'noopener');
        toast('Browser', 'Opening in new tab ↗', '🌐');
      });

      el.querySelector('#b-home').addEventListener('click', showHome);

      urlInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') navigate(urlInput.value.trim());
      });

      el.querySelectorAll('.bm-chip').forEach(chip => {
        chip.addEventListener('click', e => {
          ripple(chip, e);
          navigate(chip.dataset.url);
        });
      });

      if (startUrl) navigate(startUrl);
      else showHome();
    }
  });
}

// ─── TEXT EDITOR ─────────────────────────────────────────────────────────────
export function createEditor(wm) {
  const u = window.OS_USER || {};
  const lines = [
    `# ${u.name || 'Developer'}`,
    ``,
    `## About`,
    `${u.bio || 'A passionate developer.'}`,
    ``,
    `## Skills`,
    `${(u.skills || []).join(' · ')}`,
    ``,
    `## Projects`,
    ...(window.OS_PROJECTS || []).map(p => `- **${p.name}**: ${p.desc}`),
    ``,
    `## Currently`,
    `${u.currently || 'Building cool stuff.'}`,
    ``,
    `## Contact`,
    `${u.email || ''}`,
  ];

  const colorLine = (line) => {
    if (line.startsWith('# '))  return `<span class="ed-h1">${line}</span>`;
    if (line.startsWith('## ')) return `<span class="ed-h2">${line}</span>`;
    if (line.startsWith('- **')) return line.replace(/\*\*(.*?)\*\*/g, '<span class="ed-key">$1</span>');
    if (line === '') return ' ';
    return `<span class="ed-val">${line}</span>`;
  };

  const gutterHtml = lines.map((_,i) => `${i+1}`).join('\n');
  const codeHtml   = lines.map(colorLine).join('\n');

  const content = `
    <div class="editor-wrap">
      <div class="editor-tabs">
        <div class="editor-tab active" data-tab="about">📄 about.md</div>
        <div class="editor-tab" data-tab="skills">🛠️ skills.txt</div>
      </div>
      <div class="editor-body">
        <div class="editor-gutter" id="ed-gutter">${gutterHtml}</div>
        <div class="editor-code" id="ed-code">${codeHtml}</div>
      </div>
    </div>`;

  wm.create({
    id: 'editor', title: 'Text Editor — about.md', icon: '📝',
    width: 600, height: 480,
    content,
    onOpen: (el) => {
      const skillsContent = (u.skills||[]).map((s,i) => `<span class="ed-val">${i+1}. ${s}</span>`).join('\n');
      const skillsGutter  = (u.skills||[]).map((_,i) => `${i+1}`).join('\n');

      el.querySelectorAll('.editor-tab').forEach(tab => {
        tab.addEventListener('click', e => {
          ripple(tab, e);
          el.querySelectorAll('.editor-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          const t = tab.dataset.tab;
          if (t === 'about') {
            el.querySelector('#ed-gutter').innerHTML = gutterHtml;
            el.querySelector('#ed-code').innerHTML   = codeHtml;
          } else {
            el.querySelector('#ed-gutter').innerHTML = skillsGutter;
            el.querySelector('#ed-code').innerHTML   = `<span class="ed-h2">## Skills — Suvam Pathak</span>\n\n${skillsContent}`;
          }
        });
      });
    }
  });
}

// ─── SETTINGS ────────────────────────────────────────────────────────────────
export function createSettings(wm) {
  const wallpapers = [
    { name: 'Void',   style: 'background:#080C10' },
    { name: 'Arch',   style: 'background:linear-gradient(135deg,#0D1117 0%,#1793D1 100%)' },
    { name: 'Nebula', style: 'background:linear-gradient(135deg,#0a0010 0%,#1793D1 50%,#7c3aed 100%)' },
    { name: 'Forest', style: 'background:linear-gradient(135deg,#0a1a0a 0%,#1a4a1a 100%)' },
    { name: 'Sunset', style: 'background:linear-gradient(135deg,#1a0a00 0%,#D17317 100%)' },
    { name: 'Ocean',  style: 'background:linear-gradient(135deg,#000a1a 0%,#1793D1 100%)' },
    { name: 'Mono',   style: 'background:linear-gradient(135deg,#000 0%,#333 100%)' },
    { name: 'Rose',   style: 'background:linear-gradient(135deg,#1a0010 0%,#D11779 100%)' },
  ];
  const accents = ['#1793D1','#7c3aed','#A6E3A1','#F38BA8','#F9E2AF','#89DCEB','#D17317','#cdd6f4'];

  const wpHtml = wallpapers.map((wp,i) =>
    `<div class="wp-thumb${i===0?' selected':''}" data-idx="${i}" style="${wp.style}" title="${wp.name}" data-tip="${wp.name}"></div>`).join('');
  const accentHtml = accents.map((c,i) =>
    `<div class="accent-swatch${i===0?' selected':''}" data-color="${c}" style="background:${c}" data-tip="${c}"></div>`).join('');

  const u = window.OS_USER || {};

  const content = `
    <div class="settings-wrap">
      <div class="settings-nav">
        <div class="sidebar-label">Settings</div>
        <div class="settings-section active" data-panel="appearance"><span>🎨</span> Appearance</div>
        <div class="settings-section" data-panel="display"><span>🖥️</span> Display</div>
        <div class="settings-section" data-panel="sound"><span>🔊</span> Sound</div>
        <div class="settings-section" data-panel="system"><span>⚙️</span> System</div>
        <div class="settings-section" data-panel="about"><span>ℹ️</span> About</div>
      </div>

      <div class="settings-content">

        <!-- APPEARANCE -->
        <div class="settings-panel active" id="panel-appearance">
          <div class="settings-group">
            <div class="settings-group-title">Wallpaper</div>
            <div class="wallpaper-grid">${wpHtml}</div>
          </div>
          <div class="settings-group">
            <div class="settings-group-title">Accent Color</div>
            <div class="accent-swatches">${accentHtml}</div>
          </div>
          <div class="settings-group">
            <div class="settings-group-title">Interface</div>
            <div class="settings-row">
              <div><div class="settings-label">Animations</div><div class="settings-desc">Smooth window transitions</div></div>
              <div class="toggle on" id="toggle-anim" data-tip="Toggle animations"></div>
            </div>
            <div class="settings-row">
              <div><div class="settings-label">Blur / Glass</div><div class="settings-desc">Glassmorphism backdrop blur</div></div>
              <div class="toggle on" id="toggle-blur" data-tip="Toggle blur"></div>
            </div>
          </div>
        </div>

        <!-- DISPLAY -->
        <div class="settings-panel" id="panel-display">
          <div class="settings-group">
            <div class="settings-group-title">Display</div>
            <div class="settings-row">
              <div><div class="settings-label">Resolution</div><div class="settings-desc" id="s-res"></div></div>
              <span class="cs-badge">Auto</span>
            </div>
            <div class="settings-row">
              <div><div class="settings-label">Refresh Rate</div><div class="settings-desc">60 Hz (simulated)</div></div>
            </div>
            <div class="settings-row">
              <div><div class="settings-label">Brightness</div></div>
              <input type="range" class="tray-slider" min="30" max="100" value="100" id="s-brightness" style="width:120px"/>
            </div>
          </div>
          <div class="settings-group">
            <div class="settings-group-title">Night Mode <span class="cs-badge">Coming Soon</span></div>
            <div class="settings-row">
              <div><div class="settings-label">Auto Night Mode</div><div class="settings-desc">Warmer colors after sunset</div></div>
              <div class="toggle" id="toggle-night"></div>
            </div>
          </div>
        </div>

        <!-- SOUND -->
        <div class="settings-panel" id="panel-sound">
          <div class="settings-group">
            <div class="settings-group-title">Sound <span class="cs-badge">Coming Soon</span></div>
            <div class="settings-row">
              <div><div class="settings-label">System Sounds</div><div class="settings-desc">UI click and notification sounds</div></div>
              <div class="toggle" id="toggle-sound"></div>
            </div>
            <div class="settings-row">
              <div><div class="settings-label">Volume</div></div>
              <input type="range" class="tray-slider" min="0" max="100" value="75" style="width:120px"/>
            </div>
          </div>
          <div style="padding:24px;text-align:center;color:var(--text-muted);font-size:12px;font-family:var(--font-mono)">
            🎵 Open the Music app to control playback.
          </div>
        </div>

        <!-- SYSTEM -->
        <div class="settings-panel" id="panel-system">
          <div class="settings-group">
            <div class="settings-group-title">System</div>
            <div class="settings-row">
              <div><div class="settings-label">Auto Updates</div><div class="settings-desc">pacman -Syu on startup</div></div>
              <div class="toggle on"></div>
            </div>
            <div class="settings-row">
              <div><div class="settings-label">Compositor</div><div class="settings-desc">ArchFolio Compositor v1.0</div></div>
              <span style="font-size:10px;color:var(--ok-green);font-family:var(--font-mono)">● running</span>
            </div>
          </div>
          <div class="settings-group">
            <div class="settings-group-title">Danger Zone</div>
            <div class="settings-row">
              <div><div class="settings-label">Reboot OS</div><div class="settings-desc">Restarts the whole experience</div></div>
              <button class="frc-btn primary" id="s-reboot" style="padding:5px 14px">Reboot</button>
            </div>
          </div>
        </div>

        <!-- ABOUT -->
        <div class="settings-panel" id="panel-about">
          <div class="settings-group">
            <div class="settings-group-title">About ArchFolio OS</div>
            <div class="about-os-grid">
              <span class="aog-key">OS</span><span class="aog-val">ArchFolio Linux</span>
              <span class="aog-key">Version</span><span class="aog-val">1.0.0-horizons</span>
              <span class="aog-key">Kernel</span><span class="aog-val">6.9.3-arch1-1</span>
              <span class="aog-key">Shell</span><span class="aog-val">archfolio-sh</span>
              <span class="aog-key">DE</span><span class="aog-val">ArchFolio GNOME</span>
              <span class="aog-key">Built by</span><span class="aog-val">${u.name||'Suvam'}</span>
              <span class="aog-key">Made for</span><span class="aog-val">Hack Club Horizons</span>
              <span class="aog-key">Stack</span><span class="aog-val">HTML · CSS · JS</span>
            </div>
          </div>
          <div class="settings-group">
            <div class="settings-group-title">Credits</div>
            <div style="font-size:11px;color:var(--text-muted);font-family:var(--font-mono);line-height:2">
              Fonts: JetBrains Mono + Inter<br>
              Icons: Unicode Emoji<br>
              Inspired by: Arch Linux + GNOME<br>
              Color: Catppuccin Mocha palette
            </div>
          </div>
        </div>

      </div><!-- /settings-content -->
    </div>`;

  wm.create({
    id: 'settings', title: 'Settings', icon: '⚙️',
    width: 660, height: 520,
    content,
    onOpen: (el) => {
      const desktop = document.getElementById('desktop');
      document.getElementById('s-res').textContent = `${window.innerWidth}×${window.innerHeight}`;

      // Panel switching
      el.querySelectorAll('.settings-section').forEach(sec => {
        sec.addEventListener('click', e => {
          ripple(sec, e);
          el.querySelectorAll('.settings-section').forEach(s => s.classList.remove('active'));
          el.querySelectorAll('.settings-panel').forEach(p => p.classList.remove('active'));
          sec.classList.add('active');
          el.querySelector(`#panel-${sec.dataset.panel}`)?.classList.add('active');
        });
      });

      // Wallpapers
      el.querySelectorAll('.wp-thumb').forEach(thumb => {
        thumb.addEventListener('click', e => {
          ripple(thumb, e);
          el.querySelectorAll('.wp-thumb').forEach(t => t.classList.remove('selected'));
          thumb.classList.add('selected');
          const wp = wallpapers[+thumb.dataset.idx];
          // Apply to desktop background div
          document.getElementById('desktop-bg').style.cssText = wp.style;
          toast('Settings', `Wallpaper changed to ${wp.name}`, '🎨');
        });
      });

      // Accents
      el.querySelectorAll('.accent-swatch').forEach(sw => {
        sw.addEventListener('click', e => {
          ripple(sw, e);
          el.querySelectorAll('.accent-swatch').forEach(s => s.classList.remove('selected'));
          sw.classList.add('selected');
          const c = sw.dataset.color;
          document.documentElement.style.setProperty('--arch-blue', c);
          document.documentElement.style.setProperty('--arch-blue-glow', c+'55');
          document.documentElement.style.setProperty('--arch-blue-dim', c+'cc');
          document.documentElement.style.setProperty('--arch-blue-subtle', c+'14');
          toast('Settings', `Accent color updated!`, '🎨');
        });
      });

      // Toggles
      el.querySelectorAll('.toggle').forEach(t => {
        t.addEventListener('click', e => {
          ripple(t, e);
          t.classList.toggle('on');
          const on = t.classList.contains('on');
          if (t.id === 'toggle-blur') {
            document.querySelectorAll('.window,.topbar,#login-card').forEach(el => {
              el.style.backdropFilter = on ? 'blur(20px) saturate(180%)' : 'none';
            });
            toast('Settings', `Blur effects ${on?'enabled':'disabled'}`, '⚙️');
          }
          if (t.id === 'toggle-sound' || t.id === 'toggle-night') {
            toast('Coming Soon', 'This feature is coming in a future update!', '🚧');
          }
        });
      });

      // Brightness slider
      el.querySelector('#s-brightness')?.addEventListener('input', e => {
        document.body.style.filter = `brightness(${e.target.value}%)`;
      });

      // Reboot
      el.querySelector('#s-reboot')?.addEventListener('click', e => {
        ripple(e.currentTarget, e);
        toast('System', 'Rebooting ArchFolio OS...', '🔄');
        setTimeout(() => window.location.reload(), 1500);
      });
    }
  });
}

// ─── TASK MANAGER ────────────────────────────────────────────────────────────
export function createTaskManager(wm) {
  const processes = [
    { name: 'archfolio-wm',    cpu: 2.1,  mem: 128,  pid: 1001 },
    { name: 'topbar',          cpu: 0.3,  mem: 48,   pid: 1002 },
    { name: 'terminal',        cpu: 0.1,  mem: 24,   pid: 1003 },
    { name: 'browser',         cpu: 8.4,  mem: 412,  pid: 1004 },
    { name: 'music-daemon',    cpu: 0.8,  mem: 96,   pid: 1005 },
    { name: 'compositor',      cpu: 3.2,  mem: 256,  pid: 1006 },
    { name: 'ai-chat',         cpu: 1.1,  mem: 64,   pid: 1007 },
    { name: 'file-manager',    cpu: 0.4,  mem: 80,   pid: 1008 },
    { name: 'settings-daemon', cpu: 0.2,  mem: 32,   pid: 1009 },
  ];

  const procRows = processes.map(p => `
    <div class="tm-process-row" data-pid="${p.pid}">
      <span class="tm-process-name">${p.name}</span>
      <span>${p.pid}</span>
      <span class="tm-cpu-cell">${p.cpu}%</span>
      <span>${p.mem} MiB</span>
    </div>`).join('');

  const sparkBars = Array(40).fill(0).map(() =>
    `<div class="tm-spark-bar" style="background:var(--arch-blue);height:${Math.random()*60+5}%"></div>`
  ).join('');

  const content = `
    <div class="taskman-wrap">
      <div class="taskman-header">
        <div class="tm-stat">
          <div class="tm-label">CPU Usage</div>
          <div class="tm-value" id="tm-cpu">0%</div>
          <div class="tm-bar-wrap"><div class="tm-bar" id="tm-cpu-bar" style="width:0%"></div></div>
        </div>
        <div class="tm-stat">
          <div class="tm-label">Memory</div>
          <div class="tm-value" id="tm-mem">0%</div>
          <div class="tm-bar-wrap"><div class="tm-bar" id="tm-mem-bar" style="width:0%;background:var(--ok-green)"></div></div>
        </div>
        <div class="tm-stat">
          <div class="tm-label">Processes</div>
          <div class="tm-value">${processes.length}</div>
          <div class="tm-bar-wrap"><div class="tm-bar" style="width:100%;background:var(--info-teal)"></div></div>
        </div>
      </div>
      <div class="tm-chart-area">
        <div class="tm-chart">
          <div class="tm-chart-title">CPU HISTORY</div>
          <div class="tm-sparkline" id="tm-sparkline">${sparkBars}</div>
        </div>
        <div class="tm-process-list">
          <div class="tm-process-header"><span>Process</span><span>PID</span><span>CPU</span><span>Memory</span></div>
          ${procRows}
        </div>
      </div>
    </div>`;

  wm.create({
    id: 'tasks', title: 'Task Manager', icon: '📊',
    width: 560, height: 460,
    content,
    onOpen: (el) => {
      let sparkData = Array(40).fill(0).map(() => Math.random()*40+5);

      function update() {
        const cpu = Math.random()*35+5;
        const mem = Math.random()*15+45;
        el.querySelector('#tm-cpu').textContent = cpu.toFixed(1)+'%';
        el.querySelector('#tm-mem').textContent = mem.toFixed(0)+'%';
        el.querySelector('#tm-cpu-bar').style.width = cpu+'%';
        el.querySelector('#tm-mem-bar').style.width = mem+'%';
        sparkData.shift(); sparkData.push(cpu);
        el.querySelectorAll('.tm-spark-bar').forEach((b,i) => {
          b.style.height = sparkData[i]+'%';
          const pct = sparkData[i]/100;
          b.style.background = pct>.7 ? 'var(--err-red)' : pct>.4 ? 'var(--warn-yellow)' : 'var(--arch-blue)';
        });
        // Jiggle process CPU values
        el.querySelectorAll('.tm-cpu-cell').forEach(cell => {
          const base = parseFloat(cell.textContent);
          cell.textContent = Math.max(0.1, base + (Math.random()-.5)*1.5).toFixed(1)+'%';
        });
      }

      update();
      const iv = setInterval(update, 1200);
      const obs = new MutationObserver(() => {
        if (!document.getElementById('win-tasks')) { clearInterval(iv); obs.disconnect(); }
      });
      obs.observe(document.getElementById('desktop-area'), { childList:true });

      // Click process to "end" it (just toasts)
      el.querySelectorAll('.tm-process-row').forEach(row => {
        row.addEventListener('click', e => {
          ripple(row, e);
          toast('Task Manager', `${row.querySelector('.tm-process-name').textContent} is a system process and cannot be ended.`, '⚠️');
        });
      });
    }
  });
}

// ─── MUSIC PLAYER ────────────────────────────────────────────────────────────
export function createMusic(wm) {
  const playlist = [
    { title: 'Vienna',             artist: 'Billy Joel',   duration: '3:34', emoji: '🎹' },
    { title: 'Spectre',            artist: 'Radiohead',    duration: '4:28', emoji: '👁️' },
    { title: 'Bohemian Rhapsody',  artist: 'Queen',        duration: '5:54', emoji: '👑' },
    { title: 'Digital Love',       artist: 'Daft Punk',    duration: '4:58', emoji: '🤖' },
    { title: 'Midnight City',      artist: 'M83',          duration: '4:03', emoji: '🌆' },
  ];

  const queueHtml = playlist.map((t,i) => `
    <div class="queue-item${i===0?' playing':''}" data-idx="${i}">
      <span class="q-num">${i===0?'▶':i+1}</span>
      <span class="q-info">
        <div class="q-title">${t.title}</div>
        <div class="q-artist">${t.artist}</div>
      </span>
      <span class="q-dur">${t.duration}</span>
    </div>`).join('');

  const content = `
    <div class="music-wrap">
      <div class="music-art" id="music-art">${playlist[0].emoji}</div>
      <div class="music-info">
        <div class="music-title" id="music-title">${playlist[0].title}</div>
        <div class="music-artist" id="music-artist">${playlist[0].artist}</div>
      </div>
      <div class="music-progress-wrap">
        <div class="music-prog-bar" id="music-prog-bar">
          <div class="music-prog-fill" id="music-prog" style="width:0%"></div>
        </div>
        <div class="music-times">
          <span id="music-cur">0:00</span>
          <span id="music-total">${playlist[0].duration}</span>
        </div>
      </div>
      <div class="music-controls">
        <button class="music-btn" id="m-shuffle" data-tip="Shuffle">⇄</button>
        <button class="music-btn" id="m-prev" data-tip="Previous">⏮</button>
        <button class="music-btn play-btn" id="m-play">▶</button>
        <button class="music-btn" id="m-next" data-tip="Next">⏭</button>
        <button class="music-btn" id="m-repeat" data-tip="Repeat">↺</button>
      </div>
      <div class="music-queue">${queueHtml}</div>
    </div>`;

  wm.create({
    id: 'music', title: 'Music', icon: '🎵',
    width: 320, height: 520,
    content,
    onOpen: (el) => {
      let current = 0, playing = false, progress = 0, shuffle = false, repeat = false;
      let iv = null;

      function setTrack(idx) {
        current = idx;
        const t = playlist[idx];
        el.querySelector('#music-title').textContent  = t.title;
        el.querySelector('#music-artist').textContent = t.artist;
        el.querySelector('#music-art').textContent    = t.emoji;
        el.querySelector('#music-total').textContent  = t.duration;
        progress = 0;
        el.querySelector('#music-prog').style.width = '0%';
        el.querySelector('#music-cur').textContent = '0:00';
        el.querySelectorAll('.queue-item').forEach((q,i) => {
          q.classList.toggle('playing', i===idx);
          q.querySelector('.q-num').textContent = i===idx ? '▶' : i+1;
        });
      }

      function togglePlay() {
        playing = !playing;
        el.querySelector('#m-play').textContent = playing ? '⏸' : '▶';
        if (playing) {
          const [min,sec] = playlist[current].duration.split(':').map(Number);
          const totalSec = min*60+sec;
          iv = setInterval(() => {
            progress = Math.min(100, progress + 100/totalSec * 0.5);
            el.querySelector('#music-prog').style.width = progress+'%';
            const elapsed = Math.floor(progress/100*totalSec);
            el.querySelector('#music-cur').textContent = `${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}`;
            if (progress>=100) {
              if (repeat) { progress=0; }
              else {
                const next = shuffle
                  ? Math.floor(Math.random()*playlist.length)
                  : (current+1)%playlist.length;
                setTrack(next);
              }
            }
          }, 500);
          toast('Music', `Now playing: ${playlist[current].title} — ${playlist[current].artist}`, '🎵');
        } else {
          clearInterval(iv);
        }
      }

      el.querySelector('#m-play').addEventListener('click', e => { ripple(e.currentTarget,e); togglePlay(); });
      el.querySelector('#m-prev').addEventListener('click', e => { ripple(e.currentTarget,e); setTrack((current-1+playlist.length)%playlist.length); if(playing){clearInterval(iv);playing=false;togglePlay();} });
      el.querySelector('#m-next').addEventListener('click', e => { ripple(e.currentTarget,e); setTrack((current+1)%playlist.length); if(playing){clearInterval(iv);playing=false;togglePlay();} });
      el.querySelector('#m-shuffle').addEventListener('click', e => {
        ripple(e.currentTarget,e);
        shuffle=!shuffle;
        e.currentTarget.style.color = shuffle ? 'var(--arch-blue)' : '';
        toast('Music', shuffle?'Shuffle on 🔀':'Shuffle off','🎵');
      });
      el.querySelector('#m-repeat').addEventListener('click', e => {
        ripple(e.currentTarget,e);
        repeat=!repeat;
        e.currentTarget.style.color = repeat ? 'var(--arch-blue)' : '';
        toast('Music', repeat?'Repeat on 🔁':'Repeat off','🎵');
      });

      // Click progress bar to seek
      el.querySelector('#music-prog-bar').addEventListener('click', e => {
        const rect = e.currentTarget.getBoundingClientRect();
        progress = ((e.clientX-rect.left)/rect.width)*100;
        el.querySelector('#music-prog').style.width = progress+'%';
      });

      el.querySelectorAll('.queue-item').forEach((q,i) => {
        q.addEventListener('dblclick', e => {
          ripple(q,e);
          setTrack(i);
          if(!playing) togglePlay();
        });
        q.addEventListener('click', e => ripple(q,e));
      });
    }
  });
}

// ─── AI CHAT ─────────────────────────────────────────────────────────────────
export function createChat(wm) {
  const u = window.OS_USER || {};
  const content = `
    <div class="chat-wrap">
      <div class="chat-header">
        <div class="chat-avatar">🤖</div>
        <div>
          <div class="chat-name">Suvam AI</div>
          <div class="chat-status">● online — powered by Claude</div>
        </div>
      </div>
      <div class="chat-messages" id="chat-msgs">
        <div class="chat-msg ai">Hey! I'm an AI version of Suvam. Ask me about my projects, robotics, CAD, what I'm building, or literally anything. 😄</div>
      </div>
      <div class="chat-suggestions" id="chat-sugg">
        <button class="chat-sugg-btn">What are you building?</button>
        <button class="chat-sugg-btn">Tell me about MArc</button>
        <button class="chat-sugg-btn">What's your dream project?</button>
        <button class="chat-sugg-btn">Favourite music?</button>
      </div>
      <div class="chat-input-wrap">
        <textarea class="chat-input" id="chat-input" placeholder="Ask Suvam AI anything..." rows="1"></textarea>
        <button class="chat-send" id="chat-send">➤</button>
      </div>
    </div>`;

  wm.create({
    id: 'chat', title: 'AI Chat — Suvam', icon: '💬',
    width: 420, height: 520,
    content,
    onOpen: (el) => {
      const msgs   = el.querySelector('#chat-msgs');
      const input  = el.querySelector('#chat-input');
      const btn    = el.querySelector('#chat-send');

      function addMsg(text, role) {
        const div = document.createElement('div');
        div.className = `chat-msg ${role}`;
        div.textContent = text;
        msgs.appendChild(div);
        msgs.scrollTop = msgs.scrollHeight;
        return div;
      }

      async function send(text) {
        text = text || input.value.trim();
        if (!text) return;
        input.value = '';
        el.querySelector('#chat-sugg')?.remove();
        addMsg(text, 'user');

        const typing = addMsg('...', 'ai typing');
        try {
          const systemPrompt = `You are an AI version of Suvam Pathak, a teenager from Kathmandu, Nepal.
Speak in first person, casually and friendly. Be genuine and honest.
Key facts about you:
- Bio: "${u.bio}"
- Location: Kathmandu, Nepal
- Skills: ${(u.skills||[]).join(', ')}
- Currently: ${u.currently}
- Projects: ${(window.OS_PROJECTS||[]).map(p=>p.name+': '+p.desc).join(' | ')}
- Favourite music: Vienna by Billy Joel, Spectre by Radiohead, Bohemian Rhapsody by Queen
- You built this entire OS (ArchFolio) from scratch in HTML/CSS/JS for Hack Club Horizons
- You love robotics, CAD, 3D printing, mechanical keyboards
- You're building a drone and a 60% mechanical keyboard from scratch
- You're a dreamer — the bio "teen yearner who hopes for things he can never do but still hopes" means a lot to you
Keep answers to 3-4 sentences max. Be yourself — quirky, honest, enthusiastic about making things.`;

          const res = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              model: 'claude-sonnet-4-6',
              max_tokens: 1000,
              system: systemPrompt,
              messages: [{ role: 'user', content: text }]
            })
          });
          const data = await res.json();
          typing.textContent = data.content?.[0]?.text || "Hmm, brain glitch. Ask again!";
          typing.classList.remove('typing');
        } catch {
          typing.textContent = "Couldn't reach my AI brain right now. Try again in a sec!";
          typing.classList.remove('typing');
        }
        msgs.scrollTop = msgs.scrollHeight;
      }

      btn.addEventListener('click', e => { ripple(btn,e); send(); });
      input.addEventListener('keydown', e => { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send();} });
      el.querySelectorAll('.chat-sugg-btn').forEach(b => {
        b.addEventListener('click', e => { ripple(b,e); send(b.textContent); });
      });
    }
  });
}
