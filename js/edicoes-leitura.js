export function edicaoDigital(idLivro) {
  if (idLivro !== 'dom-casmurro') return null;

  return {
    id: 'gutenberg-55752-v1',
    totalPaginas: 284,
    url: new URL('../assets/leitura/dom-casmurro-gutenberg-55752.json', import.meta.url),
  };
}
export function progressoDigitalDoLivro(registro) {
  const edicao = registro?.origem === 'catalogo' && edicaoDigital(registro.id);
  if (!edicao) return null;

  const estado = registro.leituraDigital;
  const lidas = estado?.edicao === edicao.id && Array.isArray(estado.lidas) ? estado.lidas : [];
  const paginasLidas = new Set(lidas.filter(pagina =>
    Number.isSafeInteger(pagina) && pagina >= 0 && pagina < edicao.totalPaginas
  )).size;

  return { paginasLidas, totalPaginas: edicao.totalPaginas };
}
