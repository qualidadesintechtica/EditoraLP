'use strict';
const data = window.EDITORIAL_DATA;
const email = data.brand.email;
const node = (tag, text) => { const element = document.createElement(tag); element.textContent = text; return element; };
const safeUrl = value => { try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; } };

const toggle = document.querySelector('.nav-toggle');
const navigation = document.getElementById('navegacao');
function closeMenu() {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Abrir menu');
  navigation.classList.remove('is-open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  navigation.classList.toggle('is-open', open);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width:641px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
document.getElementById('year').textContent = String(new Date().getFullYear());

const bookDialog = document.getElementById('book-dialog');
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('no-scroll'); }
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.modal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('no-scroll'));
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
});
function showBook(id) {
  const book = data.books[id];
  if (!book) return;
  document.getElementById('book-status').textContent = book.status;
  document.getElementById('book-title').textContent = book.title;
  const subtitle = document.getElementById('book-subtitle');
  subtitle.textContent = book.subtitle || '';
  subtitle.hidden = !book.subtitle;
  document.getElementById('book-summary').replaceChildren(node('p', book.summaryLP));
  const access = document.getElementById('book-access');
  const url = safeUrl(book.accessUrl);
  access.hidden = !url;
  if (url) { access.href = url; access.target = '_blank'; access.rel = 'noopener noreferrer'; access.textContent = book.accessPlatform ? `Acessar no ${book.accessPlatform}` : 'Acessar a obra'; }
  else access.removeAttribute('href');
  document.getElementById('book-contact').href = `mailto:${email}?subject=${encodeURIComponent(`Informações sobre ${book.title}`)}`;
  openDialog(bookDialog);
}
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => showBook(button.dataset.book)));
document.getElementById('privacy-button').addEventListener('click', () => openDialog(document.getElementById('privacy-dialog')));

// Show only confirmed institutional information; do not expose empty fields.
const registry = data.registration;
const entries = [];
if (registry.cnpj) entries.push(['CNPJ', registry.cnpj]);
if (registry.cblConfirmed === true) entries.push(['Câmara Brasileira do Livro (CBL)', 'Cadastro confirmado']);
if (registry.abecConfirmed === true) entries.push(['Associação Brasileira de Editores Científicos (ABEC Brasil)', 'Cadastro confirmado']);
const registration = document.getElementById('registration-data');
registration.hidden = !entries.length;
registration.replaceChildren(...entries.map(([label, value]) => { const row = document.createElement('div'); row.append(node('dt', label), node('dd', value)); return row; }));

document.getElementById('copy-email').addEventListener('click', async () => {
  const output = document.getElementById('copy-status');
  try { await navigator.clipboard.writeText(email); output.textContent = 'E-mail copiado.'; }
  catch { output.textContent = `Selecione e copie o endereço: ${email}`; }
});
