export class WindowManager {
  constructor() {
    this.windows = new Map();
    this.zCounter = 100;
    this.activeWindowId = null;
    this.taskbarItems = document.getElementById('taskbar-items');
    this.desktopArea = document.getElementById('desktop-area');
  }

  create({ id, title, icon, width = 700, height = 500, x, y, content, onOpen }) {
    if (this.windows.has(id)) {
      this.focus(id);
      this.restore(id);
      return;
    }

    const area = this.desktopArea.getBoundingClientRect();
    const wx = x ?? Math.max(40, Math.random() * (area.width - width - 80) + 40);
    const wy = y ?? Math.max(20, Math.random() * (area.height - height - 80) + 20);

    const win = document.createElement('div');
    win.className = 'window';
    win.id = `win-${id}`;
    win.style.cssText = `left:${wx}px;top:${wy}px;width:${width}px;height:${height}px;z-index:${++this.zCounter}`;

    win.innerHTML = `
      <div class="titlebar" data-win="${id}">
        <div class="win-controls">
          <button class="win-btn win-close" title="Close"></button>
          <button class="win-btn win-minimize" title="Minimize"></button>
          <button class="win-btn win-maximize" title="Maximize"></button>
        </div>
        <span class="win-icon">${icon}</span>
        <span class="win-title">${title}</span>
        <span class="win-spacer"></span>
      </div>
      <div class="win-content">${content}</div>
      <div class="win-resize" data-win="${id}"></div>
    `;

    this.desktopArea.appendChild(win);

    this.windows.set(id, {
      el: win, title, icon,
      state: 'normal',
      savedRect: null
    });

    this._bindControls(win, id);
    this._bindDrag(win, id);
    this._bindResize(win, id);
    this._addTaskbarItem(id, icon, title);
    this.focus(id);
    if (onOpen) onOpen(win.querySelector('.win-content'));
  }

  _bindControls(win, id) {
    win.querySelector('.win-close').onclick = () => this.close(id);
    win.querySelector('.win-minimize').onclick = () => this.minimize(id);
    win.querySelector('.win-maximize').onclick = () => this.toggleMaximize(id);
    win.addEventListener('mousedown', () => this.focus(id));
  }

  _bindDrag(win, id) {
    const titlebar = win.querySelector('.titlebar');
    let dragging = false, ox = 0, oy = 0;

    titlebar.addEventListener('mousedown', e => {
      if (e.target.classList.contains('win-btn')) return;
      const data = this.windows.get(id);
      if (data?.state === 'maximized') return;
      dragging = true;
      ox = e.clientX - win.offsetLeft;
      oy = e.clientY - win.offsetTop;
      this.focus(id);
      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      const area = this.desktopArea.getBoundingClientRect();
      const nx = Math.max(0, Math.min(e.clientX - ox, area.width - win.offsetWidth));
      const ny = Math.max(0, Math.min(e.clientY - oy, area.height - 40));
      win.style.left = nx + 'px';
      win.style.top = ny + 'px';
    });

    document.addEventListener('mouseup', () => { dragging = false; });

    // Double-click titlebar to maximize
    titlebar.addEventListener('dblclick', e => {
      if (e.target.classList.contains('win-btn')) return;
      this.toggleMaximize(id);
    });
  }

  _bindResize(win, id) {
    const handle = win.querySelector('.win-resize');
    let resizing = false, sx = 0, sy = 0, sw = 0, sh = 0;

    handle.addEventListener('mousedown', e => {
      const data = this.windows.get(id);
      if (data?.state === 'maximized') return;
      resizing = true;
      sx = e.clientX; sy = e.clientY;
      sw = win.offsetWidth; sh = win.offsetHeight;
      e.stopPropagation();
      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      if (!resizing) return;
      const nw = Math.max(300, sw + (e.clientX - sx));
      const nh = Math.max(200, sh + (e.clientY - sy));
      win.style.width = nw + 'px';
      win.style.height = nh + 'px';
    });

    document.addEventListener('mouseup', () => { resizing = false; });
  }

  focus(id) {
    this.windows.forEach((data, wid) => {
      data.el.classList.toggle('focused', wid === id);
    });
    const data = this.windows.get(id);
    if (data) data.el.style.zIndex = ++this.zCounter;
    this.activeWindowId = id;
    this._updateTopbarApp(id);
  }

  minimize(id) {
    const data = this.windows.get(id);
    if (!data) return;
    data.state = 'minimized';
    data.el.classList.add('minimized');
    const tb = document.querySelector(`.taskbar-item[data-win="${id}"]`);
    if (tb) tb.classList.remove('active');
  }

  restore(id) {
    const data = this.windows.get(id);
    if (!data) return;
    data.el.classList.remove('minimized', 'maximized');
    if (data.savedRect) {
      const r = data.savedRect;
      data.el.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:${++this.zCounter}`;
      data.savedRect = null;
    }
    data.state = 'normal';
    this.focus(id);
    const tb = document.querySelector(`.taskbar-item[data-win="${id}"]`);
    if (tb) tb.classList.add('active');
  }

  toggleMaximize(id) {
    const data = this.windows.get(id);
    if (!data) return;
    if (data.state === 'maximized') {
      this.restore(id);
    } else {
      data.savedRect = {
        left: data.el.offsetLeft, top: data.el.offsetTop,
        width: data.el.offsetWidth, height: data.el.offsetHeight
      };
      data.el.classList.add('maximized');
      data.el.style.zIndex = ++this.zCounter;
      data.state = 'maximized';
    }
  }

  close(id) {
    const data = this.windows.get(id);
    if (!data) return;
    data.el.style.animation = 'windowOpen 150ms reverse both';
    setTimeout(() => {
      data.el.remove();
      this.windows.delete(id);
      this._removeTaskbarItem(id);
    }, 140);
  }

  _addTaskbarItem(id, icon, title) {
    const item = document.createElement('div');
    item.className = 'taskbar-item active';
    item.dataset.win = id;
    item.innerHTML = `<span>${icon}</span><span>${title}</span>`;
    item.addEventListener('click', () => {
      const data = this.windows.get(id);
      if (!data) return;
      if (data.state === 'minimized') this.restore(id);
      else if (this.activeWindowId === id) this.minimize(id);
      else this.focus(id);
    });
    if (this.taskbarItems) this.taskbarItems.appendChild(item);
  }

  _removeTaskbarItem(id) {
    const item = document.querySelector(`.taskbar-item[data-win="${id}"]`);
    if (item) item.remove();
  }

  _updateTopbarApp(id) {
    const el = document.getElementById('topbar-active-app');
    const data = this.windows.get(id);
    if (el && data) el.textContent = data.title;
  }
}
