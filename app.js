const STORAGE_KEY = 'alergia.profile.v1';

const elements = {
  home: document.querySelector('#home-view'),
  form: document.querySelector('#form-view'),
  restaurant: document.querySelector('#restaurant-view'),
  empty: document.querySelector('#empty-state'),
  summary: document.querySelector('#profile-summary'),
  formElement: document.querySelector('#profile-form'),
  nameInput: document.querySelector('#name-input'),
  allergyInput: document.querySelector('#allergy-input'),
  allergyEditor: document.querySelector('#form-allergy-list'),
  notesInput: document.querySelector('#notes-input'),
  error: document.querySelector('#form-error'),
  toast: document.querySelector('#toast'),
};

let profile = loadProfile();
let draftAllergies = [];
let draftTranslations = {};
let draftDishes = [];
let toastTimer;
let restaurantLanguage = 'es';

function loadProfile() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    const value = JSON.parse(saved);
    if (!value || !Array.isArray(value.allergies)) return null;
    return {
      name: typeof value.name === 'string' ? value.name : '',
      notes: typeof value.notes === 'string' ? value.notes : '',
      allergies: value.allergies.filter((item) => typeof item === 'string').slice(0, 30),
      translations: value.translations && typeof value.translations === 'object' ? value.translations : {},
      dishes: Array.isArray(value.dishes) ? value.dishes.filter((item) => typeof item === 'string').slice(0, 20) : [],
    };
  } catch {
    return null;
  }
}

function saveProfile(nextProfile) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
    profile = nextProfile;
    renderProfile();
    showToast('Ficha guardada en este dispositivo.');
    return true;
  } catch {
    showToast('No se pudo guardar. Revisa el almacenamiento del navegador.');
    return false;
  }
}

function renderProfile() {
  const ready = Boolean(profile?.allergies.length);
  elements.empty.hidden = ready;
  elements.summary.hidden = !ready;
  if (!ready) return;

  const safeName = profile.name.trim();
  document.querySelector('#profile-heading').textContent = 'Tu ficha está lista';
  document.querySelector('#person-name').textContent = safeName || 'Mi ficha';
  document.querySelector('#person-initial').textContent = Array.from(safeName || 'A')[0].toLocaleUpperCase('es');
  document.querySelector('#allergy-count').textContent = String(profile.allergies.length);

  const list = document.querySelector('#allergy-list');
  list.replaceChildren(...profile.allergies.map((allergy) => {
    const item = document.createElement('li');
    item.textContent = allergy;
    return item;
  }));

  const hasNotes = Boolean(profile.notes.trim());
  document.querySelector('#note-preview-wrap').hidden = !hasNotes;
  document.querySelector('#note-preview').textContent = profile.notes.trim();
  document.querySelector('#dishes-preview-wrap').hidden = !profile.dishes.length;
  const dishesPreview = document.querySelector('#dishes-preview');
  dishesPreview.replaceChildren(...profile.dishes.map((dish) => {
    const item = document.createElement('li');
    item.textContent = dish;
    return item;
  }));
}

function openEditor() {
  elements.nameInput.value = profile?.name ?? '';
  elements.notesInput.value = profile?.notes ?? '';
  draftAllergies = profile ? [...profile.allergies] : [];
  draftTranslations = profile ? { ...profile.translations } : {};
  draftDishes = profile ? [...profile.dishes] : [];
  elements.error.hidden = true;
  elements.allergyInput.value = '';
  renderDraft();
  renderDishesDraft();
  showView('form');
}

function renderDraft() {
  elements.allergyEditor.replaceChildren(...draftAllergies.map((allergy, index) => {
    const chip = document.createElement('span');
    chip.className = 'allergy-chip';
    const text = document.createElement('span');
    text.textContent = allergy;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Quitar ${allergy}`);
    remove.addEventListener('click', () => {
      draftAllergies.splice(index, 1);
      renderDraft();
    });
    chip.append(text, remove);
    return chip;
  }));
}

function addAllergy() {
  const value = elements.allergyInput.value.trim();
  if (!value) {
    elements.allergyInput.focus();
    return;
  }
  const normalized = value.toLocaleLowerCase('es');
  if (draftAllergies.some((item) => item.toLocaleLowerCase('es') === normalized)) {
    elements.allergyInput.value = '';
    showToast('Esa alergia ya está en la lista.');
    return;
  }
  if (draftAllergies.length >= 30) {
    showToast('Puedes añadir hasta 30 alergias.');
    return;
  }
  draftAllergies.push(value);
  const englishInput = document.querySelector('#allergy-english-input');
  const translation = englishInput.value.trim();
  const knownTranslations = { cacahuete: 'peanut', cacahuate: 'peanut', 'frutos secos': 'tree nuts', nuez: 'walnut', leche: 'milk', huevo: 'egg', trigo: 'wheat', gluten: 'gluten', soja: 'soy', soya: 'soy', sésamo: 'sesame', sesamo: 'sesame', mostaza: 'mustard', pescado: 'fish', marisco: 'shellfish', crustáceos: 'crustaceans', moluscos: 'molluscs', altramuz: 'lupin', apio: 'celery', sulfitos: 'sulfites' };
  draftTranslations[value] = translation || knownTranslations[value.toLocaleLowerCase('es')] || '';
  englishInput.value = '';
  elements.allergyInput.value = '';
  elements.error.hidden = true;
  renderDraft();
  elements.allergyInput.focus();
}

function renderDishesDraft() {
  const list = document.querySelector('#dish-editor-list');
  list.replaceChildren(...draftDishes.map((dish, index) => {
    const chip = document.createElement('span');
    chip.className = 'allergy-chip';
    const label = document.createElement('span');
    label.textContent = dish;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Quitar plato ${dish}`);
    remove.addEventListener('click', () => {
      draftDishes.splice(index, 1);
      renderDishesDraft();
    });
    chip.append(label, remove);
    return chip;
  }));
}

function addDish() {
  const input = document.querySelector('#dish-input');
  const value = input.value.trim();
  if (!value) return input.focus();
  if (draftDishes.some((dish) => dish.toLocaleLowerCase('es') === value.toLocaleLowerCase('es'))) {
    input.value = '';
    showToast('Ese plato ya está en la lista.');
    return;
  }
  if (draftDishes.length >= 20) {
    showToast('Puedes añadir hasta 20 platos.');
    return;
  }
  draftDishes.push(value);
  input.value = '';
  renderDishesDraft();
  input.focus();
}

function showView(view) {
  elements.home.hidden = view !== 'home';
  elements.form.hidden = view !== 'form';
  elements.restaurant.hidden = view !== 'restaurant';
  if (window.AndroidShare?.keepScreenOn) window.AndroidShare.keepScreenOn(view === 'restaurant');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.onAndroidBack = () => {
  if (!elements.form.hidden || !elements.restaurant.hidden) {
    showView('home');
    return true;
  }
  return false;
};

function makeShareText(language = restaurantLanguage) {
  if (!profile) return '';
  const name = profile.name.trim();
  const lines = language === 'en'
    ? ['IMPORTANT — FOOD ALLERGIES', ...(name ? [`For: ${name}`] : []), '', ...profile.allergies.map((allergy) => `• ${profile.translations?.[allergy] || allergy}`), ...(profile.dishes.length ? ['', 'DISHES TO ORDER', ...profile.dishes.map((dish) => `• ${dish}`)] : []), ...(profile.notes.trim() ? ['', 'NOTE FOR THE KITCHEN', profile.notes.trim()] : []), '', 'Please check all ingredients and cross-contact with the kitchen before serving.']
    : ['IMPORTANTE — ALERGIAS ALIMENTARIAS', ...(name ? [`Ficha de: ${name}`] : []), '', ...profile.allergies.map((allergy) => `• ${allergy}`), ...(profile.dishes.length ? ['', 'PLATOS QUE VOY A PEDIR', ...profile.dishes.map((dish) => `• ${dish}`)] : []), ...(profile.notes.trim() ? ['', 'NOTA PARA COCINA', profile.notes.trim()] : []), '', 'Por favor, comprueben todos los ingredientes y la contaminación cruzada con cocina antes de servir.'];
  return lines.join('\n');
}

function makeDocumentUrl() {
  const payload = {
    version: 1,
    language: restaurantLanguage,
    name: profile.name.trim(),
    allergies: profile.allergies.map((allergy) => restaurantLanguage === 'en' ? (profile.translations?.[allergy] || allergy) : allergy),
    dishes: profile.dishes,
    note: profile.notes.trim(),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `https://unaisanjosecruz-debug.github.io/Alergia/share.html#${encoded}`;
}

function renderRestaurant() {
  const english = restaurantLanguage === 'en';
  document.documentElement.lang = english ? 'en' : 'es';
  const strings = english
    ? { language: 'ES ↗', languageLabel: 'Mostrar esta ficha en español', tag: 'RESTAURANT NOTICE', kicker: 'PLEASE READ BEFORE SERVING', note: 'NOTE FOR THE KITCHEN', dishes: 'DISHES TO ORDER', warning: 'Please check all ingredients and cross-contact with the kitchen before serving.', thanks: 'Thank you for helping us take care of every detail.', tip: 'You can show this screen to restaurant staff.' }
    : { language: 'EN ↗', languageLabel: 'Mostrar esta ficha en inglés', tag: 'AVISO AL RESTAURANTE', kicker: 'POR FAVOR, LEAN ANTES DE SERVIR', note: 'NOTA PARA COCINA', dishes: 'PLATOS QUE VOY A PEDIR', warning: 'Por favor, comprueben todos los ingredientes y la contaminación cruzada con cocina antes de servir.', thanks: 'Gracias por ayudarnos a cuidar cada detalle.', tip: 'Puedes enseñar esta pantalla al personal de sala.' };
  document.querySelector('#language-button').textContent = strings.language;
  document.querySelector('#language-button').setAttribute('aria-label', strings.languageLabel);
  document.querySelector('#restaurant-tag').textContent = strings.tag;
  document.querySelector('#restaurant-kicker').textContent = strings.kicker;
  document.querySelector('#restaurant-title').innerHTML = english ? 'Food<br>allergies' : 'Alergias<br>alimentarias';
  document.querySelector('#restaurant-note-wrap span').textContent = strings.note;
  document.querySelector('#restaurant-dishes-label').textContent = strings.dishes;
  document.querySelector('#restaurant-warning p').textContent = strings.warning;
  document.querySelector('#restaurant-thanks').textContent = strings.thanks;
  document.querySelector('#screen-tip-text').textContent = strings.tip;

  const person = document.querySelector('#restaurant-person');
  person.hidden = !profile.name.trim();
  person.textContent = profile.name.trim() ? `${english ? 'For' : 'Ficha de'} ${profile.name.trim()}` : '';
  const allergyList = document.querySelector('#restaurant-allergies');
  allergyList.replaceChildren(...profile.allergies.map((allergy) => {
    const item = document.createElement('div');
    item.className = 'restaurant-allergy';
    const marker = document.createElement('span');
    marker.className = 'allergy-marker';
    marker.setAttribute('aria-hidden', 'true');
    marker.textContent = '!';
    const text = document.createElement('span');
    text.textContent = restaurantLanguage === 'en' ? (profile.translations?.[allergy] || allergy) : allergy;
    item.append(marker, text);
    return item;
  }));
  const hasNotes = Boolean(profile.notes.trim());
  document.querySelector('#restaurant-note-wrap').hidden = !hasNotes;
  document.querySelector('#restaurant-note').textContent = profile.notes.trim();
  document.querySelector('#restaurant-dishes-wrap').hidden = !profile.dishes.length;
  document.querySelector('#restaurant-dishes').replaceChildren(...profile.dishes.map((dish) => {
    const item = document.createElement('li');
    item.textContent = dish;
    return item;
  }));
  document.querySelector('#screen-tip-text').textContent = strings.tip;
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  toastTimer = window.setTimeout(() => elements.toast.classList.remove('show'), 2600);
}

async function shareProfile() {
  const text = makeShareText('es');
  if (window.AndroidShare?.share) {
    window.AndroidShare.share(text);
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: 'Ficha de alergias', text });
    } catch (error) {
      if (error?.name !== 'AbortError') showToast('No se pudo abrir la opción para compartir.');
    }
    return;
  }
  if (window.AndroidShare?.copy) {
    window.AndroidShare.copy(text);
    showToast('Ficha copiada. Ya puedes pegarla en un mensaje.');
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Ficha copiada. Ya puedes pegarla en un mensaje.');
  } catch {
    showToast('Abre la ficha en pantalla para enseñarla al restaurante.');
  }
}

document.querySelector('#create-button').addEventListener('click', openEditor);
document.querySelector('#edit-button').addEventListener('click', openEditor);
document.querySelector('#back-button').addEventListener('click', () => showView('home'));
document.querySelector('#add-allergy-button').addEventListener('click', addAllergy);
document.querySelector('#add-dish-button').addEventListener('click', addDish);
document.querySelector('#dish-input').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addDish();
  }
});
elements.allergyInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addAllergy();
  }
});

elements.formElement.addEventListener('submit', (event) => {
  event.preventDefault();
  const allergies = draftAllergies.map((item) => item.trim()).filter(Boolean);
  if (!allergies.length) {
    elements.error.hidden = false;
    elements.allergyInput.focus();
    return;
  }
  const saved = saveProfile({
    name: elements.nameInput.value.trim(),
    allergies,
    translations: draftTranslations,
    dishes: draftDishes,
    notes: elements.notesInput.value.trim(),
  });
  if (saved) showView('home');
});

document.querySelector('#show-card-button').addEventListener('click', () => {
  restaurantLanguage = 'es';
  renderRestaurant();
  showView('restaurant');
});
document.querySelector('#close-restaurant-button').addEventListener('click', () => showView('home'));
document.querySelector('#qr-button').addEventListener('click', () => {
  const documentUrl = makeDocumentUrl();
  if (window.AndroidShare?.showQr) {
    window.AndroidShare.showQr(documentUrl);
  } else if (navigator.share) {
    navigator.share({ title: 'Ficha de alergias', url: documentUrl }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(documentUrl).then(() => showToast('Enlace de la ficha copiado.')).catch(() => showToast('No se pudo copiar el enlace.'));
  }
});
document.querySelector('#language-button').addEventListener('click', () => {
  restaurantLanguage = restaurantLanguage === 'es' ? 'en' : 'es';
  renderRestaurant();
});
document.querySelector('#share-button').addEventListener('click', shareProfile);

renderProfile();

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
