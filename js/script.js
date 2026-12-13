/**
 * Portfolio Builder
 * Form-driven developer portfolio generator with live preview.
 * All data is stored locally in the browser (localStorage).
 */
'use strict';

const STORAGE_KEY = 'portfolioBuilderData';

const REPEATABLE_CONFIG = {
  skills: {
    listId: 'skillsList',
    itemLabel: 'Skill',
    emptyHint: 'No skills added yet.',
    empty: () => ({ name: '' }),
    fields: [
      { key: 'name', label: 'Skill', placeholder: 'JavaScript', autocomplete: 'skill' }
    ]
  },
  projects: {
    listId: 'projectsList',
    itemLabel: 'Project',
    emptyHint: 'No projects added yet.',
    empty: () => ({ title: '', description: '', tech: '', link: '' }),
    fields: [
      { key: 'title', label: 'Title', placeholder: 'Task Manager App' },
      { key: 'description', label: 'Description', placeholder: 'What does it do?', textarea: true },
      { key: 'tech', label: 'Tech used', placeholder: 'HTML, CSS, JavaScript' },
      { key: 'link', label: 'Link (GitHub / live demo)', placeholder: 'https://...' }
    ]
  },
  experience: {
    listId: 'experienceList',
    itemLabel: 'Experience',
    emptyHint: 'No experience added yet.',
    empty: () => ({ role: '', company: '', duration: '', description: '' }),
    fields: [
      { key: 'role', label: 'Role', placeholder: 'Frontend Developer' },
      { key: 'company', label: 'Company', placeholder: 'Acme Inc.' },
      { key: 'duration', label: 'Duration', placeholder: 'Jan 2023 - Present' },
      { key: 'description', label: 'Description', placeholder: 'What did you do?', textarea: true }
    ]
  },
  education: {
    listId: 'educationList',
    itemLabel: 'Education',
    emptyHint: 'No education added yet.',
    empty: () => ({ school: '', degree: '', duration: '' }),
    fields: [
      { key: 'school', label: 'School', placeholder: 'University of Example' },
      { key: 'degree', label: 'Degree', placeholder: 'B.Sc. Computer Science' },
      { key: 'duration', label: 'Duration', placeholder: '2019 - 2023' }
    ]
  }
};

const SIMPLE_FIELDS = ['name', 'jobTitle', 'about', 'email', 'phone', 'location', 'github', 'linkedin'];

const JOB_TITLE_SUGGESTIONS = [
  'Frontend Developer', 'Backend Developer', 'Full-Stack Developer', 'Software Engineer',
  'Senior Software Engineer', 'Web Developer', 'Mobile Developer', 'iOS Developer',
  'Android Developer', 'React Developer', 'Node.js Developer', 'Python Developer',
  'Java Developer', 'DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer',
  'Data Engineer', 'Data Scientist', 'Data Analyst', 'Machine Learning Engineer',
  'AI Engineer', 'QA Engineer', 'Test Automation Engineer', 'Game Developer',
  'UI/UX Designer', 'Product Designer', 'Product Manager', 'Technical Lead',
  'Engineering Manager', 'Solutions Architect', 'Systems Administrator', 'Database Administrator',
  'Security Engineer', 'Blockchain Developer', 'Embedded Systems Engineer', 'Freelance Developer'
];

const SKILL_SUGGESTIONS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby', 'Swift', 'Kotlin',
  'HTML', 'CSS', 'Sass', 'Tailwind CSS', 'Bootstrap',
  'React', 'Vue.js', 'Angular', 'Svelte', 'Next.js', 'jQuery',
  'Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot', '.NET',
  'GraphQL', 'REST APIs', 'MongoDB', 'PostgreSQL', 'MySQL', 'SQLite', 'Redis', 'Firebase', 'Supabase',
  'Docker', 'Kubernetes', 'AWS', 'Azure', 'Google Cloud', 'CI/CD', 'Linux', 'Bash',
  'Git', 'Webpack', 'Vite', 'Jest', 'Cypress', 'Figma'
];

const AUTOCOMPLETE_SOURCES = { skill: SKILL_SUGGESTIONS };

const THEMES = [
  { id: 'indigo', name: 'Indigo', from: '#4f46e5', to: '#7c3aed' },
  { id: 'emerald', name: 'Emerald', from: '#059669', to: '#10b981' },
  { id: 'rose', name: 'Rose', from: '#e11d48', to: '#fb7185' },
  { id: 'amber', name: 'Amber', from: '#d97706', to: '#f59e0b' },
  { id: 'ocean', name: 'Ocean', from: '#0284c7', to: '#22d3ee' },
  { id: 'sunset', name: 'Sunset', from: '#ea580c', to: '#ec4899' },
  { id: 'slate', name: 'Slate', from: '#334155', to: '#64748b' },
  { id: 'violet', name: 'Violet', from: '#7c3aed', to: '#d946ef' }
];

const FONT_OPTIONS = [
  { id: 'system', label: 'System Default', family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  { id: 'poppins', label: 'Poppins', family: "'Poppins', sans-serif", googleFont: 'Poppins:wght@400;600;700' },
  { id: 'merriweather', label: 'Merriweather', family: "'Merriweather', serif", googleFont: 'Merriweather:wght@400;700' },
  { id: 'jetbrains', label: 'JetBrains Mono', family: "'JetBrains Mono', monospace", googleFont: 'JetBrains+Mono:wght@400;600' }
];

const SECTION_DEFS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' }
];

const MODE_PALETTES = {
  light: { bg: '#f5f6f8', surface: '#ffffff', border: '#e2e4e9', text: '#1a1d23', textMuted: '#6b7280' },
  dark: { bg: '#14161a', surface: '#1c1f26', border: '#2c303a', text: '#f0f1f3', textMuted: '#9aa0ab' }
};

function defaultState() {
  return {
    name: '', jobTitle: '', about: '',
    email: '', phone: '', location: '', github: '', linkedin: '',
    avatar: null,
    skills: [],
    projects: [],
    experience: [],
    education: [],
    design: {
      theme: 'indigo',
      mode: 'light',
      accentColor: null,
      layout: 'classic',
      font: 'system',
      sectionOrder: SECTION_DEFS.map((s) => s.id)
    }
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const merged = { ...defaultState(), ...parsed };
    merged.design = { ...defaultState().design, ...(parsed.design || {}) };
    return merged;
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not save portfolio data (storage full?)', err);
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return 'https://' + trimmed;
}

function shade(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + Math.round(2.55 * percent));
  const g = clamp(((num >> 8) & 0xff) + Math.round(2.55 * percent));
  const b = clamp((num & 0xff) + Math.round(2.55 * percent));
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

const loadedGoogleFonts = new Set();

function ensureGoogleFontLoaded(font) {
  if (!font.googleFont || loadedGoogleFonts.has(font.id)) return;
  loadedGoogleFonts.add(font.id);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${font.googleFont}&display=swap`;
  document.head.appendChild(link);
}

/* ---------- Simple field binding ---------- */

function bindSimpleFields() {
  document.querySelectorAll('[data-field]').forEach((el) => {
    const key = el.dataset.field;
    el.value = state[key] || '';
    el.addEventListener('input', () => {
      state[key] = el.value;
      saveState();
      renderPreview();
    });
  });
}

/* ---------- Job title autocomplete ---------- */

function bindJobTitleAutocomplete() {
  const wrapper = document.getElementById('jobTitleAutocomplete');
  const input = wrapper.querySelector('[data-field="jobTitle"]');
  const menu = document.getElementById('jobTitleSuggestions');
  let activeIndex = -1;

  function closeMenu() {
    menu.classList.add('hidden');
    menu.innerHTML = '';
    activeIndex = -1;
  }

  function openMenu(matches) {
    menu.innerHTML = matches.map((title, i) => `
      <li class="suggestion-item" role="option" data-value="${escapeHtml(title)}" style="animation-delay:${i * 25}ms">${escapeHtml(title)}</li>
    `).join('');
    menu.classList.remove('hidden');
    activeIndex = -1;
  }

  function showSuggestions() {
    const query = input.value.trim().toLowerCase();
    const matches = (query
      ? JOB_TITLE_SUGGESTIONS.filter((t) => t.toLowerCase().includes(query))
      : JOB_TITLE_SUGGESTIONS
    ).slice(0, 8);

    if (matches.length === 0) { closeMenu(); return; }
    openMenu(matches);
  }

  function selectValue(value) {
    input.value = value;
    state.jobTitle = value;
    saveState();
    renderPreview();
    closeMenu();
  }

  input.addEventListener('input', showSuggestions);
  input.addEventListener('focus', showSuggestions);

  input.addEventListener('keydown', (e) => {
    const items = menu.querySelectorAll('.suggestion-item');
    if (menu.classList.contains('hidden') || items.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      selectValue(items[activeIndex].dataset.value);
      return;
    } else if (e.key === 'Escape') {
      closeMenu();
      return;
    } else {
      return;
    }

    items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  });

  menu.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.suggestion-item');
    if (!item) return;
    e.preventDefault();
    selectValue(item.dataset.value);
  });

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) closeMenu();
  });
}

/* ---------- Repeatable lists ---------- */

function renderRepeatable(key) {
  const config = REPEATABLE_CONFIG[key];
  const container = document.getElementById(config.listId);
  const items = state[key];

  if (items.length === 0) {
    container.innerHTML = `<p class="empty-hint">${config.emptyHint}</p>`;
    return;
  }

  container.innerHTML = items.map((item, index) => {
    const fieldsHtml = config.fields.map((f) => {
      const value = escapeHtml(item[f.key]);
      let tag;
      if (f.autocomplete) {
        tag = `<div class="autocomplete">
          <input type="text" data-list="${key}" data-index="${index}" data-key="${f.key}" data-autocomplete="${f.autocomplete}" placeholder="${escapeHtml(f.placeholder)}" value="${value}" autocomplete="off" />
          <ul class="suggestions-menu hidden"></ul>
        </div>`;
      } else if (f.textarea) {
        tag = `<textarea data-list="${key}" data-index="${index}" data-key="${f.key}" rows="3" placeholder="${escapeHtml(f.placeholder)}">${value}</textarea>`;
      } else {
        tag = `<input type="text" data-list="${key}" data-index="${index}" data-key="${f.key}" placeholder="${escapeHtml(f.placeholder)}" value="${value}" />`;
      }
      return `<label class="field"><span>${escapeHtml(f.label)}</span>${tag}</label>`;
    }).join('');

    return `
      <div class="repeatable-item" style="animation-delay:${index * 80}ms">
        <div class="repeatable-item-header">
          <span class="repeatable-item-label">${escapeHtml(config.itemLabel)} ${index + 1}</span>
          <button type="button" class="btn btn-danger btn-small" data-remove="${key}" data-index="${index}">Remove</button>
        </div>
        ${fieldsHtml}
      </div>`;
  }).join('');
}

function getAutocompleteMatches(source, query) {
  const list = AUTOCOMPLETE_SOURCES[source] || [];
  const q = query.trim().toLowerCase();
  const matches = q ? list.filter((t) => t.toLowerCase().includes(q)) : list;
  return matches.slice(0, 8);
}

function closeListSuggestionMenu(menu) {
  menu.classList.add('hidden');
  menu.innerHTML = '';
  delete menu.dataset.activeIndex;
}

function openListSuggestionMenu(menu, matches) {
  if (matches.length === 0) { closeListSuggestionMenu(menu); return; }
  menu.innerHTML = matches.map((val, i) => `<li class="suggestion-item" data-value="${escapeHtml(val)}" style="animation-delay:${i * 25}ms">${escapeHtml(val)}</li>`).join('');
  menu.classList.remove('hidden');
  menu.dataset.activeIndex = '-1';
}

function applyListSuggestion(input, menu, value) {
  input.value = value;
  if (input.dataset.list) {
    state[input.dataset.list][Number(input.dataset.index)][input.dataset.key] = value;
    saveState();
    renderPreview();
  }
  closeListSuggestionMenu(menu);
}

function bindListAutocomplete() {
  const showMatches = (input) => {
    const menu = input.nextElementSibling;
    if (!menu) return;
    openListSuggestionMenu(menu, getAutocompleteMatches(input.dataset.autocomplete, input.value));
  };

  document.addEventListener('input', (e) => {
    if (e.target.dataset && e.target.dataset.autocomplete) showMatches(e.target);
  });

  document.addEventListener('focus', (e) => {
    if (e.target.dataset && e.target.dataset.autocomplete) showMatches(e.target);
  }, true);

  document.addEventListener('keydown', (e) => {
    const input = e.target;
    if (!input.dataset || !input.dataset.autocomplete) return;
    const menu = input.nextElementSibling;
    if (!menu || menu.classList.contains('hidden')) return;
    const items = menu.querySelectorAll('.suggestion-item');
    if (items.length === 0) return;

    let activeIndex = Number(menu.dataset.activeIndex ?? -1);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      applyListSuggestion(input, menu, items[activeIndex].dataset.value);
      return;
    } else if (e.key === 'Escape') {
      closeListSuggestionMenu(menu);
      return;
    } else {
      return;
    }

    menu.dataset.activeIndex = String(activeIndex);
    items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
    items[activeIndex].scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.suggestions-menu .suggestion-item');
    if (!item) return;
    const menu = item.closest('.suggestions-menu');
    const input = menu.previousElementSibling;
    e.preventDefault();
    applyListSuggestion(input, menu, item.dataset.value);
  });

  document.addEventListener('click', (e) => {
    document.querySelectorAll('.repeatable-list .suggestions-menu:not(.hidden)').forEach((menu) => {
      const wrapper = menu.closest('.autocomplete');
      if (wrapper && !wrapper.contains(e.target)) closeListSuggestionMenu(menu);
    });
  });
}

function renderAllRepeatables() {
  Object.keys(REPEATABLE_CONFIG).forEach(renderRepeatable);
}

function bindRepeatableEvents() {
  document.querySelectorAll('[data-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.add;
      state[key].push(REPEATABLE_CONFIG[key].empty());
      saveState();
      renderRepeatable(key);
      renderPreview();
    });
  });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset.list) return;
    const { list, index, key } = el.dataset;
    state[list][Number(index)][key] = el.value;
    saveState();
    renderPreview();
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-remove]');
    if (!btn) return;
    const key = btn.dataset.remove;
    const itemRef = state[key][Number(btn.dataset.index)];
    const itemEl = btn.closest('.repeatable-item');

    btn.disabled = true;
    itemEl.classList.add('removing');
    itemEl.addEventListener('animationend', () => {
      const currentIndex = state[key].indexOf(itemRef);
      if (currentIndex !== -1) state[key].splice(currentIndex, 1);
      saveState();
      renderRepeatable(key);
      renderPreview();
    }, { once: true });
  });
}

/* ---------- Avatar ---------- */

const AVATAR_MAX_SIZE = 400;

/**
 * Downscale an uploaded image so the data URL stays small enough for localStorage.
 * @param {File} file
 * @param {number} maxSize - longest edge in pixels
 * @returns {Promise<string>} JPEG data URL
 */
function resizeImage(file, maxSize) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Invalid image'));
    };
    image.src = url;
  });
}

function bindAvatar() {
  const input = document.getElementById('profilePicture');
  const uploadLabel = document.querySelector('.avatar-upload');
  const img = document.getElementById('avatarPreview');
  const placeholder = document.getElementById('avatarPlaceholder');
  const removeBtn = document.getElementById('removeAvatarBtn');

  function refresh() {
    if (state.avatar) {
      img.src = state.avatar;
      img.classList.remove('hidden');
      placeholder.classList.add('hidden');
      removeBtn.classList.remove('hidden');
    } else {
      img.classList.add('hidden');
      placeholder.classList.remove('hidden');
      removeBtn.classList.add('hidden');
    }
  }

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    resizeImage(file, AVATAR_MAX_SIZE).then((dataUrl) => {
      state.avatar = dataUrl;
      saveState();
      refresh();
      renderPreview();
    }).catch(() => {
      alert('Could not read this image. Please try another file.');
      input.value = '';
    });
  });

  removeBtn.addEventListener('click', () => {
    state.avatar = null;
    input.value = '';
    saveState();
    refresh();
    renderPreview();
  });

  uploadLabel.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') input.click();
  });

  refresh();
}

/* ---------- Design controls ---------- */

function renderThemeSwatches() {
  const container = document.getElementById('themeSwatches');
  container.innerHTML = THEMES.map((t) => `
    <button type="button" class="theme-swatch${t.id === state.design.theme ? ' active' : ''}"
      data-theme="${t.id}" title="${escapeHtml(t.name)}"
      style="background:linear-gradient(135deg, ${t.from}, ${t.to})"></button>
  `).join('');
}

function renderSectionOrderList() {
  const container = document.getElementById('sectionOrderList');
  const order = state.design.sectionOrder;
  container.innerHTML = order.map((id, index) => {
    const def = SECTION_DEFS.find((s) => s.id === id);
    return `
      <div class="section-order-row">
        <span>${escapeHtml(def ? def.label : id)}</span>
        <div class="section-order-controls">
          <button type="button" data-move="up" data-index="${index}" ${index === 0 ? 'disabled' : ''} aria-label="Move up">▲</button>
          <button type="button" data-move="down" data-index="${index}" ${index === order.length - 1 ? 'disabled' : ''} aria-label="Move down">▼</button>
        </div>
      </div>`;
  }).join('');
}

function syncDesignControlsUI() {
  const d = state.design;

  document.querySelectorAll('#themeSwatches .theme-swatch').forEach((el) => {
    el.classList.toggle('active', el.dataset.theme === d.theme);
  });

  document.querySelectorAll('#modeToggle .segmented-btn').forEach((el) => {
    el.classList.toggle('active', el.dataset.mode === d.mode);
  });

  document.querySelectorAll('#layoutToggle .segmented-btn').forEach((el) => {
    el.classList.toggle('active', el.dataset.layout === d.layout);
  });

  document.getElementById('fontSelect').value = d.font;

  const theme = THEMES.find((t) => t.id === d.theme) || THEMES[0];
  document.getElementById('accentColorPicker').value = d.accentColor || theme.from;
}

function bindDesignControls() {
  renderThemeSwatches();
  renderSectionOrderList();
  syncDesignControlsUI();

  document.getElementById('themeSwatches').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    state.design.theme = btn.dataset.theme;
    state.design.accentColor = null;
    saveState();
    syncDesignControlsUI();
    renderPreview();
  });

  document.getElementById('modeToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    state.design.mode = btn.dataset.mode;
    saveState();
    syncDesignControlsUI();
    renderPreview();
  });

  document.getElementById('layoutToggle').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-layout]');
    if (!btn) return;
    state.design.layout = btn.dataset.layout;
    saveState();
    syncDesignControlsUI();
    renderPreview();
  });

  document.getElementById('accentColorPicker').addEventListener('input', (e) => {
    state.design.accentColor = e.target.value;
    saveState();
    renderPreview();
  });

  document.getElementById('resetAccentBtn').addEventListener('click', () => {
    state.design.accentColor = null;
    saveState();
    syncDesignControlsUI();
    renderPreview();
  });

  document.getElementById('fontSelect').addEventListener('change', (e) => {
    state.design.font = e.target.value;
    saveState();
    renderPreview();
  });

  document.getElementById('sectionOrderList').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-move]');
    if (!btn) return;
    const index = Number(btn.dataset.index);
    const order = state.design.sectionOrder;
    const swapWith = btn.dataset.move === 'up' ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= order.length) return;
    [order[index], order[swapWith]] = [order[swapWith], order[index]];
    saveState();
    renderSectionOrderList();
    renderPreview();
  });
}

function applyPortfolioDesign(el) {
  const d = state.design;
  const theme = THEMES.find((t) => t.id === d.theme) || THEMES[0];
  const accent = d.accentColor || theme.from;
  const accent2 = d.accentColor ? shade(d.accentColor, -18) : theme.to;
  const palette = MODE_PALETTES[d.mode] || MODE_PALETTES.light;
  const font = FONT_OPTIONS.find((f) => f.id === d.font) || FONT_OPTIONS[0];

  el.className = `portfolio layout-${d.layout}`;
  el.style.setProperty('--p-accent', accent);
  el.style.setProperty('--p-accent-2', accent2);
  el.style.setProperty('--p-bg', palette.bg);
  el.style.setProperty('--p-surface', palette.surface);
  el.style.setProperty('--p-border', palette.border);
  el.style.setProperty('--p-text', palette.text);
  el.style.setProperty('--p-text-muted', palette.textMuted);
  el.style.setProperty('--p-font', font.family);

  ensureGoogleFontLoaded(font);
}

/* ---------- Clear all data ---------- */

function bindClearData() {
  document.getElementById('clearDataBtn').addEventListener('click', () => {
    if (!confirm('Clear all portfolio data? This cannot be undone.')) return;
    state = defaultState();
    localStorage.removeItem(STORAGE_KEY);
    document.querySelectorAll('[data-field]').forEach((el) => { el.value = ''; });
    document.getElementById('profilePicture').value = '';
    renderAllRepeatables();
    bindAvatarRefreshOnly();
    renderThemeSwatches();
    renderSectionOrderList();
    syncDesignControlsUI();
    renderPreview();
  });
}

function bindAvatarRefreshOnly() {
  const img = document.getElementById('avatarPreview');
  const placeholder = document.getElementById('avatarPlaceholder');
  const removeBtn = document.getElementById('removeAvatarBtn');
  img.classList.add('hidden');
  placeholder.classList.remove('hidden');
  removeBtn.classList.add('hidden');
}

/* ---------- Live preview render ---------- */

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('') || '?';
}

function buildContactLinks(s) {
  const external = (url, label) =>
    `<a href="${escapeHtml(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const links = [];
  if (s.email) links.push(`<a href="mailto:${escapeHtml(s.email)}">${escapeHtml(s.email)}</a>`);
  if (s.phone) links.push(`<span>${escapeHtml(s.phone)}</span>`);
  if (s.location) links.push(`<span>${escapeHtml(s.location)}</span>`);
  if (s.github) links.push(external(s.github, 'GitHub'));
  if (s.linkedin) links.push(external(s.linkedin, 'LinkedIn'));
  return links;
}

function renderPreview() {
  const s = state;
  const preview = document.getElementById('preview');
  applyPortfolioDesign(preview);

  const filledSkills = s.skills.filter((x) => x.name.trim());
  const filledProjects = s.projects.filter((x) => x.title.trim());
  const filledExperience = s.experience.filter((x) => x.role.trim() || x.company.trim());
  const filledEducation = s.education.filter((x) => x.school.trim() || x.degree.trim());
  const hasContact = s.email || s.phone || s.location || s.github || s.linkedin;

  const hasAnyContent = s.name || s.jobTitle || s.about || filledSkills.length ||
    filledProjects.length || filledExperience.length || filledEducation.length || hasContact;

  if (!hasAnyContent) {
    preview.innerHTML = `<div class="preview-empty">Fill in the form to see your portfolio come to life ✨</div>`;
    return;
  }

  const contactLinks = buildContactLinks(s);

  const avatarHtml = s.avatar
    ? `<img class="avatar-img" src="${escapeHtml(s.avatar)}" alt="${escapeHtml(s.name)}" />`
    : `<div class="avatar-placeholder-lg">${escapeHtml(initials(s.name || '?'))}</div>`;

  const sectionHtml = {
    about: s.about
      ? `<div class="portfolio-section"><h3>About</h3><p>${escapeHtml(s.about).replace(/\n/g, '<br>')}</p></div>`
      : '',

    skills: filledSkills.length
      ? `<div class="portfolio-section"><h3>Skills</h3><div class="skills-tags">${filledSkills.map((sk) => `<span class="skill-tag">${escapeHtml(sk.name)}</span>`).join('')}</div></div>`
      : '',

    projects: filledProjects.length
      ? `<div class="portfolio-section"><h3>Projects</h3>${filledProjects.map((p) => `
          <div class="card">
            <div class="card-title-row">
              <strong>${escapeHtml(p.title)}</strong>
              ${p.link ? `<a href="${escapeHtml(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer">View →</a>` : ''}
            </div>
            ${p.tech ? `<div class="card-meta">${escapeHtml(p.tech)}</div>` : ''}
            ${p.description ? `<p>${escapeHtml(p.description)}</p>` : ''}
          </div>`).join('')}</div>`
      : '',

    experience: filledExperience.length
      ? `<div class="portfolio-section"><h3>Experience</h3>${filledExperience.map((x) => `
          <div class="card">
            <div class="card-title-row">
              <strong>${escapeHtml(x.role)}${x.role && x.company ? ' · ' : ''}${escapeHtml(x.company)}</strong>
              ${x.duration ? `<span class="card-meta">${escapeHtml(x.duration)}</span>` : ''}
            </div>
            ${x.description ? `<p>${escapeHtml(x.description)}</p>` : ''}
          </div>`).join('')}</div>`
      : '',

    education: filledEducation.length
      ? `<div class="portfolio-section"><h3>Education</h3>${filledEducation.map((x) => `
          <div class="card">
            <div class="card-title-row">
              <strong>${escapeHtml(x.school)}${x.school && x.degree ? ' · ' : ''}${escapeHtml(x.degree)}</strong>
              ${x.duration ? `<span class="card-meta">${escapeHtml(x.duration)}</span>` : ''}
            </div>
          </div>`).join('')}</div>`
      : '',

    contact: contactLinks.length
      ? `<div class="portfolio-section"><h3>Contact</h3><div class="portfolio-contact">${contactLinks.join('')}</div></div>`
      : ''
  };

  const orderedIds = s.design.sectionOrder.filter((id) => sectionHtml[id]);

  if (s.design.layout === 'sidebar') {
    const mainSections = orderedIds.filter((id) => id !== 'contact').map((id) => sectionHtml[id]).join('');

    preview.innerHTML = `
      <div class="portfolio-sidebar-layout">
        <aside class="portfolio-sidebar">
          ${avatarHtml}
          <h2>${escapeHtml(s.name) || 'Your Name'}</h2>
          ${s.jobTitle ? `<p class="job-title">${escapeHtml(s.jobTitle)}</p>` : ''}
          ${contactLinks.length ? `<div class="sidebar-contact">${contactLinks.join('')}</div>` : ''}
        </aside>
        <div class="portfolio-main">${mainSections}</div>
      </div>
    `;
  } else {
    const bodySections = orderedIds.map((id) => sectionHtml[id]).join('');
    preview.innerHTML = `
      <div class="portfolio-hero">
        ${avatarHtml}
        <div class="portfolio-hero-text">
          <h2>${escapeHtml(s.name) || 'Your Name'}</h2>
          ${s.jobTitle ? `<p class="job-title">${escapeHtml(s.jobTitle)}</p>` : ''}
        </div>
      </div>
      <div class="portfolio-body">${bodySections}</div>
    `;
  }
}

/* ---------- Init ---------- */

function init() {
  bindSimpleFields();
  bindJobTitleAutocomplete();
  renderAllRepeatables();
  bindRepeatableEvents();
  bindListAutocomplete();
  bindAvatar();
  bindDesignControls();
  bindClearData();
  renderPreview();
}

init();
