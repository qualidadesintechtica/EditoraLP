'use strict';
const data = window.EDITORIAL_DATA;
const email = data.brand.email;
const brand = `${data.brand.name} · ${data.brand.institution}`;
const node = (tag, text, className) => { const element = document.createElement(tag); if (text !== undefined) element.textContent = text; if (className) element.className = className; return element; };
function safeUrl(value) { try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; } }
function externalLink(label, value) { const url = safeUrl(value); if (!url) return null; const link = node('a', label); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; return link; }
const menuButton = document.querySelector('.menu-toggle');
const menu = document.getElementById('menu');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Abrir menu'); menu.classList.remove('is-open'); }
menuButton.addEventListener('click', () => { const opened = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(opened)); menuButton.setAttribute('aria-label', opened ? 'Fechar menu' : 'Abrir menu'); menu.classList.toggle('is-open', opened); });
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.matchMedia('(min-width:641px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
document.getElementById('year').textContent = String(new Date().getFullYear());
const chief = data.chief;
document.getElementById('chief-name').textContent = chief.name || 'Editoria-chefe';
document.getElementById('chief-bio').textContent = chief.bio || 'Apresentação acadêmica e profissional em atualização.';
document.getElementById('chief-links').replaceChildren(externalLink('Currículo Lattes', chief.lattes) || node('span', 'Currículo Lattes: em atualização'), externalLink(chief.orcid ? `ORCID: ${chief.orcid.split('/').filter(Boolean).pop()}` : 'ORCID', chief.orcid) || node('span', 'ORCID: em atualização'));
document.getElementById('chief-pending').textContent = chief.fullNameConfirmed ? '' : 'Nome completo em atualização.';
document.getElementById('council-members').replaceChildren(...data.council.map(member => {
  const li = node('li'); li.append(node('strong', member.name, 'council-member-name'));
  const links = node('div', undefined, 'council-member-links');
  const lattes = externalLink('Currículo Lattes', member.lattes); if (lattes) links.append(lattes);
  const orcid = externalLink(member.orcid ? `ORCID: ${member.orcid.split('/').filter(Boolean).pop()}` : 'ORCID', member.orcid); if (orcid) links.append(orcid);
  li.append(links); return li;
}));
document.getElementById('council-pending').textContent = data.council.length ? '' : 'Nomes completos dos integrantes e links do Currículo Lattes em atualização.';
document.getElementById('footer-cnpj').textContent = `CNPJ: ${data.registration.cnpj || 'em atualização'}`;
const tabs = [...document.querySelectorAll('[role="tab"][data-category]')];
function selectCategory(id, focus = false) {
  const line = data.lines.find(item => item.id === id); if (!line) return;
  tabs.forEach(tab => { const active = tab.dataset.category === id; tab.setAttribute('aria-selected', String(active)); tab.tabIndex = active ? 0 : -1; if (active && focus) tab.focus(); });
  document.getElementById('catalog-panel').setAttribute('aria-labelledby', `tab-${id}`);
  document.getElementById('category-title').textContent = line.name;
  document.getElementById('category-description').textContent = line.description;
  const cards = [...document.querySelectorAll('.project-card[data-category]')]; const hasBooks = cards.some(card => card.dataset.category === id);
  cards.forEach(card => { card.hidden = card.dataset.category !== id; });
  document.getElementById('catalog-books').hidden = !hasBooks;
  document.getElementById('category-empty').hidden = hasBooks;
  document.getElementById('empty-title').textContent = line.name;
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectCategory(tab.dataset.category));
  tab.addEventListener('keydown', event => { let next; if (event.key === 'ArrowRight') next = (index + 1) % tabs.length; if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length; if (event.key === 'Home') next = 0; if (event.key === 'End') next = tabs.length - 1; if (next !== undefined) { event.preventDefault(); selectCategory(tabs[next].dataset.category, true); } });
});
selectCategory('institucionais');
const projectDialog = document.getElementById('project-dialog');
const privacyDialog = document.getElementById('privacy-dialog');
function openDialog(dialog) { dialog.showModal(); document.body.classList.add('no-scroll'); }
function section(title) { const element = node('section', undefined, 'work-section'); element.append(node('h3', title)); return element; }
function recordField(label, value) { const group = node('div'); group.append(node('dt', label), node('dd', value || 'Em atualização')); return group; }
function names(items) { return items && items.length ? items.map(item => typeof item === 'string' ? item : item.name).join('; ') : null; }
function showWork(id) {
  const book = data.books[id]; if (!book) return;
  const content = document.getElementById('work-content');
  const intro = node('div', undefined, book.cover ? 'work-title-grid' : 'work-intro');
  if (book.cover) { const cover = node('img', undefined, 'work-cover'); cover.src = book.cover; cover.alt = `Capa de ${book.title}`; cover.width = book.coverWidth || 968; cover.height = book.coverHeight || 1451; intro.append(cover); }
  const metadata = node('div'); const title = node('h2', book.title); title.id = 'dialog-title'; metadata.append(title);
  if (book.subtitle) metadata.append(node('p', book.subtitle, 'work-subtitle'));
  if (book.organizers.length) { const organizers = node('div', undefined, 'work-organizers'); organizers.append(node('strong', 'Organizadores')); book.organizers.forEach(name => organizers.append(node('p', typeof name === 'string' ? name : name.name))); metadata.append(organizers); }
  if (book.institution || book.year) { const imprint = node('div', undefined, 'work-imprint'); if (book.institution) imprint.append(node('p', book.institution)); if (book.year) imprint.append(node('p', String(book.year))); metadata.append(imprint); }
  intro.append(metadata); const parts = [intro];
  if (book.reservedText) {
    const reserved = section('FICHA CATALOGRÁFICA E CRÉDITOS EDITORIAIS');
    reserved.append(node('p', book.reservedTitle, 'reserved-label'), node('p', book.reservedText), node('p', book.reservedNote, 'reserved-note'));
    const presentation = section('APRESENTAÇÃO'); presentation.classList.add('work-presentation'); book.presentation.forEach(paragraph => presentation.append(node('p', paragraph))); parts.push(reserved, presentation);
  } else {
    const bibliography = section('Identificação bibliográfica'); const fields = node('dl', undefined, 'work-record');
    [['Autores', names(book.authors)], ['Organizadores', names(book.organizers)], ['Ano', book.year], ['Edição', book.edition], ['ISBN', book.isbn], ['DOI', book.doi || 'Não informado'], ['Identificação bibliográfica', book.bibliographicIdentification], ['Formatos disponíveis', names(book.formats)]].forEach(([label, value]) => fields.append(recordField(label, value)));
    bibliography.append(fields); const synopsis = section('Sinopse'); book.synopsis.forEach(paragraph => synopsis.append(node('p', paragraph))); parts.push(bibliography, synopsis, node('p', 'A capa desta obra é um estudo visual ilustrativo.', 'pending-note'));
  }
  const url = safeUrl(book.accessUrl); const access = node('div', undefined, 'work-access');
  if (url) access.append(externalLink(book.accessPlatform ? `Acessar no ${book.accessPlatform}` : 'Acessar a obra', url));
  else access.append(node('p', 'O link oficial de acesso será informado conforme a disponibilização da obra. Canais previstos no catálogo: RUNA para e-books e portal de periódicos para artigos e revistas.'));
  parts.push(access); content.replaceChildren(...parts);
  document.getElementById('dialog-contact').dataset.projectTitle = book.title;
  openDialog(projectDialog); projectDialog.scrollTop = 0;
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => showWork(button.dataset.project)));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.remove('no-scroll'));
  dialog.addEventListener('click', event => { if (event.target !== dialog) return; const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); });
});
document.getElementById('privacy-button').addEventListener('click', () => openDialog(privacyDialog));
document.getElementById('dialog-contact').addEventListener('click', event => {
  event.preventDefault(); document.getElementById('interest').value = 'obras'; document.getElementById('message').value = `Olá! Gostaria de receber informações sobre a obra ${event.currentTarget.dataset.projectTitle}.`;
  projectDialog.close(); document.getElementById('contato').scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'}); document.getElementById('name').focus({preventScroll: true});
});
document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => { document.getElementById('interest').value = link.dataset.interest; }));
document.getElementById('copy-email').addEventListener('click', async () => { const status = document.getElementById('copy-status'); try { await navigator.clipboard.writeText(email); status.textContent = 'E-mail copiado.'; } catch { status.textContent = `Selecione e copie o endereço: ${email}`; } });
document.getElementById('contact-form').addEventListener('submit', event => {
  event.preventDefault(); const name = document.getElementById('name'); const message = document.getElementById('message');
  name.setCustomValidity(name.value.trim() ? '' : 'Informe seu nome.'); message.setCustomValidity(message.value.trim().length >= 10 ? '' : 'Escreva uma mensagem com pelo menos 10 caracteres.'); if (!event.currentTarget.reportValidity()) return;
  const select = document.getElementById('interest'); const subject = `[${brand}] ${select.options[select.selectedIndex].text}`; const body = `Olá, equipe da ${brand}!\n\nMeu nome é ${name.value.trim()}.\n\n${message.value.trim()}\n\nAtenciosamente,\n${name.value.trim()}`;
  const uri = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; const status = document.getElementById('form-status'); status.replaceChildren(document.createTextNode('Mensagem preparada. Revise e envie no seu aplicativo de e-mail. Se ele não abrir, ')); const retry = node('a', 'abra a mensagem preparada'); retry.href = uri; status.append(retry, document.createTextNode(` ou escreva para ${email}.`)); window.location.href = uri;
});
['name', 'message'].forEach(id => document.getElementById(id).addEventListener('input', event => event.target.setCustomValidity('')));
