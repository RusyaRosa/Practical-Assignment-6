const INITIAL_ITEMS = [
  { id: 1, title: 'Screen States Engine', tag: 'JS', meta: '4 стани' },
  { id: 2, title: 'Primitive Tokens', tag: 'CSS', meta: 'Шкали' },
  { id: 3, title: 'Semantic Theme Map', tag: 'UI', meta: 'Light / Dark' },
  { id: 4, title: 'Accessible Controls', tag: 'A11y', meta: 'ARIA & Focus' },
];

let items = [...INITIAL_ITEMS];
let activeState = 'content';
let loadingTimerId = null;

const stateBlocks = document.querySelectorAll('[data-state]');
const stateButtons = document.querySelectorAll('[data-state-btn]');
const cardsGrid = document.getElementById('cardsGrid');
const searchInput = document.getElementById('searchInput');
const emptyReason = document.getElementById('emptyReason');

const refreshBtn = document.getElementById('refreshBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const resetEmptyBtn = document.getElementById('resetEmptyBtn');
const retryBtn = document.getElementById('retryBtn');

const themeToggleBtn = document.getElementById('themeToggleBtn');
const viewTabs = document.querySelectorAll('[data-view-tab]');
const viewCatalog = document.getElementById('view-catalog');
const viewUikit = document.getElementById('view-uikit');

const demoButtons = document.querySelectorAll('[data-demo-btn]');
const demoBtnFeedback = document.getElementById('demoBtnFeedback');

const demoForm = document.getElementById('demoForm');
const demoEmail = document.getElementById('demoEmail');
const demoEmailError = document.getElementById('demoEmailError');
const demoTitle = document.getElementById('demoTitle');
const demoTitleError = document.getElementById('demoTitleError');
const demoFormStatus = document.getElementById('demoFormStatus');

function renderState(stateName) {
  activeState = stateName;

  stateBlocks.forEach((block) => {
    const isMatch = block.dataset.state === stateName;
    block.classList.toggle('is-hidden', !isMatch);
  });

  stateButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.stateBtn === stateName);
  });
}

function renderCards(list) {
  cardsGrid.innerHTML = '';

  list.forEach((item) => {
    const article = document.createElement('article');
    article.className = 'card';

    const header = document.createElement('div');
    header.className = 'card__header';

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = item.tag;

    const meta = document.createElement('span');
    meta.className = 'card__meta';
    meta.textContent = item.meta;

    const title = document.createElement('h3');
    title.className = 'card__title';
    title.textContent = item.title;

    const body = document.createElement('p');
    body.className = 'card__body';
    body.textContent = `Модуль #${item.id} готовий до демонстрації у поточному стані.`;

    header.append(badge, meta);
    article.append(header, title, body);
    cardsGrid.append(article);
  });
}

function applyFilter() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      item.title.toLowerCase().includes(query) ||
      item.tag.toLowerCase().includes(query)
  );

  if (filtered.length === 0) {
    emptyReason.textContent = query
      ? `За запитом «${searchInput.value.trim()}» нічого не знайдено.`
      : 'Список порожній. Натисніть кнопку нижче, щоб відновити дані.';
    renderState('empty');
    return;
  }

  renderCards(filtered);
  renderState('content');
}

function simulateAsyncLoad(delayMs = 1700) {
  window.clearTimeout(loadingTimerId);
  renderState('loading');

  loadingTimerId = window.setTimeout(() => {
    if (items.length === 0) {
      items = [...INITIAL_ITEMS];
    }
    searchInput.value = '';
    renderCards(items);
    renderState('content');
  }, delayMs);
}

// State Switcher
stateButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.stateBtn;
    if (target === 'content') {
      applyFilter();
      return;
    }
    renderState(target);
  });
});

// Filtering & Actions
searchInput.addEventListener('input', () => {
  if (activeState === 'loading' || activeState === 'error') return;
  applyFilter();
});

refreshBtn.addEventListener('click', () => simulateAsyncLoad(1600));
retryBtn.addEventListener('click', () => simulateAsyncLoad(1800));

clearAllBtn.addEventListener('click', () => {
  items = [];
  searchInput.value = '';
  applyFilter();
});

resetEmptyBtn.addEventListener('click', () => {
  items = [...INITIAL_ITEMS];
  searchInput.value = '';
  simulateAsyncLoad(1500);
});

// Light / Dark Theme (тільки семантичні токени)
themeToggleBtn.addEventListener('click', () => {
  const isDark = document.documentElement.dataset.theme === 'dark';
  if (isDark) {
    delete document.documentElement.dataset.theme;
    themeToggleBtn.textContent = 'Тема: Light';
    themeToggleBtn.setAttribute('aria-pressed', 'false');
  } else {
    document.documentElement.dataset.theme = 'dark';
    themeToggleBtn.textContent = 'Тема: Dark';
    themeToggleBtn.setAttribute('aria-pressed', 'true');
  }
});

// View Switcher (Catalog / UI-Kit)
viewTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const view = tab.dataset.viewTab;
    const isCatalog = view === 'catalog';

    viewCatalog.classList.toggle('is-hidden', !isCatalog);
    viewUikit.classList.toggle('is-hidden', isCatalog);

    viewTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
  });
});

// UI-Kit Demo buttons feedback
demoButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    demoBtnFeedback.classList.remove('is-hidden');
    demoBtnFeedback.textContent = `Натиснуто кнопку типу: ${btn.dataset.demoBtn} (активний стан).`;
  });
});

// Demo Form validation (обидва поля + статус)
demoForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const emailValue = demoEmail.value.trim();
  const titleValue = demoTitle.value.trim();

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue);
  const isTitleValid = titleValue.length >= 2;

  demoEmail.classList.toggle('is-invalid', !isEmailValid);
  demoEmailError.classList.toggle('is-hidden', isEmailValid);

  demoTitle.classList.toggle('is-invalid', !isTitleValid);
  demoTitleError.classList.toggle('is-hidden', isTitleValid);

  demoFormStatus.classList.remove('is-hidden', 'form-status--success', 'form-status--error');

  if (isEmailValid && isTitleValid) {
    demoFormStatus.classList.add('form-status--success');
    demoFormStatus.textContent = `Успішно: пошта «${emailValue}» та назва «${titleValue}» коректні.`;
  } else {
    demoFormStatus.classList.add('form-status--error');
    demoFormStatus.textContent = 'Помилка: виправте підсвічені поля форми.';
  }
});

// Initial render
renderCards(items);
renderState('content');