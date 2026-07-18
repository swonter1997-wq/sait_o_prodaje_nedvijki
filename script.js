const menuButton = document.querySelector('#menuButton');
const mobileMenu = document.querySelector('#mobileMenu');
const cards = [...document.querySelectorAll('.property-card')];
const toast = document.querySelector('#toast');
const dialog = document.querySelector('#propertyDialog');
let favoritesOnly = false;
let toastTimer;

const announce = (message) => {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.remove('hidden');
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
};

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Открыть меню' : 'Закрыть меню');
  mobileMenu.classList.toggle('hidden', open);
});

mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mobileMenu.classList.add('hidden');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
}));

const setFavorite = (button) => {
  const active = button.getAttribute('aria-pressed') === 'true';
  button.setAttribute('aria-pressed', String(!active));
  button.classList.toggle('bg-clay', !active);
  button.classList.toggle('text-white', !active);
  button.classList.toggle('bg-white', active);
  button.querySelector('svg').classList.toggle('fill-current', !active);
  const baseLabel = button.getAttribute('aria-label').replace('Убрать', 'Добавить').replace(' из избранного', ' в избранное');
  button.setAttribute('aria-label', !active ? baseLabel.replace('Добавить', 'Убрать').replace(' в избранное', ' из избранного') : baseLabel);
  announce(!active ? 'Объект добавлен в избранное' : 'Объект удалён из избранного');
  if (favoritesOnly) applyFilters();
};

document.querySelectorAll('.favorite').forEach((button) => button.addEventListener('click', () => setFavorite(button)));

function applyFilters() {
  const type = document.querySelector('#filterType').value;
  const maxPrice = Number(document.querySelector('#filterPrice').value);
  const rooms = Number(document.querySelector('#filterRooms').value);
  let visible = 0;

  cards.forEach((card) => {
    const isFavorite = card.querySelector('.favorite').getAttribute('aria-pressed') === 'true';
    const matches = (type === 'all' || card.dataset.type === type)
      && Number(card.dataset.price) <= maxPrice
      && Number(card.dataset.rooms) >= rooms
      && (!favoritesOnly || isFavorite);
    card.classList.toggle('hidden', !matches);
    if (matches) visible += 1;
  });

  document.querySelector('#resultCount').textContent = `Найдено ${visible} ${visible === 1 ? 'объект' : visible > 1 && visible < 5 ? 'объекта' : 'объектов'}`;
  document.querySelector('#propertyGrid').classList.toggle('hidden', visible === 0);
  document.querySelector('#emptyState').classList.toggle('hidden', visible !== 0);
}

function resetFilters() {
  document.querySelector('#filterType').value = 'all';
  document.querySelector('#filterPrice').value = '999';
  document.querySelector('#filterRooms').value = '0';
  favoritesOnly = false;
  const favToggle = document.querySelector('#showFavorites');
  favToggle.setAttribute('aria-pressed', 'false');
  favToggle.classList.remove('text-clay');
  applyFilters();
}

document.querySelector('#applyFilters').addEventListener('click', applyFilters);
document.querySelector('#resetFilters').addEventListener('click', resetFilters);
document.querySelector('#emptyReset').addEventListener('click', resetFilters);

document.querySelector('#showFavorites').addEventListener('click', (event) => {
  favoritesOnly = !favoritesOnly;
  event.currentTarget.setAttribute('aria-pressed', String(favoritesOnly));
  event.currentTarget.classList.toggle('text-clay', favoritesOnly);
  applyFilters();
});

document.querySelector('#heroSearch').addEventListener('submit', (event) => {
  event.preventDefault();
  const heroType = document.querySelector('#heroType').value;
  document.querySelector('#filterType').value = heroType;
  resetFilters();
  document.querySelector('#filterType').value = heroType;
  applyFilters();
  document.querySelector('#catalog').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.details').forEach((button) => button.addEventListener('click', () => {
  const card = button.closest('.property-card');
  document.querySelector('#dialogImage').src = card.querySelector('img').src.replace('w=900', 'w=1200');
  document.querySelector('#dialogImage').alt = card.querySelector('img').alt;
  document.querySelector('#dialogLocation').textContent = card.querySelector('p').textContent;
  document.querySelector('#dialogTitle').textContent = card.querySelector('h3').textContent;
  document.querySelector('#dialogPrice').textContent = card.querySelector('strong').textContent;
  document.querySelector('#dialogFacts').textContent = [...card.querySelectorAll('.border-t span')].map((item) => item.textContent).join('  ·  ');
  dialog.showModal();
}));

document.querySelector('#closeDialog').addEventListener('click', () => dialog.close());
document.querySelector('#dialogCta').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (event) => {
  const rect = dialog.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) dialog.close();
});

const showFieldError = (input, error, invalid) => {
  error.classList.toggle('hidden', !invalid);
  input.setAttribute('aria-invalid', String(invalid));
  if (invalid) input.setAttribute('aria-describedby', error.id);
  else input.removeAttribute('aria-describedby');
};

document.querySelector('#contactForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.querySelector('#name');
  const phone = document.querySelector('#phone');
  const consent = document.querySelector('#consent');
  const nameInvalid = name.value.trim().length < 2;
  const phoneInvalid = phone.value.replace(/\D/g, '').length < 10;
  const consentInvalid = !consent.checked;
  showFieldError(name, document.querySelector('#nameError'), nameInvalid);
  showFieldError(phone, document.querySelector('#phoneError'), phoneInvalid);
  document.querySelector('#consentError').classList.toggle('hidden', !consentInvalid);

  if (nameInvalid || phoneInvalid || consentInvalid) {
    (nameInvalid ? name : phoneInvalid ? phone : consent).focus();
    return;
  }

  const button = document.querySelector('#submitButton');
  const status = document.querySelector('#formStatus');
  button.disabled = true;
  button.textContent = 'Отправляем…';
  setTimeout(() => {
    button.disabled = false;
    button.textContent = 'Получить подборку';
    status.textContent = `Спасибо, ${name.value.trim()}! Эксперт свяжется с вами в ближайшее время.`;
    status.className = 'mb-5 border border-forest/30 bg-moss px-4 py-3 text-sm text-forest';
    event.currentTarget.reset();
  }, 700);
});
