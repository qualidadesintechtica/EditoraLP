'use strict';
const data = window.EDITORIAL_DATA;
const email = data.brand.email;
const brand = `${data.brand.name} · ${data.brand.institution}`;
const node = (tag, text, className) => { const e = document.createElement(tag); e.textContent = text; if (className) e.className = className; return e; };
function safeUrl(value) { if (!value) return null; try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; } catch { return null; } }
function externalLink(label, value) { const url = safeUrl(value); if (!url) return null; const a = node('a', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }

const toggle = document.querySelector('.nav-toggle');
const navigation = document.getElementById('navegacao');
function closeMenu() { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Abrir menu'); navigation.classList.remove('is-open'); }
toggle.addEventListener('click', () => { const open = toggle.getAttribute('aria-expanded') !== 'true'; toggle.setAttribute('aria-expanded', String(open)); toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu'); navigation.classList.toggle('is-open', open); });
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width:641px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
document.getElementById('year').textContent = String(new Date().getFullYear());
document.getElementById('about-copy').replaceChildren(...data.about.map(t => node('p', t)));

const chief = data.chief;
document.getElementById('chief-name').textContent = chief.name || 'Editoria-chefe';
document.getElementById('chief-bio').textContent = chief.bio || 'Apresentação acadêmica e profissional em atualização.';
document.getElementById('chief-links').replaceChildren(externalLink('Currículo Lattes', chief.lattes) || node('span', 'Currículo Lattes: em atualização', 'unavailable-link'), externalLink('ORCID', chief.orcid) || node('span', 'ORCID: em atualização', 'unavailable-link'));
const chiefPending = document.getElementById('chief-pending'); chiefPending.hidden = !!chief.fullNameConfirmed; chiefPending.textContent = chief.fullNameConfirmed ? '' : 'Nome completo em atualização.';
document.getElementById('council-members').replaceChildren(...data.council.map(member => { const li = node('li', member.name); const a = externalLink('Currículo Lattes', member.lattes); if (a) li.append(a); return li; }));
document.getElementById('council-pending').textContent = data.council.length ? '' : 'Nomes completos dos integrantes e links do Currículo Lattes em atualização.';
document.getElementById('editorial-lines').replaceChildren(...data.lines.map(line => { const article = document.createElement('article'); article.className = 'editorial-line'; article.append(node('h4', line.name), node('p', line.description)); return article; }));

const tabs = [...document.querySelectorAll('[role="tab"][data-category]')];
function selectCategory(id, focus = false) {
  const line = data.lines.find(line => line.id === id); if (!line) return;
  tabs.forEach(tab => { const active = tab.dataset.category === id; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; if (active && focus) tab.focus(); });
  document.getElementById('catalog-panel').setAttribute('aria-labelledby', `tab-${id}`);
  document.getElementById('category-title').textContent = line.name;
  document.getElementById('category-description').textContent = line.description;
  const cards = [...document.querySelectorAll('.catalog-book[data-category]')]; const hasBooks = cards.some(card => card.dataset.category === id);
  cards.forEach(card => { card.hidden = card.dataset.category !== id; });
  document.getElementById('catalog-books').hidden = !hasBooks;
  document.getElementById('category-empty').hidden = hasBooks;
  document.getElementById('empty-title').textContent = line.name;
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectCategory(tab.dataset.category));
  tab.addEventListener('keydown', e => { let next; if (e.key === 'ArrowRight') next = (index + 1) % tabs.length; if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length; if (e.key === 'Home') next = 0; if (e.key === 'End') next = tabs.length - 1; if (next !== undefined) { e.preventDefault(); selectCategory(tabs[next].dataset.category, true); } });
});
selectCategory('institucionais');

const bookDialog = document.getElementById('book-dialog');
const privacyDialog = document.getElementById('privacy-dialog');
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('no-scroll'); }
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.modal-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('no-scroll'));
  dialog.addEventListener('click', e => { if (e.target !== dialog) return; const b = dialog.getBoundingClientRect(); if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close(); });
});
function names(value) { if (!Array.isArray(value) || !value.length) return 'Em atualização'; const list = value.map(item => typeof item === 'string' ? item : item.name || '').filter(Boolean); return list.length ? list.join('; ') : 'Em atualização'; }
function field(label, value) { const group = document.createElement('div'); group.append(node('dt', label), node('dd', value === null || value === undefined || value === '' ? 'Em atualização' : String(value))); return group; }
function showBook(id) {
  const book = data.books[id]; if (!book) return;
  document.getElementById('book-status').textContent = book.status;
  document.getElementById('book-title').textContent = book.title;
  const subtitle = document.getElementById('book-subtitle'); subtitle.textContent = book.subtitle || 'Subtítulo não informado.'; subtitle.hidden = false;
  const fields = [['Autores', names(book.authors)], ['Organizadores', names(book.organizers)], ['Ano', book.year], ['Edição', book.edition], ['ISBN', book.isbn], ['DOI', book.doi || 'Não informado'], ['Identificação bibliográfica', book.bibliographicIdentification]];
  document.getElementById('book-bibliography').replaceChildren(...fields.map(([k, v]) => field(k, v)));
  document.getElementById('book-synopsis').replaceChildren(...book.synopsis.map(t => node('p', t)));
  document.getElementById('book-formats').textContent = book.formats.length ? book.formats.join(' · ') : 'Informações em atualização.';
  const access = document.getElementById('book-access'); const url = safeUrl(book.accessUrl); access.hidden = !url;
  if (url) { access.href = url; access.target = '_blank'; access.rel = 'noopener noreferrer'; access.textContent = book.accessPlatform ? `Acessar no ${book.accessPlatform}` : 'Acessar a obra'; } else access.removeAttribute('href');
  document.getElementById('book-access-note').textContent = url ? 'Consulte a obra no canal oficial indicado abaixo.' : book.status === 'Em produção' ? 'Obra em produção. O acesso será informado conforme sua disponibilização.' : 'Link oficial de acesso em atualização. Consulte a equipe editorial para informações.';
  const fullTitle = [book.title, book.subtitle].filter(Boolean).join(': ');
  document.getElementById('book-contact').href = `mailto:${email}?subject=${encodeURIComponent(`Informações sobre ${fullTitle}`)}`;
  openDialog(bookDialog);
}
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => showBook(button.dataset.book)));
document.getElementById('privacy-button').addEventListener('click', () => openDialog(privacyDialog));

const registry = data.registration;
const status = v => v === true ? 'Cadastrada' : v === false ? 'Não cadastrada' : 'Em atualização';
document.getElementById('registration-data').replaceChildren(field('CNPJ', registry.cnpj), field('Câmara Brasileira do Livro (CBL)', status(registry.cblConfirmed)), field('Associação Brasileira de Editores Científicos (ABEC Brasil)', status(registry.abecConfirmed)));
const imprint = document.querySelector('.footer-info > div > p');
if (registry.cblConfirmed === true && registry.abecConfirmed === true) {
  imprint.textContent = 'A Editora Sintechtica é selo editorial da Ânima Educação, cadastrada na Câmara Brasileira do Livro (CBL) e na Associação Brasileira de Editores Científicos (ABEC Brasil).';
}

document.getElementById('copy-email').addEventListener('click', async () => { const output = document.getElementById('copy-status'); try { await navigator.clipboard.writeText(email); output.textContent = 'E-mail copiado.'; } catch { output.textContent = `Selecione e copie o endereço: ${email}`; } });
const form = document.getElementById('contact-form');
form.addEventListener('submit', e => {
  e.preventDefault(); const name = document.getElementById('name'); const message = document.getElementById('message');
  name.setCustomValidity(name.value.trim() ? '' : 'Informe seu nome.'); message.setCustomValidity(message.value.trim().length >= 10 ? '' : 'Escreva uma mensagem com pelo menos 10 caracteres.');
  if (!form.reportValidity()) return;
  const interest = document.getElementById('interest'); const subject = `[${brand}] ${interest.options[interest.selectedIndex].text}`;
  const body = `Olá, equipe da ${brand}!\n\nMeu nome é ${name.value.trim()}.\n\n${message.value.trim()}\n\nAtenciosamente,\n${name.value.trim()}`;
  const uri = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; const link = node('a', 'abrir a mensagem preparada'); link.href = uri;
  document.getElementById('form-status').replaceChildren(document.createTextNode('Mensagem preparada. Revise e envie no seu aplicativo de e-mail. Se ele não abrir, tente '), link, document.createTextNode(` ou escreva para ${email}.`)); window.location.href = uri;
});
['name', 'message'].forEach(id => document.getElementById(id).addEventListener('input', e => e.target.setCustomValidity('')));
