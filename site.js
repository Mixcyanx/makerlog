document.documentElement.classList.add('js');

const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function attachVideoToggle(video) {
  const surface = document.createElement('div');
  surface.className = 'video-surface';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'video-toggle';
  const updateLabel = () => {
    toggle.setAttribute('aria-label', video.paused ? '播放 LIVORO 示範錄影' : '暫停 LIVORO 示範錄影');
  };
  const play = () => video.play().catch(updateLabel);
  toggle.addEventListener('click', () => {
    if (video.paused) play();
    else video.pause();
  });
  for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, updateLabel);
  video.before(surface);
  surface.append(video, toggle);
  updateLabel();
  if (video.hasAttribute('data-launch-video') && !reducedMotion.matches) play();
}

for (const video of document.querySelectorAll('.hero-feature-figure video')) attachVideoToggle(video);
const observer = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!reducedMotion.matches) entry.target.classList.add('arrive');
    observer.unobserve(entry.target);
  }
}, { threshold: 0.15 }) : null;

function renderPreview(preview, project, lazy = false) {
  const image = document.createElement('img');
  image.src = project.image;
  image.alt = project.alt;
  image.width = 1000;
  image.height = 600;
  image.decoding = 'async';
  if (lazy) image.loading = 'lazy';
  preview.replaceChildren(image);
  if (project.video) {
    const video = document.createElement('video');
    video.src = project.video;
    video.poster = project.image;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-label', 'LIVORO 訓練工作站示範錄影');
    preview.replaceChildren(video);
    attachVideoToggle(video);
  }
  preview.classList.toggle('device-preview', Boolean(project.phoneImage));
  if (project.phoneImage) {
    const phone = document.createElement('img');
    phone.className = 'device-phone';
    phone.src = project.phoneImage;
    phone.alt = 'WebTyper 手機介面';
    phone.width = 785;
    phone.height = 1622;
    phone.decoding = 'async';
    if (lazy) phone.loading = 'lazy';
    preview.append(phone);
  }
}

function createCard(project, index) {
  const card = document.createElement('article');
  card.className = 'card';
  card.style.setProperty('--delay', (index % 3) * 55 + 'ms');
  const preview = document.createElement('div');
  preview.className = 'card-preview';
  renderPreview(preview, project, true);
  const body = document.createElement('div');
  body.className = 'card-body';
  const label = document.createElement('p');
  label.className = 'kicker';
  label.textContent = project.label;
  if (project.month) {
    const time = document.createElement('time');
    time.dateTime = project.month;
    time.textContent = ' · ' + project.month;
    label.append(time);
  }
  const title = document.createElement('h3');
  title.textContent = project.title;
  const description = document.createElement('p');
  description.textContent = project.description;
  body.append(label, title, description);
  if (project.tags) {
    const tags = document.createElement('ul');
    tags.className = 'tags';
    for (const tag of project.tags) {
      const item = document.createElement('li');
      item.textContent = tag;
      tags.append(item);
    }
    body.append(tags);
  }
  if (project.availability) {
    const note = document.createElement('p');
    note.className = 'release-note';
    note.textContent = project.availability;
    body.append(note);
  }
  const links = document.createElement('div');
  links.className = 'card-links';
  const link = document.createElement('a');
  link.href = project.url;
  link.textContent = project.url.startsWith('https://') ? '開啟展示 ↗' : '查看詳情 ↗';
  link.setAttribute('aria-label', link.textContent + ' ' + project.title);
  links.append(link);
  if (project.repository) {
    const source = document.createElement('a');
    source.href = project.repository;
    source.textContent = 'GitHub ↗';
    source.setAttribute('aria-label', 'GitHub 原始碼 ' + project.title);
    links.append(source);
  }
  body.append(links);
  card.append(preview, body);
  return {
    card,
    category: project.category,
    text: [project.title, project.label, project.description, project.month, ...(project.tags ?? [])].join(' ').toLowerCase()
  };
}

function setupSpotlight(projects) {
  const controls = document.querySelector('.spotlight-controls');
  const panel = document.querySelector('#spotlight');
  const buttons = projects.map((project, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = project.title;
    button.setAttribute('aria-controls', panel.id);
    button.setAttribute('aria-pressed', String(index === 0));
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      renderPreview(panel.querySelector('.spotlight-preview'), project);
      panel.querySelector('.kicker').textContent = project.label;
      panel.querySelector('h3').textContent = project.title;
      panel.querySelector('.spotlight-copy > p:not(.kicker)').textContent = project.description;
      const tags = project.tags.map((tag) => {
        const item = document.createElement('li');
        item.textContent = tag;
        return item;
      });
      panel.querySelector('.spotlight-meta').replaceChildren(...tags);
      panel.querySelector('.button').href = project.url;
      panel.querySelector('.spotlight-links a:last-child').href = project.repository;
      panel.classList.remove('switch');
      if (!reducedMotion.matches) requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.add('switch')));
    });
    return button;
  });
  controls.replaceChildren(...buttons);
  controls.hidden = false;
}

const grid = document.querySelector('#projects');

async function loadProjects() {
  const response = await fetch('./projects.json', { cache: 'no-cache' });
  if (!response.ok) throw new Error('Projects unavailable');
  const projects = await response.json();
  const filters = document.querySelector('.filters');
  const search = document.querySelector('#project-search');
  const status = document.querySelector('#filter-status');
  const cards = projects.map(createCard);
  let category = 'all';

  function updateResults() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const { card, category: projectCategory, text } of cards) {
      const visible = (category === 'all' || category === projectCategory) && terms.every((term) => text.includes(term));
      card.hidden = !visible;
      if (visible) count += 1;
    }
    status.textContent = count ? '顯示 ' + count + ' 件作品' : '找不到相符的作品';
  }

  grid.replaceChildren(...cards.map(({ card }) => card));
  for (const { card } of cards) observer?.observe(card);
  document.querySelector('#project-links').hidden = true;
  document.querySelector('.work-tools').hidden = false;
  setupSpotlight(projects.slice(0, 3));
  updateResults();
  search.addEventListener('input', updateResults);
  function selectCategory(button) {
    for (const option of filters.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    category = button.dataset.filter;
    updateResults();
  }

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) selectCategory(button);
  });
  for (const pathway of document.querySelectorAll('.pathway')) {
    pathway.addEventListener('click', () => {
      search.value = '';
      selectCategory(filters.querySelector('[data-filter="' + pathway.dataset.category + '"]'));
    });
  }
}

if (grid) {
  loadProjects().catch(() => {
    const message = document.createElement('p');
    message.textContent = location.protocol === 'file:'
      ? '分類需要透過網站伺服器載入。也可以直接開啟各作品頁。'
      : '作品清單暫時無法載入，仍可直接開啟各作品頁。';
    grid.replaceChildren(message);
  });
}

for (const element of document.querySelectorAll('.timeline li, .resume')) observer?.observe(element);
