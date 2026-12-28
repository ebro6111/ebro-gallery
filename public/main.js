const FALLBACK = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400">' +
  '<rect width="100%" height="100%" fill="#ccc"/>' +
  '<text x="50%" y="50%" text-anchor="middle" font-size="32">No image</text></svg>');

const $ = id => document.getElementById(id);
let activeCategory = '';
let onlyFavorites = false;
const favorites = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
let editingId = null;

function setImage(img, url, alt) {
  img.onerror = () => { img.onerror = null; img.src = FALLBACK; };
  img.src = url || FALLBACK;
  img.alt = alt;
}

function el(tag, className, text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

async function api(url, options) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function showMessage(text) {
  $('message').textContent = text;
  $('message').classList.toggle('d-none', !text);
}

function openViewer(item) {
  $('viewerTitle').textContent = item.title;
  setImage($('viewerImage'), item.image_url, item.title);
  bootstrap.Modal.getOrCreateInstance($('viewerModal')).show();
}
function editImage(item) {
  editingId = item.id;
  const form = $('addForm');
  form.elements.title.value = item.title;
  form.elements.category.value = item.category;
  form.elements.image_url.value = item.image_url;
  form.querySelector('.modal-title').textContent = 'Edit image';
  form.querySelector('[type="submit"]').textContent = 'Save changes';
  bootstrap.Modal.getOrCreateInstance($('addModal')).show();
}

function createCard(item) {
  const col = el('div', 'col-6 col-md-4 col-lg-3');
  const card = el('div', 'card h-100');
  const img = el('img', 'card-img-top');
  setImage(img, item.image_url, item.title);
  img.onclick = () => openViewer(item);

  const body = el('div', 'card-body');
  const del = el('button', 'btn btn-outline-danger btn-sm', 'Delete');
  del.onclick = () => removeImage(item);

 const edit = el('button', 'btn btn-outline-primary btn-sm me-2', 'Edit');
edit.onclick = () => editImage(item);

body.append(el('h5', 'card-title text-success', item.title), edit, del);

 const fav = el('button', 'btn btn-light btn-sm ms-2', favorites.has(item.id) ? '❤️' : '🤍');
  fav.onclick = () => {
    favorites.has(item.id) ? favorites.delete(item.id) : favorites.add(item.id);
    localStorage.setItem('favorites', JSON.stringify([...favorites]));
    load();
  };
  body.append(fav);

  card.append(img, body);
  col.append(card);
  return col;
}

function renderFilters(categories) {
  $('filters').replaceChildren(...['', ...categories].map(name => {
    const style = name === activeCategory ? 'btn-success' : 'btn-outline-success';
    const button = el('button', `btn ${style}`, name || 'All');
    button.onclick = () => { activeCategory = name; load(); };
    return button;
  }));
}

async function load() {
  try {
    const all = await api('/api/images');
    const site = title => all.find(i => i.category === 'Site' && i.title === title);
    setImage($('heroImage'), site('gallery')?.image_url, 'Gallery');
    setImage($('aboutImage'), site('album')?.image_url, 'About');

   const photos = all.filter(i => i.category !== 'Site');
    renderFilters([...new Set(photos.map(i => i.category))]);

    const items = activeCategory
      ? await api(`/api/images?category=${encodeURIComponent(activeCategory)}`)
      : photos;
    const query = $('search').value.trim().toLowerCase();
    
    const found = items.filter(i => i.title.toLowerCase().includes(query) &&
      (!onlyFavorites || favorites.has(i.id)));
    $('grid').replaceChildren(...found.map(createCard));
    showMessage(found.length ? '' : 'No images found.');
  } catch (err) {
    showMessage(err.message);
  }
}

async function removeImage(item) {
  if (!confirm(`Delete "${item.title}"?`)) return;
  try {
    await api(`/api/images/${item.id}`, { method: 'DELETE' });
    await load();
  } catch (err) {
    alert(err.message);
  }
}

$('addForm').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  $('addError').textContent = '';
  try {
   await api(editingId ? `/api/images/${editingId}` : '/api/images', {
      method: editingId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    });
    form.reset();
    bootstrap.Modal.getInstance($('addModal')).hide();
    activeCategory = '';
    await load();
  } catch (err) {
    $('addError').textContent = err.message;
  }
});

$('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  alert('Messages are not being sent yet.');
});

$('addModal').addEventListener('hidden.bs.modal', () => {
  editingId = null;
  const form = $('addForm');
  form.reset();
  $('addError').textContent = '';
  form.querySelector('.modal-title').textContent = 'Add image';
  form.querySelector('[type="submit"]').textContent = 'Add image';
});
$('search').addEventListener('input', load);

$('favBtn').addEventListener('click', () => {
  onlyFavorites = !onlyFavorites;
  $('favBtn').classList.toggle('active', onlyFavorites);
  load();
});

load();