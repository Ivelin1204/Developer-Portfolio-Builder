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

function defaultState() {
  return {
    name: '', jobTitle: '', about: '',
    email: '', phone: '', location: '', github: '', linkedin: '',
    avatar: null,
    skills: [],
    projects: [],
    experience: [],
    education: []
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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
    const reader = new FileReader();
    reader.onload = () => {
      state.avatar = reader.result;
      saveState();
      refresh();
      renderPreview();
    };
    reader.readAsDataURL(file);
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

function renderPreview() {
  const s = state;
  const preview = document.getElementById('preview');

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

  const avatarHtml = s.avatar
    ? `<img class="avatar-img" src="${s.avatar}" alt="${escapeHtml(s.name)}" />`
    : `<div class="avatar-placeholder-lg">${escapeHtml(initials(s.name || '?'))}</div>`;

  const aboutHtml = s.about
    ? `<div class="portfolio-section"><h3>About</h3><p>${escapeHtml(s.about).replace(/\n/g, '<br>')}</p></div>`
    : '';

  const skillsHtml = filledSkills.length
    ? `<div class="portfolio-section"><h3>Skills</h3><div class="skills-tags">${filledSkills.map((sk) => `<span class="skill-tag">${escapeHtml(sk.name)}</span>`).join('')}</div></div>`
    : '';

  const projectsHtml = filledProjects.length
    ? `<div class="portfolio-section"><h3>Projects</h3>${filledProjects.map((p) => `
        <div class="card">
          <div class="card-title-row">
            <strong>${escapeHtml(p.title)}</strong>
            ${p.link ? `<a href="${escapeHtml(safeUrl(p.link))}" target="_blank" rel="noopener noreferrer">View →</a>` : ''}
          </div>
          ${p.tech ? `<div class="card-meta">${escapeHtml(p.tech)}</div>` : ''}
          ${p.description ? `<p>${escapeHtml(p.description)}</p>` : ''}
        </div>`).join('')}</div>`
    : '';

  const experienceHtml = filledExperience.length
    ? `<div class="portfolio-section"><h3>Experience</h3>${filledExperience.map((x) => `
        <div class="card">
          <div class="card-title-row">
            <strong>${escapeHtml(x.role)}${x.role && x.company ? ' · ' : ''}${escapeHtml(x.company)}</strong>
            ${x.duration ? `<span class="card-meta">${escapeHtml(x.duration)}</span>` : ''}
          </div>
          ${x.description ? `<p>${escapeHtml(x.description)}</p>` : ''}
        </div>`).join('')}</div>`
    : '';

  const educationHtml = filledEducation.length
    ? `<div class="portfolio-section"><h3>Education</h3>${filledEducation.map((x) => `
        <div class="card">
          <div class="card-title-row">
            <strong>${escapeHtml(x.school)}${x.school && x.degree ? ' · ' : ''}${escapeHtml(x.degree)}</strong>
            ${x.duration ? `<span class="card-meta">${escapeHtml(x.duration)}</span>` : ''}
          </div>
        </div>`).join('')}</div>`
    : '';

  const contactParts = [];
  if (s.email) contactParts.push(`<a href="mailto:${escapeHtml(s.email)}">${escapeHtml(s.email)}</a>`);
  if (s.phone) contactParts.push(`<span>${escapeHtml(s.phone)}</span>`);
  if (s.location) contactParts.push(`<span>${escapeHtml(s.location)}</span>`);
  if (s.github) contactParts.push(`<a href="${escapeHtml(safeUrl(s.github))}" target="_blank" rel="noopener noreferrer">GitHub</a>`);
  if (s.linkedin) contactParts.push(`<a href="${escapeHtml(safeUrl(s.linkedin))}" target="_blank" rel="noopener noreferrer">LinkedIn</a>`);
  const contactHtml = contactParts.length
    ? `<div class="portfolio-section"><h3>Contact</h3><div class="portfolio-contact">${contactParts.join('')}</div></div>`
    : '';

  preview.innerHTML = `
    <div class="portfolio-hero">
      ${avatarHtml}
      <div class="portfolio-hero-text">
        <h2>${escapeHtml(s.name) || 'Your Name'}</h2>
        ${s.jobTitle ? `<p class="job-title">${escapeHtml(s.jobTitle)}</p>` : ''}
      </div>
    </div>
    <div class="portfolio-body">
      ${aboutHtml}${skillsHtml}${projectsHtml}${experienceHtml}${educationHtml}${contactHtml}
    </div>
  `;
}

/* ---------- Init ---------- */

function init() {
  bindSimpleFields();
  bindJobTitleAutocomplete();
  renderAllRepeatables();
  bindRepeatableEvents();
  bindListAutocomplete();
  bindAvatar();
  bindClearData();
  renderPreview();
}

init();
