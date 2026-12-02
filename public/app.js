'use strict';

const endpoint = '/api/books';
const form = document.querySelector('#book-form');
const formTitle = document.querySelector('#form-title');
const save = document.querySelector('#save');
const cancel = document.querySelector('#cancel');
const search = document.querySelector('#search');
const list = document.querySelector('#books');
const count = document.querySelector('#count');
const listStatus = document.querySelector('#list-status');
const retry = document.querySelector('#retry');
const message = document.querySelector('#message');
const fields = form.elements;
let books = [];
let editingId = null;
let busy = false;
let loaded = false;

async function request(url, options) {
  const response = await fetch(url, options);
  if (response.status === 204) return;
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error);
  return payload;
}

function showMessage(text, error = false) {
  message.textContent = text;
  message.classList.toggle('error', error);
}

function setBusy(value) {
  busy = value;
  for (const control of form.elements) control.disabled = value;
  for (const button of list.querySelectorAll('button')) button.disabled = value;
  retry.disabled = value;
}

function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'Kitap ekle';
  save.textContent = 'Kitabı ekle';
  cancel.hidden = true;
}

function editBook(book) {
  editingId = book._id;
  fields.title.value = book.title;
  fields.author.value = book.author;
  fields.status.value = book.status;
  formTitle.textContent = 'Kitabı düzenle';
  save.textContent = 'Değişiklikleri kaydet';
  cancel.hidden = false;
  showMessage('');
  fields.title.focus();
}

function action(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.disabled = busy;
  button.addEventListener('click', onClick);
  return button;
}

function renderBooks() {
  const query = search.value.trim().toLocaleLowerCase('tr');
  const visible = books.filter((book) =>
    [book.title, book.author].some((value) => value.toLocaleLowerCase('tr').includes(query))
  );

  count.textContent = loaded ? visible.length + ' / ' + books.length : '';
  list.replaceChildren();
  if (!loaded) return;

  listStatus.textContent = '';
  if (!books.length) listStatus.textContent = 'Henüz kitap eklenmedi.';
  else if (!visible.length) listStatus.textContent = 'Aramanızla eşleşen kitap bulunamadı.';

  for (const book of visible) {
    const row = document.createElement('li');
    row.className = 'book';
    const details = document.createElement('div');
    details.className = 'details';
    const title = document.createElement('h3');
    title.textContent = book.title;
    const author = document.createElement('p');
    author.className = 'author';
    author.textContent = book.author;
    const badge = document.createElement('span');
    badge.className = book.status === 'Ödünçte' ? 'badge loaned' : 'badge';
    badge.textContent = book.status;
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
      action('Düzenle', 'secondary', () => editBook(book)),
      action('Sil', 'danger', () => deleteBook(book))
    );
    details.append(title, author, badge);
    row.append(details, actions);
    list.append(row);
  }
}

async function loadBooks() {
  retry.hidden = true;
  try {
    books = await request(endpoint);
    loaded = true;
  } catch {
    loaded = false;
    listStatus.textContent = 'Kitaplar yüklenemedi.';
    retry.hidden = false;
  }
  renderBooks();
}

async function mutate(operation, onSuccess) {
  if (busy) return;
  setBusy(true);
  showMessage('');
  try {
    await operation();
    onSuccess();
    await loadBooks();
  } catch (error) {
    showMessage(error.message || 'İşlem tamamlanamadı.', true);
  } finally {
    setBusy(false);
  }
}

function deleteBook(book) {
  if (!window.confirm('“' + book.title + '” silinsin mi?')) return;
  void mutate(() => request(endpoint + '/' + book._id, { method: 'DELETE' }), () => {
    if (editingId === book._id) resetForm();
    showMessage('Kitap silindi.');
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const book = Object.fromEntries(new FormData(form));
  const id = editingId;
  void mutate(() => request(id ? endpoint + '/' + id : endpoint, {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book)
  }), () => {
    resetForm();
    showMessage(id ? 'Kitap güncellendi.' : 'Kitap eklendi.');
  });
});

cancel.addEventListener('click', () => {
  resetForm();
  showMessage('');
  fields.title.focus();
});
search.addEventListener('input', renderBooks);
retry.addEventListener('click', () => {
  if (busy) return;
  setBusy(true);
  void loadBooks().finally(() => setBusy(false));
});
setBusy(true);
void loadBooks().finally(() => setBusy(false));
