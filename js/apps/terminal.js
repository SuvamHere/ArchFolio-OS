export function createTerminal(wm) {
  const content = `
    <div class="terminal-wrap">
      <div class="terminal-output" id="term-output"></div>
      <div class="terminal-input-row">
        <span class="t-input-prompt">user@archfolio:~$</span>
        <input class="t-input" id="term-input" type="text" autocomplete="off" spellcheck="false" autofocus />
      </div>
    </div>`;

  wm.create({
    id: 'terminal', title: 'Terminal', icon: '🖥️',
    width: 680, height: 440,
    content,
    onOpen: (el) => initTerminal(el, wm)
  });
}

function initTerminal(el, wm) {
  const output = el.querySelector('#term-output');
  const input = el.querySelector('#term-input');
  let history = [], histIndex = -1;

  const PROMPT = '<span class="t-prompt">user@archfolio:~$</span>';

  const ARCH_ASCII = `
                  -\`
                 .o+\`
                \`ooo/
               \`+oooo:
              \`+oooooo:
              -+oooooo+:
            \`/:-:++oooo+:
           \`/++++/+++++++:
          \`/++++++++++++++:
         \`/+++ooooooooooooo/\`
        ./ooosssso++osssssso+\`
       .oossssso-\`\`\`/ossssss+\`
      -osssssso.      :ssssssso.
     :osssssss/        osssso+++.
    /ossssssss/        +ssssooo/-
  \`/ossssso+/:-        -:/+osssso+-
 \`+sso+:-\`                 \`.-/+oso:
\`++:.                           \`-/+/
.\`                                 \`/`.trim();

  const commands = {
    help: () => print(`
<span class="t-out info">ArchFolio OS — Available Commands</span>
<span class="t-out">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>
<span class="t-out accent">neofetch</span>    <span class="t-out">→ system info & stats</span>
<span class="t-out accent">whoami</span>      <span class="t-out">→ about the user</span>
<span class="t-out accent">ls</span>          <span class="t-out">→ list projects</span>
<span class="t-out accent">cat about</span>   <span class="t-out">→ read about.md</span>
<span class="t-out accent">open [app]</span>  <span class="t-out">→ open an app (files, browser, settings, music, chat, tasks)</span>
<span class="t-out accent">echo [text]</span> <span class="t-out">→ print text</span>
<span class="t-out accent">date</span>        <span class="t-out">→ current date & time</span>
<span class="t-out accent">clear</span>       <span class="t-out">→ clear terminal</span>
<span class="t-out accent">exit</span>        <span class="t-out">→ close terminal</span>`, true),

    neofetch: () => {
      const info = window.OS_USER || {};
      const colors = ['#F38BA8','#A6E3A1','#F9E2AF','#89B4FA','#CBA6F7','#89DCEB','#F5C2E7','#CDD6F4'];
      const swatches = colors.map(c => `<span class="neofetch-swatch" style="background:${c}"></span>`).join('');
      const rows = [
        ['OS', 'ArchFolio Linux x86_64'],
        ['Host', `${info.name || 'User'}'s Machine`],
        ['Kernel', '6.9.3-arch1-1'],
        ['Uptime', getUptime()],
        ['Shell', 'archfolio-sh 1.0.0'],
        ['Resolution', `${window.innerWidth}x${window.innerHeight}`],
        ['DE', 'ArchFolio GNOME'],
        ['WM', 'ArchFolio WM'],
        ['Theme', 'Catppuccin-Mocha [GTK3]'],
        ['Terminal', 'archfolio-term'],
        ['CPU', 'AMD Ryzen 9 (simulated)'],
        ['Memory', '16384MiB / 32768MiB'],
      ];
      const infoHtml = rows.map(([k,v]) =>
        `<div class="neofetch-row"><span class="neofetch-key">${k}</span>: <span class="neofetch-val">${v}</span></div>`
      ).join('') + `<div class="neofetch-colors">${swatches}</div>`;

      const el = document.createElement('div');
      el.className = 'neofetch-block';
      el.innerHTML = `
        <pre class="neofetch-art">${ARCH_ASCII}</pre>
        <div class="neofetch-info">${infoHtml}</div>`;
      output.appendChild(el);
      scrollBottom();
    },

    whoami: () => {
      const u = window.OS_USER || {};
      print(`<span class="t-out accent">${u.name || 'User'}</span>
<span class="t-out">${u.tagline || 'A developer who builds cool things.'}</span>
<span class="t-out">Location: ${u.location || 'Earth'}</span>
<span class="t-out">Contact:  ${u.email || 'hello@example.com'}</span>`, true);
    },

    ls: () => {
      const projects = window.OS_PROJECTS || [];
      print(`<span class="t-out info">~/projects</span>
<span class="t-out">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>`, true);
      projects.forEach((p, i) => {
        appendRaw(`<div class="terminal-line"><span class="t-out accent">📁 ${p.name}</span></div>`);
        appendRaw(`<div class="terminal-line"><span class="t-out" style="padding-left:20px">${p.desc}</span></div>`);
      });
      scrollBottom();
    },

    'cat about': () => {
      const u = window.OS_USER || {};
      print(`<span class="t-out info"># about.md</span>
<span class="t-out">━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</span>
<span class="t-out">${u.bio || 'A passionate developer.'}</span>

<span class="t-out accent">## Skills</span>
<span class="t-out">${(u.skills || ['HTML','CSS','JavaScript']).join(' · ')}</span>

<span class="t-out accent">## Currently</span>
<span class="t-out">${u.currently || 'Building cool stuff.'}</span>`, true);
    },

    date: () => {
      print(`<span class="t-out">${new Date().toLocaleString('en-US', {weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})}</span>`, true);
    },

    clear: () => { output.innerHTML = ''; },

    exit: () => wm.close('terminal'),
  };

  function print(html, withPrompt = false) {
    const div = document.createElement('div');
    div.innerHTML = html;
    output.appendChild(div);
    scrollBottom();
  }

  function appendRaw(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    output.appendChild(div);
  }

  function scrollBottom() {
    output.scrollTop = output.scrollHeight;
  }

  function getUptime() {
    const s = Math.floor(performance.now() / 1000);
    const m = Math.floor(s / 60);
    const h = Math.floor(m / 60);
    return h > 0 ? `${h}h ${m % 60}m` : `${m}m ${s % 60}s`;
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    // Echo input
    const lineEl = document.createElement('div');
    lineEl.className = 'terminal-line';
    lineEl.innerHTML = `${PROMPT} <span class="t-cmd">${raw}</span>`;
    output.appendChild(lineEl);

    // Run
    if (commands[cmd]) {
      commands[cmd]();
    } else if (cmd.startsWith('echo ')) {
      print(`<span class="t-out">${raw.slice(5)}</span>`);
    } else if (cmd.startsWith('open ')) {
      const app = cmd.slice(5).trim();
      handleOpen(app);
    } else if (cmd.startsWith('cat ')) {
      const f = cmd.slice(4).trim();
      if (f === 'about' || f === 'about.md') {
        commands['cat about']();
      } else {
        print(`<span class="t-out err">cat: ${f}: No such file or directory</span>`);
      }
    } else {
      print(`<span class="t-out err">bash: ${cmd}: command not found</span>
<span class="t-out">Type <span class="accent">help</span> to see available commands.</span>`);
    }
    scrollBottom();
  }

  function handleOpen(app) {
    const map = {
      files: () => window.openApp?.('files'),
      browser: () => window.openApp?.('browser'),
      settings: () => window.openApp?.('settings'),
      music: () => window.openApp?.('music'),
      chat: () => window.openApp?.('chat'),
      tasks: () => window.openApp?.('tasks'),
      terminal: () => print(`<span class="t-out warn">Terminal is already open.</span>`),
    };
    if (map[app]) {
      map[app]();
      print(`<span class="t-out ok">Opening ${app}...</span>`);
    } else {
      print(`<span class="t-out err">open: ${app}: application not found</span>
<span class="t-out">Available: ${Object.keys(map).join(', ')}</span>`);
    }
  }

  // Input handling
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const val = input.value;
      history.unshift(val);
      histIndex = -1;
      input.value = '';
      runCommand(val);
    } else if (e.key === 'ArrowUp') {
      histIndex = Math.min(histIndex + 1, history.length - 1);
      input.value = history[histIndex] || '';
      e.preventDefault();
    } else if (e.key === 'ArrowDown') {
      histIndex = Math.max(histIndex - 1, -1);
      input.value = history[histIndex] || '';
      e.preventDefault();
    } else if (e.key === 'l' && e.ctrlKey) {
      commands.clear();
      e.preventDefault();
    }
  });

  // Welcome message
  print(`<span class="t-out info">ArchFolio OS — Terminal v1.0.0</span>
<span class="t-out">Type <span class="t-out accent">help</span> for available commands, or <span class="t-out accent">neofetch</span> to start.</span>
`, true);
  input.focus();
}
