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

const grid = document.querySelector('#projects');

async function loadProjects() {
  const response = await fetch('./projects.json');
  if (!response.ok) throw new Error('Projects unavailable');
  const projects = await response.json();
  const filters = document.querySelector('.filters');
  const status = document.querySelector('#filter-status');
  const cards = projects.map((project) => {
    const card = document.createElement('article');
    card.className = 'card';
    const image = document.createElement('img');
    image.src = project.image;
    image.alt = project.alt;
    image.width = 800;
    image.height = 400;
    const body = document.createElement('div');
    body.className = 'card-body';
    const label = document.createElement('p');
    label.className = 'kicker';
    label.textContent = project.label;
    const title = document.createElement('h3');
    title.textContent = project.title;
    const description = document.createElement('p');
    description.textContent = project.description;
    const link = document.createElement('a');
    link.href = project.url;
    link.textContent = '查看詳情 ↗';
    link.setAttribute('aria-label', '查看「' + project.title + '」詳情');
    body.append(label, title, description, link);
    card.append(image, body);
    return { card, category: project.category };
  });
  grid.replaceChildren(...cards.map(({ card }) => card));
  document.querySelector('#project-links').hidden = true;
  filters.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    for (const element of filters.querySelectorAll('button')) {
      element.setAttribute('aria-pressed', String(element === button));
    }
    const selected = button.dataset.filter;
    let count = 0;
    for (const { card, category } of cards) {
      card.hidden = selected !== 'all' && selected !== category;
      if (!card.hidden) count += 1;
    }
    status.textContent = '顯示 ' + count + ' 件作品';
  });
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

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.15 });
  for (const element of document.querySelectorAll('.timeline li, .resume')) observer.observe(element);
}
