import { projetoSocial } from './social-config.js';

const destinos = Object.freeze({
  comunidade: 'Comunidade.html',
  forum: 'forum.html',
  discussao: 'discussao.html',
  avaliacao: 'avaliacao.html',
  nova: 'nova-discussao.html',
});

export function destinoDepoisDoLogin() {
  const params = new URLSearchParams(location.search);
  const retorno = params.get('retorno');
  if (!projetoSocial || !Object.hasOwn(destinos, retorno)) return '../index.html';

  const destino = new URL(destinos[retorno], location.href);
  const id = params.get('id') || '';
  const livro = params.get('livro') || '';

  if (retorno === 'comunidade' && /^[A-Za-z0-9_~-]{1,180}$/.test(id)) {
    destino.searchParams.set('id', id);
  }
  if (['discussao', 'nova'].includes(retorno) && /^[A-Za-z0-9]{20}$/.test(id)) {
    destino.searchParams.set('id', id);
    if (retorno === 'discussao' && params.get('secao') === 'comentarios') destino.hash = 'comentarios';
  }
  if (retorno === 'avaliacao' && /^[a-z0-9-]{1,80}$/.test(livro)) {
    destino.searchParams.set('livro', livro);
    if (params.get('origem') === 'estante') destino.searchParams.set('origem', 'estante');
  }
  return destino.href;
}
