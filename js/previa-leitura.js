export function livroComPrevia(registro) {
  const catalogo = window.LPF_LIVROS;
  if (registro?.origem !== 'catalogo' || !catalogo || !Object.hasOwn(catalogo, registro.id)) {
    return null;
  }

  const livro = catalogo[registro.id];
  return livro.sinopse?.trim() ? livro : null;
}