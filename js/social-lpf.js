import { projetoSocial } from './social-config.js';

const validacao = projetoSocial?.ambiente === 'validacao';
const painelDemonstrativo = document.querySelector('#paineisDemonstrativos');
if (painelDemonstrativo) painelDemonstrativo.hidden = !validacao;
const avisosPorAmbiente = {
  validacao: 'Ambiente de validação · use somente contas e conteúdo de teste.',
  piloto: 'Piloto local · este site usa o Firebase oficial. Publique somente durante o teste autorizado.',
};
const avisoAmbiente = avisosPorAmbiente[projetoSocial?.ambiente] ?? '';

const root = document.querySelector('[data-social]');
const mode = root.dataset.social;
const status = document.querySelector('#estadoSocial');
const content = document.querySelector('#conteudoSocial');
const session = document.querySelector('#sessaoSocial');
const publicationForm = document.querySelector('#publicar');
const publicationControls = document.querySelector('#controlesPublicacao');
publicationForm?.addEventListener('submit', event => event.preventDefault());
const catalog = window.LPF_LIVROS;
const params = new URLSearchParams(location.search);
const isPublic = mode === 'comunidade';
const kind = isPublic || mode === 'avaliacao' ? 'reviews' : 'discussions';
const month = () => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit',
  }).formatToParts();
  return parts.find(p => p.type === 'year').value + '-' + parts.find(p => p.type === 'month').value;
};
let auth, db, sdk, firestore;
let revision = 0;
let listRevision = 0;
let entries = [];
let cursor = null;

function element(tag, label, parent, attributes = {}) {
  const node = document.createElement(tag);
  node.textContent = label;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

const notices = {
  reviewCreated: ['Avaliação publicada!', 'Sua avaliação já aparece na Comunidade.'],
  discussionCreated: ['Discussão publicada!', 'Seu tópico já aparece no Fórum.'],
  updated: ['Edição salva!', 'Sua publicação foi atualizada.'],
  deleted: ['Publicação excluída!', 'Ela deixou de aparecer para outros leitores.'],
};

function notify(state, title, message) {
  let stack = document.querySelector('#socialNotices');
  if (!stack) stack = element('div', '', document.body, { id: 'socialNotices', class: 'social-notices' });
  const toast = element('div', '', stack, { class: 'social-notice', 'data-state': state });
  element('span', state === 'success' ? '✓' : '!', toast, { class: 'social-notice-icon', 'aria-hidden': 'true' });
  const body = element('div', '', toast, { role: state === 'error' ? 'alert' : 'status', 'aria-atomic': 'true' });
  element('strong', title, body);
  element('p', message, body);
  const close = element('button', '×', toast, { type: 'button', 'aria-label': 'Fechar notificação' });
  const timer = setTimeout(() => toast.remove(), 5200);
  close.onclick = () => { clearTimeout(timer); toast.remove(); };
}

function navigateAfterSave(url, key) {
  try { sessionStorage.setItem('lpf-social-notice', key); } catch {}
  location.assign(url);
}

function showPendingNotice() {
  try {
    const key = sessionStorage.getItem('lpf-social-notice');
    sessionStorage.removeItem('lpf-social-notice');
    if (Object.hasOwn(notices, key)) notify('success', ...notices[key]);
  } catch {}
}

function action(parent, label, handler, style = 'social-quiet') {
  const button = element('button', label, parent, { type: 'button', class: style });
  button.onclick = async () => {
    button.disabled = true;
    try {
      await handler();
    } catch {
      notify('error', 'Não foi possível concluir', 'Verifique a conexão e tente novamente.');
    } finally {
      button.disabled = false;
    }
  };
  return button;
}

function link(parent, label, href, style = '') {
  return element('a', label, parent, { href, class: style });
}

function doc(...path) { return firestore.doc(db, ...path); }
function collection(...path) { return firestore.collection(db, ...path); }
async function data(...path) { return (await firestore.getDocFromServer(doc(...path))).data(); }
function idFromUrl() {
  const id = params.get('id');
  return id && /^[a-zA-Z0-9_~-]{1,180}$/.test(id) ? id : null;
}

function loginUrl() {
  const destinos = {
    comunidade: 'comunidade', forum: 'forum', discussao: 'discussao',
    avaliacao: 'avaliacao', nova: 'nova',
  };
  const query = new URLSearchParams({ retorno: destinos[mode] });
  if (mode === 'discussao' && location.hash === '#comentarios') query.set('secao', 'comentarios');
  for (const key of ['id', 'livro', 'origem']) {
    if (params.has(key)) query.set(key, params.get(key));
  }
  return 'login.html?' + query.toString();
}

function showLogin() {
  const dialog = element('dialog', '', root, { 'aria-labelledby': 'socialLoginTitle' });
  const trigger = document.activeElement;
  element('h2', 'Entre para participar', dialog, { id: 'socialLoginTitle' });
  element('p', validacao ? 'Use uma conta do ambiente de validação para interagir.' : 'Use sua conta do LPF para interagir.', dialog);
  link(dialog, 'Entrar na minha conta', loginUrl(), 'social-primary');
  action(dialog, 'Voltar', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    trigger.focus();
  }, { once: true });
  dialog.showModal();
}

function withUser(operation) {
  const current = auth.currentUser;
  if (!current) {
    showLogin();
    return;
  }
  return operation(current.uid);
}

async function author(uid) {
  return (await data('profiles', uid))?.alias || 'Leitor LPF';
}

function editText(parent, label, max, initial, save, persistent = false) {
  const form = element('form', '', parent, { class: persistent ? 'social-form social-comment-compose' : 'social-form', method: 'post' });
  const input = element('textarea', '', element('label', label, form), { required: '', maxlength: max });
  input.value = initial;
  if (persistent) input.placeholder = 'Compartilhe sua interpretação…';
  const controls = element('div', '', form, { class: 'social-acoes' });
  if (!persistent) action(controls, 'Cancelar', () => form.remove());
  const submit = element('button', persistent ? 'Comentar' : 'Salvar', controls, { class: 'social-primary', type: 'submit' });
  form.onsubmit = async event => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const value = input.value.trim();
      if (!value) {
        input.focus();
        return;
      }
      await save(value);
      if (persistent) form.reset();
      else form.remove();
    } catch (error) {
      const title = error.message === 'report' ? 'Não foi possível enviar a denúncia' : 'Não foi possível salvar';
      notify('error', title, 'Verifique a conexão ou as permissões e tente novamente.');
    } finally {
      submit.disabled = false;
    }
  };
  if (!persistent) input.focus();
}

async function report(parent, id, thread, comment, uid) {
  editText(parent, 'Motivo da denúncia', 500, '', async reason => {
    if (auth.currentUser?.uid !== uid) throw new Error('report');
    await firestore.setDoc(doc('reports', uid, 'entries', [kind, id, thread, comment].join('~')), {
      kind, target: id, thread, comment, reason, createdAt: firestore.serverTimestamp(),
    }).catch(() => { throw new Error('report'); });
    notify('success', 'Denúncia enviada!', 'Sua denúncia foi registrada com sucesso.');
  });
}

function commentQuery(id, thread, parent, size, cursor) {
  const constraints = [firestore.where('parent', '==', parent), firestore.orderBy(firestore.documentId())];
  if (cursor) constraints.push(firestore.startAfter(cursor));
  return firestore.query(collection(kind, id, 'threads', thread, 'comments'), ...constraints, firestore.limit(size));
}

async function comments(parent, id, thread, syncCount, full) {
  const compose = element('div', '', parent);
  const list = element('div', '', parent);

  async function remove(row, isReply) {
    const warning = isReply
      ? 'Excluir somente esta resposta?'
      : 'Excluir este comentário? Todas as respostas vinculadas também deixarão de aparecer.';
    if (!confirm(warning)) return;
    if (isReply) await firestore.deleteDoc(row.ref);
    else {
      const batch = firestore.writeBatch(db);
      batch.delete(row.ref);
      batch.set(doc(kind, id, 'threads', thread, 'removedRoots', row.id), { removedAt: firestore.serverTimestamp() });
      await batch.commit();
    }
    notify('success', isReply ? 'Resposta excluída!' : 'Comentário excluído!',
      isReply ? 'A resposta foi removida.' : 'O comentário e suas respostas deixaram de aparecer.');
    await reload();
  }

  function add(uid, replyTo, target, persistent = false) {
    editText(target, replyTo ? 'Resposta' : 'Comentário', 1500, '', async body => {
      if (auth.currentUser?.uid !== uid) return;
      const generated = firestore.doc(collection(kind, id, 'threads', thread, 'comments'));
      const ref = replyTo ? generated : doc(kind, id, 'threads', thread, 'comments', 'root_' + generated.id);
      await firestore.setDoc(ref, { uid, body, parent: replyTo, createdAt: firestore.serverTimestamp() });
      notify('success', replyTo ? 'Resposta publicada!' : 'Comentário publicado!', 'Sua mensagem já aparece na discussão.');
      await reload();
    }, persistent);
  }

  async function render(row, target) {
    const item = row.data();
    const block = element('article', '', target, { class: item.parent ? 'social-comment social-resposta' : 'social-comment' });
    authorLine(block, await author(item.uid), item.createdAt);
    element('p', item.body, block, { class: 'social-texto' });
    const controls = element('div', '', block, { class: 'social-acoes' });
    if (kind === 'discussions' && !item.parent) action(controls, 'Responder', () => withUser(uid => add(uid, row.id, block)));
    if (auth.currentUser?.uid === item.uid) {
      action(controls, 'Editar comentário', () => editText(block, 'Comentário', 1500, item.body, async body => {
        await firestore.updateDoc(row.ref, { body });
        notify('success', 'Edição salva!', 'Sua mensagem foi atualizada.');
        await reload();
      }));
      action(controls, item.parent ? 'Excluir resposta' : 'Excluir comentário', () => remove(row, Boolean(item.parent)));
    } else {
      action(controls, 'Denunciar', () => withUser(uid => report(block, id, thread, row.id, uid)));
    }
    if (!item.parent && kind === 'discussions') await page(block, row.id);
  }

  async function page(target, root) {
    const rows = element('div', '', target);
    let cursor = null;
    const load = async () => {
      const result = await firestore.getDocsFromServer(commentQuery(id, thread, root, 20, cursor));
      cursor = result.docs.at(-1) || cursor;
      for (const row of [...result.docs].sort((a, b) => (a.data().createdAt?.toMillis() ?? 0) - (b.data().createdAt?.toMillis() ?? 0))) {
        await render(row, rows);
      }
      more.hidden = result.size < 20;
      return result.size;
    };
    const more = action(target, root ? 'Mais respostas' : 'Mais comentários', load, 'social-secondary');
    more.hidden = true;
    return load();
  }

  async function reload() {
    list.replaceChildren();
    if (!await page(list, '')) element('p', 'Nenhum comentário.', list, { class: 'social-empty' });
    syncCount(await commentCountFor(id, thread));
  }

  if (full && auth.currentUser) add(auth.currentUser.uid, '', compose, true);
  else action(compose, 'Comentar', () => withUser(uid => add(uid, '', compose)), 'social-primary');
  await reload();
}

function icon(parent, kind) {
  const shapes = {
    person: 'M20 21a8 8 0 0 0-16 0 M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
    lock: 'M6 11h12v10H6z M8 11V7a4 4 0 0 1 8 0v4 M12 15v2',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    comment: 'M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.6-3A8.5 8.5 0 1 1 21 11.5Z',
    share: 'M8 12l8-5 M8 12l8 5 M5 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M19 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M19 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  };
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'social-icon');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', shapes[kind]);
  path.setAttribute('fill', 'none');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.6');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  parent.prepend(svg);
}

function authorLine(parent, name, timestamp) {
  const line = element('div', '', parent, { class: 'social-author' });
  const avatar = element('span', '', line, { class: 'social-avatar', 'aria-hidden': 'true' });
  icon(avatar, 'person');
  const text = element('div', '', line);
  const suffix = ' - demonstração';
  const isDemo = validacao && name.endsWith(suffix);
  element('strong', isDemo ? name.slice(0, -suffix.length) : name, text);
  if (isDemo) element('span', 'Perfil demonstrativo', text, { class: 'social-demo-badge' });
  if (timestamp) {
    const date = timestamp.toDate();
    element('time', date.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }), text, { datetime: date.toISOString() });
  }
}

function bookDisplay(parent, book, { compact = false } = {}) {
  if (!Object.hasOwn(catalog, book)) return null;
  const info = catalog[book];
  const row = element('div', '', parent, { class: 'social-book' });
  element('img', '', row, { src: info.capa, alt: '', decoding: 'async' });
  const text = element('div', '', row);
  element(compact ? 'strong' : 'h3', info.titulo, text);
  element('p', info.autor, text);
  return text;
}

function bookUrl(id) {
  return 'ApresentacaoLivro.html?livro=' + encodeURIComponent(id);
}

function countLabel(count) {
  return count === null ? 'Comentários' : count === 1 ? '1 comentário' : count + ' comentários';
}

async function card(parent, entry) {
  const { id, item, name, commentCount } = entry;
  const block = element('article', '', parent, { class: 'social-card' });
  const top = element('div', '', block, { class: 'social-card-top' });
  const detailUrl = 'discussao.html?id=' + encodeURIComponent(id);
  const current = auth.currentUser?.uid;
  if (mode === 'discussao' && item.category) element('span', item.category, top, { class: 'social-chip' });
  else authorLine(top, name, item.createdAt);

  const menu = element('details', '', top, { class: 'social-menu' });
  element('summary', '⋯', menu, { 'aria-label': 'Opções da publicação' });
  const menuItems = element('div', '', menu);
  if (current !== item.uid) action(menuItems, 'Denunciar', () => {
    menu.open = false;
    return withUser(uid => report(block, id, item.thread, '', uid));
  });
  if (current === item.uid) {
    link(menuItems, isPublic ? 'Editar avaliação' : 'Editar discussão',
      isPublic ? 'avaliacao.html?livro=' + encodeURIComponent(item.book) : 'nova-discussao.html?id=' + encodeURIComponent(id), 'social-quiet');
    action(menuItems, 'Excluir publicação', async () => {
      if (!confirm('Excluir esta publicação?')) return;
      await firestore.deleteDoc(doc(kind, id));
      navigateAfterSave(isPublic ? 'Comunidade.html' : 'forum.html', 'deleted');
    });
  }

  if (mode === 'forum') {
    const info = element('div', '', block, { class: 'social-book' });
    const book = catalog[item.book];
    if (book) element('img', '', info, { src: book.capa, alt: '', decoding: 'async' });
    const copy = element('div', '', info);
    element('span', item.category, copy, { class: 'social-chip' });
    link(element('h3', '', copy, { class: 'social-card-title' }), item.title, detailUrl);
    if (book) element('p', book.titulo, copy);
    if (item.spoiler) element('p', 'Contém spoilers', copy, { class: 'social-meta' });
    const bottom = element('div', '', block, { class: 'social-card-actions' });
    const count = link(bottom, countLabel(commentCount), detailUrl + '#comentarios', 'social-quiet social-meta');
    icon(count, 'comment');
    link(bottom, 'Participar →', detailUrl, 'social-primary');
    return;
  }

  if (mode === 'discussao') {
    element('h1', item.title, block);
    authorLine(block, name, item.createdAt);
  }
  const book = bookDisplay(block, item.book);
  if (isPublic && book) {
    const score = element('p', '', book, { class: 'social-score', 'aria-label': item.stars + ' de 5 estrelas' });
    element('span', '★'.repeat(item.stars) + '☆'.repeat(5 - item.stars), score, { 'aria-hidden': 'true' });
    element('small', ' ' + item.stars + '/5', score, { 'aria-hidden': 'true' });
  } else if (book) link(book, 'Conhecer livro', bookUrl(item.book), 'social-quiet');
  if (isPublic && item.title) element('h2', item.title, block, { class: 'social-card-title' });
  const reading = item.spoiler ? element('details', '', block, { class: 'social-spoiler' }) : block;
  if (item.spoiler) {
    const summary = element('summary', '', reading);
    element('strong', isPublic ? 'Esta avaliação contém spoilers' : 'Esta discussão contém spoilers', summary);
    const prompt = element('small', 'Mostrar conteúdo', summary);
    reading.addEventListener('toggle', () => { prompt.textContent = reading.open ? 'Ocultar conteúdo' : 'Mostrar conteúdo'; });
  }
  element('p', item.body, reading, { class: 'social-texto' });

  const controls = element('div', '', block, { class: 'social-card-actions' });
  const liked = current && (await firestore.getDocFromServer(doc(kind, id, 'threads', item.thread, 'likes', current))).exists();
  const likeButton = action(controls, liked ? 'Remover curtida' : 'Curtir', () => withUser(async uid => {
    const ref = doc(kind, id, 'threads', item.thread, 'likes', uid);
    const wasLiked = (await firestore.getDocFromServer(ref)).exists();
    if (wasLiked) await firestore.deleteDoc(ref);
    else await firestore.setDoc(ref, { createdAt: firestore.serverTimestamp() });
    likeButton.textContent = wasLiked ? 'Curtir' : 'Remover curtida';
    likeButton.setAttribute('aria-pressed', String(!wasLiked));
    icon(likeButton, 'heart');
  }));
  likeButton.classList.add('social-like');
  likeButton.setAttribute('aria-pressed', String(Boolean(liked)));
  icon(likeButton, 'heart');

  const full = mode === 'discussao';
  const commentId = full ? 'comentarios' : 'comentarios-' + id;
  const commentsArea = element('section', '', full ? parent : block, {
    id: commentId, class: full ? 'social-comments' : 'social-open-comment',
    'aria-labelledby': commentId + '-titulo',
  });
  commentsArea.hidden = !full;
  const commentHeading = element('h2', countLabel(commentCount), commentsArea, { id: commentId + '-titulo' });
  let loaded = false;
  const syncCount = count => {
    commentHeading.textContent = countLabel(count);
    view.textContent = countLabel(count);
    icon(view, 'comment');
  };
  const loadComments = async () => {
    if (loaded) return;
    loaded = true;
    const panel = element('div', '', commentsArea);
    try { await comments(panel, id, item.thread, syncCount, full); }
    catch {
      panel.remove();
      loaded = false;
      element('p', 'Não foi possível carregar os comentários.', commentsArea, { role: 'status' });
      action(commentsArea, 'Tentar novamente', async () => {
        while (commentsArea.lastElementChild !== commentHeading) commentsArea.lastElementChild.remove();
        await loadComments();
      });
    }
  };
  const view = full ? link(controls, countLabel(commentCount), '#comentarios', 'social-quiet') : action(controls, countLabel(commentCount), async () => {
    if (!full) {
      commentsArea.hidden = !commentsArea.hidden;
      view.setAttribute('aria-expanded', String(!commentsArea.hidden));
    }
    if (!commentsArea.hidden) await loadComments();
  });
  view.setAttribute('aria-controls', commentId);
  if (!full) view.setAttribute('aria-expanded', 'false');
  icon(view, 'comment');
  const share = action(controls, 'Compartilhar', async () => {
    const url = new URL(isPublic ? 'Comunidade.html' : 'discussao.html', location.href);
    url.searchParams.set('id', id);
    try {
      await navigator.clipboard.writeText(url.href);
      notify('success', 'Link copiado!', 'Agora você pode compartilhar esta publicação.');
    } catch {
      const field = controls.querySelector('input[readonly]') || element('input', '', controls, {
        'aria-label': 'Link da publicação', readonly: '', value: url.href,
      });
      field.focus();
      field.select();
      notify('error', 'Não foi possível copiar automaticamente', 'Copie o endereço no campo selecionado.');
    }
  });
  icon(share, 'share');
  if (full) await loadComments();
}

async function entry(snapshot) {
  const item = snapshot.data();
  const [name, commentCount] = await Promise.all([author(item.uid), commentCountFor(snapshot.id, item.thread)]);
  return { id: snapshot.id, item, name, commentCount };
}

async function commentCountFor(id, thread) {
  try {
    if (kind !== 'discussions') {
      const { count } = (await firestore.getCountFromServer(commentQuery(id, thread, '', 50))).data();
      return count === 50 ? '50+' : count;
    }
    const roots = await firestore.getDocsFromServer(commentQuery(id, thread, '', 50));
    let total = roots.size;
    for (let index = 0; index < roots.size && total < 50; index += 8) {
      const group = roots.docs.slice(index, index + 8);
      const counts = await Promise.all(group.map(async row => {
        const { count } = (await firestore.getCountFromServer(commentQuery(id, thread, row.id, 50))).data();
        return count;
      }));
      total += counts.reduce((sum, value) => sum + value, 0);
    }
    return total >= 50 ? '50+' : total;
  } catch {
    return null;
  }
}

async function renderList(token) {
  const render = ++listRevision;
  const target = document.querySelector('#lista');
  const query = document.querySelector('#busca')?.value.trim().toLocaleLowerCase('pt-BR');
  const shown = entries.filter(({ item }) =>
    !query || (item.title + ' ' + item.body).toLocaleLowerCase('pt-BR').includes(query),
  );
  const fragment = document.createDocumentFragment();
  if (!shown.length) {
    const filtrado = query || document.querySelector('[name=categoriaFiltro]:checked')?.value;
    let vazio = 'Nenhuma discussão publicada ainda.';
    if (filtrado) vazio = 'Nenhuma publicação corresponde aos filtros nas páginas carregadas.';
    else if (mode === 'discussao') vazio = 'Esta discussão não está disponível.';
    else if (isPublic) {
      vazio = params.has('id') ? 'Esta avaliação não está disponível.' : 'Nenhuma avaliação publicada ainda.';
    }
    element('p', vazio, fragment, { class: 'social-empty' });
  }
  for (const item of shown) {
    if (token !== revision || render !== listRevision) return;
    await card(fragment, item);
  }
  if (token === revision && render === listRevision) target.replaceChildren(fragment);
}

async function nextPage(token) {
  const id = idFromUrl();
  if (mode === 'discussao' || (isPublic && params.has('id'))) {
    if (!id) return renderList(token);
    const snapshot = await firestore.getDocFromServer(doc(kind, id));
    if (snapshot.exists()) entries = [await entry(snapshot)];
  } else {
    const category = document.querySelector('[name=categoriaFiltro]:checked')?.value;
    const clauses = [firestore.orderBy('createdAt', 'desc')];
    if (category) clauses.unshift(firestore.where('category', '==', category));
    if (cursor) clauses.push(firestore.startAfter(cursor));
    const rows = await firestore.getDocsFromServer(firestore.query(collection(kind), ...clauses, firestore.limit(20)));
    const results = await Promise.all(rows.docs.map(entry));
    if (token !== revision) return;
    cursor = rows.docs.at(-1) || cursor;
    entries.push(...results);
    document.querySelector('#mais').hidden = rows.size < 20;
  }
  if (token === revision) await renderList(token);
}

async function highlights(token) {
  const panel = document.querySelector('#livroMes');
  if (!panel) return;
  const record = await data('month', 'current');
  if (token !== revision) return;
  panel.replaceChildren();
  element('h2', 'Livro do mês', panel);
  if (record?.month === month() && Object.hasOwn(catalog, record.book)) {
    const details = bookDisplay(panel, record.book);
    if (isPublic && catalog[record.book].descricao) element('p', catalog[record.book].descricao, details);
    const actions = element('div', '', details, { class: 'social-acoes' });
    if (mode !== 'discussao' && /^[A-Za-z0-9]{20}$/.test(record.discussion || '')) {
      link(actions, 'Participar da discussão', 'discussao.html?id=' + encodeURIComponent(record.discussion), 'social-primary');
    }
    link(actions, 'Conhecer livro', bookUrl(record.book), mode === 'discussao' ? 'social-primary' : 'social-secondary');
  } else element('p', 'Nenhum livro selecionado para este mês.', panel);

  if (mode === 'forum') {
    const pinned = await data('forumConfig', 'pinned');
    if (pinned?.id && token === revision) {
      const post = await data('discussions', pinned.id);
      if (post && token === revision) {
        element('p', 'Discussão fixada', panel);
        link(panel, post.title, 'discussao.html?id=' + encodeURIComponent(pinned.id));
      }
    }
  }
}

async function formSetup(token) {
  const form = publicationForm;
  const fields = form.elements;
  form.reset();
  const user = auth.currentUser;
  const initial = params.get('livro');
  const id = kind === 'reviews'
    ? (Object.hasOwn(catalog, initial) ? user.uid + '~' + initial : null)
    : idFromUrl();
  let existing = id ? await data(kind, id) : null;
  if (token !== revision) return;
  if (mode === 'nova' && params.has('id')) {
    if (!id || !existing || existing.uid !== user.uid) throw new Error('discussion-unavailable');
    const back = document.querySelector('#voltarFormulario');
    back.href = document.querySelector('#cancelarFormulario').href = 'discussao.html?id=' + encodeURIComponent(id);
    back.textContent = '← Voltar à discussão';
    content.querySelector('h1').textContent = 'Editar discussão';
    form.querySelector('button[type=submit]').textContent = 'Salvar discussão';
  }
  if (existing?.uid !== user.uid) existing = null;
  const select = fields.namedItem('book');
  let selected = existing?.book || initial || '';
  const bookSearch = document.querySelector('#livroBusca');
  const preview = document.querySelector('#livroPreview');
  const updatePreview = () => {
    preview.replaceChildren();
    preview.hidden = !bookDisplay(preview, select.value, { compact: true });
  };
  const rating = fields.namedItem('stars');
  const note = document.querySelector('#notaAtual');
  const updateRating = () => {
    if (note) note.textContent = rating.value ? 'Nota selecionada: ' + rating.value + ' de 5.' : 'Selecione uma nota de 1 a 5.';
  };
  form.onchange = updateRating;
  const fromShelf = kind === 'reviews' && params.get('origem') === 'estante';
  if (fromShelf) {
    const back = document.querySelector('#voltarFormulario');
    back.href = document.querySelector('#cancelarFormulario').href = 'MinhaEstante.html';
    back.textContent = '← Voltar à Minha Estante';
  }
  const fill = () => {
    select.replaceChildren();
    element('option', kind === 'reviews' ? 'Selecione' : 'Sem livro', select, { value: '' });
    for (const [key, book] of Object.entries(catalog)) {
      if (key === selected || book.titulo.toLocaleLowerCase('pt-BR').includes(bookSearch.value.toLocaleLowerCase('pt-BR'))) {
        element('option', book.titulo, select, { value: key });
      }
    }
    select.value = Object.hasOwn(catalog, selected) ? selected : '';
    updatePreview();
  };
  bookSearch.oninput = fill;
  select.onchange = () => { selected = select.value; updatePreview(); };
  fill();
  select.disabled = bookSearch.disabled = Boolean(existing && kind === 'reviews');
  if (!existing && kind === 'reviews' && params.get('origem') === 'estante' && Object.hasOwn(catalog, initial)) {
    await import('./estante.js');
    if (token !== revision || auth.currentUser?.uid !== user.uid) return;
    const saved = window.LPF_ESTANTE.buscar(initial);
    if (saved?.origem === 'catalogo') {
      fields.namedItem('body').value = saved.comentario || '';
      rating.value = String(saved.avaliacao ?? '');
    }
  }
  if (existing) {
    for (const key of ['title', 'body', 'stars', 'category']) {
      if (fields.namedItem(key)) fields.namedItem(key).value = existing[key];
    }
    fields.namedItem('spoiler').checked = existing.spoiler;
  }
  updateRating();
  form.onsubmit = async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (token !== revision || auth.currentUser?.uid !== user.uid) return;
    const submit = form.querySelector('button[type=submit]');
    if (publicationControls.disabled || submit.disabled) return;
    submit.disabled = true;
    try {
      const item = {
        uid: user.uid, thread: existing?.thread || crypto.randomUUID(), book: select.value, title: fields.namedItem('title').value.trim(),
        body: fields.namedItem('body').value.trim(), spoiler: fields.namedItem('spoiler').checked,
      };
      if (kind === 'reviews') {
        item.stars = Number(rating.value);
        if (!Object.hasOwn(catalog, item.book) || !Number.isInteger(item.stars) || item.stars < 1 || item.stars > 5) {
          status.textContent = 'Selecione um livro do catálogo e uma nota de 1 a 5.';
          return;
        }
        const key = user.uid + '~' + item.book;
        const ref = doc(kind, key);
        await firestore.runTransaction(db, async transaction => {
          const current = await transaction.get(ref);
          if (current.exists() && !existing) throw new Error('review-exists');
          if (!current.exists() && existing) throw new Error('review-deleted');
          if (!current.exists()) {
            transaction.set(doc(kind, key, 'threadKeys', item.thread), { createdAt: firestore.serverTimestamp() });
          }
          if (existing && current.data()?.thread !== existing.thread) throw new Error('review-deleted');
          transaction.set(ref, { ...item, createdAt: current.data()?.createdAt || firestore.serverTimestamp() });
        });
        navigateAfterSave('Comunidade.html?id=' + encodeURIComponent(key), existing ? 'updated' : 'reviewCreated');
      } else {
        item.category = fields.namedItem('category').value;
        const ref = existing ? doc(kind, id) : firestore.doc(collection(kind));
        if (existing) {
          const { title, body, category, book, spoiler } = item;
          await firestore.updateDoc(ref, { title, body, category, book, spoiler });
        }
        else {
          const batch = firestore.writeBatch(db);
          batch.set(ref, { ...item, createdAt: firestore.serverTimestamp() });
          batch.set(doc(kind, ref.id, 'threadKeys', item.thread), { createdAt: firestore.serverTimestamp() });
          await batch.commit();
        }
        navigateAfterSave('discussao.html?id=' + encodeURIComponent(ref.id), existing ? 'updated' : 'discussionCreated');
      }
    } catch (error) {
      notify('error', 'Não foi possível salvar', error.message === 'review-exists'
        ? 'Já existe uma avaliação para este livro. Abra a publicação para editar.'
        : 'Confira os campos, as permissões e a conexão.');
    } finally {
      if (token === revision) submit.disabled = false;
    }
  };
  form.querySelector('button[type=submit]').disabled = false;
  publicationControls.disabled = false;
}

async function refresh() {
  const token = ++revision;
  const gate = document.querySelector('#socialGate');
  const forumLink = document.querySelector('#socialForumLink');
  content.hidden = gate.hidden = true;
  if (forumLink) forumLink.hidden = true;
  entries = [];
  cursor = null;
  session.replaceChildren();
  session.hidden = true;
  document.querySelector('#lista')?.replaceChildren();
  if (publicationForm) {
    publicationControls.disabled = true;
    publicationForm.onsubmit = null;
    publicationForm.reset();
  }
  const user = auth.currentUser;
  const profileMenu = document.querySelector('#menuPerfil');
  profileMenu?.querySelector('#socialEditAlias')?.remove();
  if (user && profileMenu) {
    const editAlias = action(profileMenu, 'Editar apelido público', async () => {
      session.hidden = false;
      session.replaceChildren();
      const alias = (await data('profiles', user.uid))?.alias || '';
      if (auth.currentUser?.uid !== user.uid) return;
      editText(session, 'Apelido público, sem e-mail', 32, alias, async value => {
        if (auth.currentUser?.uid !== user.uid) return;
        await firestore.setDoc(doc('profiles', user.uid), { alias: value });
        notify('success', 'Apelido atualizado!', 'O novo apelido aparece nas suas publicações.');
        await refresh();
      });
    }, 'social-profile-action');
    editAlias.id = 'socialEditAlias';
    profileMenu.insertBefore(editAlias, profileMenu.querySelector('#botaoSair'));
  }

  if (!isPublic && !user) {
    const headerLogin = document.querySelector('#linkEntrar');
    if (headerLogin) headerLogin.href = loginUrl();
    gate.replaceChildren();
    icon(element('span', '', gate, { class: 'social-avatar', 'aria-hidden': 'true' }), 'lock');
    element('h1', 'Faça parte da conversa', gate, { id: 'socialGateTitle' });
    element('p', 'Entre na sua conta para participar das discussões, compartilhar opiniões e interagir com outros leitores.', gate);
    link(gate, 'Entrar na minha conta', loginUrl(), 'social-primary');
    link(gate, 'Voltar à Comunidade', 'Comunidade.html', 'social-secondary');
    status.textContent = avisoAmbiente;
    gate.hidden = false;
    return;
  }
  status.textContent = 'Carregando…';
  status.dataset.state = 'loading';
  try {
    if (publicationForm) await formSetup(token);
    else await Promise.all([highlights(token), nextPage(token)]);
    if (token !== revision) return;
    content.hidden = false;
    if (forumLink) forumLink.hidden = false;
    focusComments();
    showPendingNotice();
    status.textContent = avisoAmbiente;
    status.dataset.state = 'ready';
  } catch (error) {
    if (token !== revision) return;
    if (error.message === 'discussion-unavailable') {
      status.textContent = 'Esta discussão não está disponível para edição.';
      status.dataset.state = 'error';
      session.hidden = false;
      link(session, 'Voltar ao Fórum', 'forum.html', 'social-secondary');
      return;
    }
    status.textContent = 'Não foi possível carregar esta página. Verifique sua conexão.';
    status.dataset.state = 'error';
    notify('error', 'Falha ao carregar', 'Verifique sua conexão e tente novamente.');
    session.hidden = false;
    action(session, 'Tentar novamente', refresh, 'social-secondary');
  }
}

function focusComments() {
  if (location.hash !== '#comentarios') return;
  const heading = document.querySelector('#comentarios h2');
  if (heading && !content.hidden) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start' });
  }
}

window.addEventListener('hashchange', focusComments);

if (projetoSocial) {
  try {
    const base = 'https://www.gstatic.com/firebasejs/13.4.0/firebase-';
    const [appSdk, authSdk, storeSdk] = await Promise.all(
      ['app', 'auth', 'firestore'].map(name => import(base + name + '.js')),
    );
    sdk = authSdk;
    firestore = storeSdk;
    ({ auth } = await import('./firebase-config.js'));
    const app = appSdk.getApp();
    if (app.options.projectId !== projetoSocial.projectId) throw new Error('Projeto social inválido.');
    db = firestore.getFirestore(app);
    await auth.authStateReady();
    sdk.onAuthStateChanged(auth, refresh, () => {
      revision++;
      if (publicationForm) {
        publicationControls.disabled = true;
        publicationForm.onsubmit = null;
      }
      content.hidden = session.hidden = document.querySelector('#socialGate').hidden = true;
      status.textContent = 'Não foi possível verificar a sessão.';
    });
    document.querySelector('#busca')?.addEventListener('input', () => {
      renderList(revision).catch(() => { status.textContent = 'Não foi possível aplicar a busca.'; });
    });
    document.querySelector('.social-filters')?.addEventListener('change', () => refresh());
    const more = document.querySelector('#mais');
    if (more) more.onclick = async () => {
      more.disabled = true;
      try { await nextPage(revision); } catch { status.textContent = 'Não foi possível carregar mais publicações.'; }
      finally { more.disabled = false; }
    };
  } catch {
    status.textContent = 'Não foi possível iniciar as funcionalidades sociais.';
  }
}
